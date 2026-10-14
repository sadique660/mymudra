import 'dart:convert';
import 'dart:math';
import 'dart:typed_data';

import 'package:cryptography/cryptography.dart';
import 'package:http/http.dart' as http;

/// Mobile API encryption helper (AES-256-GCM) matching backend implementation.
///
/// Backend uses ENV.ENCRYPTION_SECRET as a 32-byte (64-hex-char) key and wraps
/// JSON bodies in an envelope: { v, iv, ciphertext } with header X-App-Enc.

const _encryptionKeyHex =
    '9dd72b2be898956760c38d3b313cb4069594bfdc7fa66cb4dabcd23e83697056';
const _headerName = 'x-app-enc';
const _headerValue = 'aes-gcm-v1';

final _algorithm = AesGcm.with256bits();
final _secretKey = SecretKey(_hexToBytes(_encryptionKeyHex));

Uint8List _hexToBytes(String hex) {
  final sanitized = hex.replaceAll(RegExp(r'[^0-9a-fA-F]'), '');
  final result = Uint8List(sanitized.length ~/ 2);
  for (var i = 0; i < sanitized.length; i += 2) {
    final byteStr = sanitized.substring(i, i + 2);
    result[i ~/ 2] = int.parse(byteStr, radix: 16);
  }
  return result;
}

/// Send a GET request that expects an encrypted JSON response.
///
/// - Adds X-App-Enc header so the backend wraps the JSON body in an envelope.
/// - Decrypts the envelope if present, else falls back to plain JSON.
Future<Map<String, dynamic>> getEncryptedJson(
  Uri url, {
  Map<String, String>? headers,
}) async {
  final effectiveHeaders = <String, String>{
    _headerName: _headerValue,
    if (headers != null) ...headers,
  };

  final response = await http.get(url, headers: effectiveHeaders);
  final isEncryptedResponse = response.headers[_headerName] == _headerValue;

  if (response.statusCode >= 200 && response.statusCode < 300) {
    if (isEncryptedResponse) {
      final env = json.decode(response.body) as Map<String, dynamic>;
      return await decryptEnvelope(env);
    } else {
      return json.decode(response.body) as Map<String, dynamic>;
    }
  }

  if (isEncryptedResponse) {
    try {
      final env = json.decode(response.body) as Map<String, dynamic>;
      final decoded = await decryptEnvelope(env);
      throw Exception(
        decoded['error'] ?? 'Request failed with status ${response.statusCode}',
      );
    } catch (_) {
      if (response.statusCode == 401) {
        throw Exception('Invalid email or password');
      }

      try {
        final decoded = json.decode(response.body) as Map<String, dynamic>;
        if (response.statusCode == 401 && decoded['error'] is String) {
          throw Exception(decoded['error']);
        }

        throw Exception(
          decoded['error'] ??
              'Request failed with status ${response.statusCode}',
        );
      } catch (_) {
        throw Exception(
          'Encrypted request failed with status ${response.statusCode}',
        );
      }
    }
  } else {
    try {
      final decoded = json.decode(response.body) as Map<String, dynamic>;
      if (response.statusCode == 401 && decoded['error'] is String) {
        throw Exception(decoded['error']);
      }

      throw Exception(
        decoded['error'] ?? 'Request failed with status ${response.statusCode}',
      );
    } catch (_) {
      throw Exception('Request failed with status ${response.statusCode}');
    }
  }
}

Uint8List _randomBytes(int length) {
  final rnd = Random.secure();
  final bytes = Uint8List(length);
  for (var i = 0; i < length; i++) {
    bytes[i] = rnd.nextInt(256);
  }
  return bytes;
}

Future<Map<String, dynamic>> encryptPayload(
  Map<String, dynamic> payload,
) async {
  final iv = _randomBytes(12);
  final clearBytes = utf8.encode(json.encode(payload));

  final secretBox = await _algorithm.encrypt(
    clearBytes,
    secretKey: _secretKey,
    nonce: iv,
  );

  final combined =
      Uint8List(secretBox.cipherText.length + secretBox.mac.bytes.length)
        ..setRange(0, secretBox.cipherText.length, secretBox.cipherText)
        ..setRange(
          secretBox.cipherText.length,
          secretBox.cipherText.length + secretBox.mac.bytes.length,
          secretBox.mac.bytes,
        );

  return {
    'v': '1',
    'iv': base64Encode(iv),
    'ciphertext': base64Encode(combined),
  };
}

