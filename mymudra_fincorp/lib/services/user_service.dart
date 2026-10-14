import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import '../config/app_config.dart';
import '../models/user_model.dart';
import 'mobile_encryption.dart';

class UserService {
  static Future<User> getCurrentUser(String accessToken) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileUsersEndpoint}/me',
    );

    final data = await getEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
    );

    return User.fromJson(data['user'] as Map<String, dynamic>);
  }

  static Future<void> changePassword(
    String accessToken,
    String newPassword,
  ) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileUsersEndpoint}/password',
    );

    await patchEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
      jsonBody: {'newPassword': newPassword},
    );
  }

  static Future<User> uploadProfileImage(
    String accessToken,
    String imagePath,
  ) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileUsersEndpoint}/profile-picture',
    );

    final request = http.MultipartRequest('POST', url);
    request.headers['Authorization'] = 'Bearer $accessToken';

    final file = await http.MultipartFile.fromPath(
      'image',
      imagePath,
      contentType: MediaType('image', 'jpeg'),
    );
    request.files.add(file);

    final streamed = await request.send();
    final response = await http.Response.fromStream(streamed);

    if (response.statusCode == 401) {
      throw Exception('UNAUTHORIZED');
    }

    if (response.statusCode != 200) {
      final error = json.decode(response.body);
      throw Exception(error['error'] ?? 'Failed to upload profile image');
    }

    final data = json.decode(response.body);
    return User.fromJson(data['user'] as Map<String, dynamic>);
  }
}
