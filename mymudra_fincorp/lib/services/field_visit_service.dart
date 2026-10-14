import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';
import '../config/app_config.dart';
import 'mobile_encryption.dart';

class FieldVisitService {
  // Get assigned field visits for current user (today + tomorrow)
  static Future<Map<String, dynamic>> getAssignedVisits(String token) async {
    final data = await getEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/field-visits/assigned',
      ),
      headers: {'Authorization': 'Bearer $token'},
    );
    return {'today': data['today'] ?? [], 'tomorrow': data['tomorrow'] ?? []};
  }

  // Get follow-up field visits (rescheduled/pending)
  static Future<List<dynamic>> getFollowUpVisits(String token) async {
    final data = await getEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/field-visits/followup',
      ),
      headers: {'Authorization': 'Bearer $token'},
    );
    return data['visits'] as List;
  }

  // Get field visit by ID
  static Future<Map<String, dynamic>> getVisitById(
    String token,
    String visitId,
  ) async {
    final data = await getEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/field-visits/$visitId',
      ),
      headers: {'Authorization': 'Bearer $token'},
    );
    return data['visit'];
  }

  // Mark visit as completed
  static Future<void> completeVisit({
    required String token,
    required String visitId,
    required String remarks,
    required double latitude,
    required double longitude,
  }) async {
    await postEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/field-visits/$visitId/complete',
      ),
      headers: {'Authorization': 'Bearer $token'},
      jsonBody: {
        'remarks': remarks,
        'latitude': latitude,
        'longitude': longitude,
      },
    );
  }

  // Reschedule visit
  static Future<void> rescheduleVisit({
    required String token,
    required String visitId,
    required String reason,
    required DateTime newDate,
  }) async {
    await postEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/field-visits/$visitId/reschedule',
      ),
      headers: {'Authorization': 'Bearer $token'},
      jsonBody: {'reason': reason, 'newDate': newDate.toIso8601String()},
    );
  }

  // Create field visit with image upload (NEW - For independent field visits)
  static Future<Map<String, dynamic>> createFieldVisit({
    required String token,
    required String clientFirstName,
    required String clientLastName,
    required String clientLocation,
    required double latitude,
    required double longitude,
    String? locationString,
    String? loanTypeId,
    String? status,
    required String imagePath,
  }) async {
    try {
      var request = http.MultipartRequest(
        'POST',
        Uri.parse('${AppConfig.baseUrl}/api/mobile/field-visits'),
      );

      // Add headers
      request.headers['Authorization'] = 'Bearer $token';

      // Add form fields
      request.fields['clientFirstName'] = clientFirstName;
      request.fields['clientLastName'] = clientLastName;
      request.fields['clientLocation'] = clientLocation;
      request.fields['latitude'] = latitude.toString();
      request.fields['longitude'] = longitude.toString();

      if (locationString != null && locationString.isNotEmpty) {
        request.fields['locationString'] = locationString;
      }

      if (loanTypeId != null && loanTypeId.isNotEmpty) {
        request.fields['loanTypeId'] = loanTypeId;
      }

      if (status != null && status.isNotEmpty) {
        request.fields['status'] = status;
      }

      // Add image file
      var file = await http.MultipartFile.fromPath(
        'image',
        imagePath,
        contentType: MediaType('image', 'jpeg'),
      );
      request.files.add(file);

      // Send request
      var streamedResponse = await request.send();
      var response = await http.Response.fromStream(streamedResponse);

      if (response.statusCode == 401) {
        throw Exception('UNAUTHORIZED');
      }

      if (response.statusCode != 201) {
        final error = json.decode(response.body);
        throw Exception(error['error'] ?? 'Failed to create field visit');
      }

      final data = json.decode(response.body);
      return data['fieldVisit'];
    } catch (e) {
      throw Exception('Failed to create field visit: $e');
    }
  }

  // Get my field visits (as agent)
  static Future<List<dynamic>> getMyFieldVisits(String token) async {
    final data = await getEncryptedJson(
      Uri.parse('${AppConfig.baseUrl}/api/mobile/field-visits/my-visits'),
      headers: {'Authorization': 'Bearer $token'},
    );
    return data['fieldVisits'] as List;
  }
}