Future<Map<String, dynamic>> decryptEnvelope(
  Map<String, dynamic> envelope,
) async {
  final iv = base64Decode(envelope['iv'] as String);
  final combined = base64Decode(envelope['ciphertext'] as String);

  if (combined.length < 16) {
    throw const FormatException('Invalid ciphertext length');
  }

  final macBytes = combined.sublist(combined.length - 16);
  final cipherText = combined.sublist(0, combined.length - 16);

  final secretBox = SecretBox(cipherText, nonce: iv, mac: Mac(macBytes));

  final clearBytes = await _algorithm.decrypt(secretBox, secretKey: _secretKey);
  final jsonStr = utf8.decode(clearBytes);
  return json.decode(jsonStr) as Map<String, dynamic>;
}

Future<Map<String, dynamic>> _sendEncryptedJson(
  String method,
  Uri url, {
  Map<String, String>? headers,
  Map<String, dynamic>? jsonBody,
}) async {
  final effectiveHeaders = <String, String>{
    'Content-Type': 'application/json',
    _headerName: _headerValue,
    if (headers != null) ...headers,
  };

  final envelope = await encryptPayload(jsonBody ?? <String, dynamic>{});
  final body = json.encode(envelope);

  late http.Response response;
  switch (method.toUpperCase()) {
    case 'POST':
      response = await http.post(url, headers: effectiveHeaders, body: body);
      break;
    case 'PATCH':
      response = await http.patch(url, headers: effectiveHeaders, body: body);
      break;
    case 'PUT':
      response = await http.put(url, headers: effectiveHeaders, body: body);
      break;
    default:
      throw ArgumentError(
        'Unsupported HTTP method for encrypted request: $method',
      );
  }

  final isEncryptedResponse = response.headers[_headerName] == _headerValue;

  if (response.statusCode >= 200 && response.statusCode < 300) {
    if (isEncryptedResponse) {
      final env = json.decode(response.body) as Map<String, dynamic>;
      return await decryptEnvelope(env);
    } else {
      return json.decode(response.body) as Map<String, dynamic>;
    }
  }

  // Error responses: try to decrypt if encrypted, else throw with message
  if (isEncryptedResponse) {
    try {
      final env = json.decode(response.body) as Map<String, dynamic>;
      final decoded = await decryptEnvelope(env);
      throw Exception(
        decoded['message'] ??
            decoded['error'] ??
            'Request failed with status ${response.statusCode}',
      );
    } catch (_) {
      // For encrypted 401 responses (e.g. wrong credentials), always surface a
      // clear, user-friendly message regardless of envelope/JSON shape.
      if (response.statusCode == 401) {
        throw Exception('Invalid email or password');
      }

      // If decryption fails, fall back to trying plain JSON so we can still
      // surface a meaningful backend error (e.g. invalid credentials).
      try {
        final decoded = json.decode(response.body) as Map<String, dynamic>;
        if (response.statusCode == 401 && decoded['error'] is String) {
          throw Exception(decoded['error']);
        }

        throw Exception(
          decoded['message'] ??
              decoded['error'] ??
              'Request failed with status ${response.statusCode}',
        );
      } catch (_) {
        throw Exception(
          'Encrypted request failed with status ${response.statusCode}',
        );
      }
    }
  } else {
    try {
      final decoded = json.decode(response.body) as Map<String, dynamic>;
      // For auth errors (e.g. wrong credentials), prefer backend message when present
      if (response.statusCode == 401 && decoded['error'] is String) {
        throw Exception(decoded['error']);
      }

      throw Exception(
        decoded['message'] ??
            decoded['error'] ??
            'Request failed with status ${response.statusCode}',
      );
    } catch (_) {
      throw Exception('Request failed with status ${response.statusCode}');
    }
  }
}

/// Send an encrypted JSON POST request to a mobile API and return decrypted JSON.
///
/// - Adds X-App-Enc header and wraps the body in an encryption envelope.
/// - If the response is also encrypted (X-App-Enc header present), decrypts it.
/// - Otherwise, falls back to normal JSON decoding.
Future<Map<String, dynamic>> postEncryptedJson(
  Uri url, {
  Map<String, String>? headers,
  Map<String, dynamic>? jsonBody,
}) {
  return _sendEncryptedJson('POST', url, headers: headers, jsonBody: jsonBody);
}

/// Send an encrypted JSON PATCH request.
Future<Map<String, dynamic>> patchEncryptedJson(
  Uri url, {
  Map<String, String>? headers,
  Map<String, dynamic>? jsonBody,
}) {
  return _sendEncryptedJson('PATCH', url, headers: headers, jsonBody: jsonBody);
}

/// Send an encrypted JSON PUT request.
Future<Map<String, dynamic>> putEncryptedJson(
  Uri url, {
  Map<String, String>? headers,
  Map<String, dynamic>? jsonBody,
}) {
  return _sendEncryptedJson('PUT', url, headers: headers, jsonBody: jsonBody);
}
