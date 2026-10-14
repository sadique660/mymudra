import 'package:http/http.dart' as http;
import '../config/app_config.dart';
import 'mobile_encryption.dart';

class AuthService {
  static Future<Map<String, dynamic>> login(
    String email,
    String password,
  ) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileAuthEndpoint}/login/mobile',
    );

    print('AuthService.login URL: $url');

    try {
      // Use encrypted payload for email/password and decrypt the response.
      final result = await postEncryptedJson(
        url,
        jsonBody: {'email': email, 'password': password},
      );

      print('AuthService.login OK: $result');
      return result;
    } catch (e, st) {
      print('AuthService.login error: $e');
      print(st);
      rethrow;
    }
  }

  static Future<void> logout(String accessToken) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileAuthEndpoint}/logout',
    );

    await http.post(
      url,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $accessToken',
      },
    );
  }
}
