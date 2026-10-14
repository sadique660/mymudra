import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/app_config.dart';

/// Client Login Service for mobile app
/// Uses mobile-specific API endpoints
class ClientLoginService {
  /// Get stats for converted leads and client logins
  static Future<Map<String, dynamic>> getConvertedLeadsStats(String accessToken, {String? userId}) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}/api/mobile/client-logins/stats',
    );
    
    final requestBody = {
      'timePeriods': ['day', 'week', 'fifteenDays', 'month', 'threeMonths', 'sixMonths', 'year', 'lifetime'],
      'userId': userId,
    };

    final response = await http.post(
      url,
      headers: {
        'Authorization': 'Bearer $accessToken',
        'Content-Type': 'application/json'
      },
      body: json.encode(requestBody),
    );

    if (response.statusCode == 401) {
      throw Exception('UNAUTHORIZED');
    }

    if (response.statusCode != 200) {
      final error = json.decode(response.body);
      throw Exception(error['error'] ?? 'Failed to fetch stats');
    }

    return Map<String, dynamic>.from(json.decode(response.body));
  }

  /// Get converted leads for client login creation
  static Future<List<dynamic>> getConvertedLeads(String accessToken) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}/api/mobile/client-logins/converted-leads',
    );
    print("Fetching converted leads from: $url"); // Debug logging

    final response = await http.get(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
    );

    if (response.statusCode == 401) {
      throw Exception('UNAUTHORIZED');
    }

    if (response.statusCode != 200) {
      final error = json.decode(response.body);
      throw Exception(error['error'] ?? 'Failed to fetch converted leads');
    }

    return List<dynamic>.from(json.decode(response.body));
  }
}
