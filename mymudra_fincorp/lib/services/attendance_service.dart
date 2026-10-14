import '../config/app_config.dart';
import 'mobile_encryption.dart';

/// Attendance Service for mobile app
/// Uses the new attendance API endpoints with IST timezone handling
class AttendanceService {
  /// Check in for today
  /// Backend: POST /api/mobile/attendance/checkin
  static Future<Map<String, dynamic>> checkIn({
    required String accessToken,
    String? location,
    double? latitude,
    double? longitude,
  }) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileAttendanceEndpoint}/checkin',
    );

    final body = <String, dynamic>{};
    if (location != null) body['location'] = location;
    if (latitude != null) body['latitude'] = latitude;
    if (longitude != null) body['longitude'] = longitude;

    final result = await postEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
      jsonBody: body,
    );

    // Backend returns: { hasCheckedIn, hasCheckedOut, attendance: {...} }
    return result;
  }

  /// Check out for today
  /// Backend: POST /api/mobile/attendance/checkout
  static Future<Map<String, dynamic>> checkOut({
    required String accessToken,
    String? location,
    double? latitude,
    double? longitude,
  }) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileAttendanceEndpoint}/checkout',
    );

    final body = <String, dynamic>{};
    if (location != null) body['location'] = location;
    if (latitude != null) body['latitude'] = latitude;
    if (longitude != null) body['longitude'] = longitude;

    final result = await postEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
      jsonBody: body,
    );

    // Backend returns: { hasCheckedIn, hasCheckedOut, attendance: {...} }
    return result;
  }

  /// Get today's attendance status
  /// Backend: GET /api/mobile/attendance/status
  static Future<Map<String, dynamic>> getTodayStatus(String accessToken) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileAttendanceEndpoint}/status',
    );

    final result = await getEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
    );

    // Backend returns: { hasCheckedIn, hasCheckedOut, attendance: {...} | null }
    return result;
  }
}
