import '../config/app_config.dart';
import 'mobile_encryption.dart';

/// Service for fetching conversion reports
class ConversionReportsService {
  /// Get stats for converted leads and client logins for the current user
  /// This uses the same endpoint and structure as the web staff dashboard.
  static Future<Map<String, dynamic>> getConversionStats(
    String accessToken, {
    String? userId,
  }) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}/api/mobile/leads/my-conversion-stats',
    );

    final result = await getEncryptedJson(
      url,
      headers: {
        'Authorization': 'Bearer $accessToken',
        'Content-Type': 'application/json',
      },
    );

    // Response shape matches the web endpoint: { userId, userName?, conversions, approvedLogins }
    return result;
  }
}
