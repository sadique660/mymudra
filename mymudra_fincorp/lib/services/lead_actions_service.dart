import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/app_config.dart';
import '../models/location_model.dart';
import 'mobile_encryption.dart';

class LeadActionsService {
  // Add to Follow-up
  static Future<void> addToFollowUp({
    required String token,
    required String leadId,
    required String reason,
    required DateTime followUpDate,
  }) async {
    final requestBody = {
      'leadId': leadId,
      'reason': reason,
      'followUpDate': followUpDate.toIso8601String(),
    };

    await postEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/actions/add-to-followup',
      ),
      headers: {'Authorization': 'Bearer $token'},
      jsonBody: requestBody,
    );
  }

  // Mark as Converted
  static Future<void> markAsConverted({
    required String token,
    required String leadId,
    required String remark,
    String? loanTypeId,
  }) async {
    final body = {'leadId': leadId, 'remark': remark};
    if (loanTypeId != null) {
      body['loanTypeId'] = loanTypeId;
    }

    await postEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/actions/mark-converted',
      ),
      headers: {'Authorization': 'Bearer $token'},
      jsonBody: body,
    );
  }

  // Mark as Lost (Postponed)
  static Future<void> markAsLost({
    required String token,
    required String leadId,
    required String reason,
    required DateTime availableDate,
  }) async {
    final requestBody = {
      'leadId': leadId,
      'reason': reason,
      'availableDate': availableDate.toIso8601String(),
    };

    await postEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/actions/mark-lost',
      ),
      headers: {'Authorization': 'Bearer $token'},
      jsonBody: requestBody,
    );
  }

  // Reassign for Field Visit
  static Future<void> reassignForFieldVisit({
    required String token,
    required String leadId,
    required String workLocationId,
    required String assignedToId,
    required String reason,
    required DateTime visitDate,
  }) async {
    final requestBody = {
      'leadId': leadId,
      'workLocationId': workLocationId,
      'assignedToId': assignedToId,
      'reason': reason,
      'visitDate': visitDate.toIso8601String(),
    };

    await postEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/actions/reassign-field-visit',
      ),
      headers: {'Authorization': 'Bearer $token'},
      jsonBody: requestBody,
    );
  }

  // Reassign to Senior
  static Future<void> reassignToSenior({
    required String token,
    required String leadId,
    required String workLocationId,
    required String seniorId,
    required String reason,
    required DateTime assignmentDate,
  }) async {
    final body = {
      'leadId': leadId,
      'workLocationId': workLocationId,
      'seniorId': seniorId,
      'reason': reason,
      'assignmentDate': assignmentDate.toIso8601String(),
    };

    await postEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/actions/reassign-to-senior',
      ),
      headers: {'Authorization': 'Bearer $token'},
      jsonBody: body,
    );
  }

  // Reassign to Supervisor
  static Future<void> reassignToSupervisor({
    required String token,
    required String leadId,
    required String workLocationId,
    required String supervisorId,
    required String reason,
    required DateTime assignmentDate,
  }) async {
    final body = {
      'leadId': leadId,
      'workLocationId': workLocationId,
      'supervisorId': supervisorId,
      'reason': reason,
      'assignmentDate': assignmentDate.toIso8601String(),
    };

    await postEncryptedJson(
      Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/actions/reassign-to-supervisor',
      ),
      headers: {'Authorization': 'Bearer $token'},
      jsonBody: body,
    );
  }

  // Get Work Locations
  static Future<List<WorkLocation>> getWorkLocations(String token) async {
    try {
      final data = await getEncryptedJson(
        Uri.parse(
          '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/work-locations',
        ),
        headers: {'Authorization': 'Bearer $token'},
      );
      if (data['locations'] == null) {
        throw Exception('No locations data in response');
      }

      final locationsList = data['locations'] as List;
      final locations = <WorkLocation>[];

      for (var i = 0; i < locationsList.length; i++) {
        try {
          final locationJson = locationsList[i] as Map<String, dynamic>;
          locations.add(WorkLocation.fromJson(locationJson));
        } catch (e) {
          print('Error parsing location at index $i: $e');
          print('Location data: ${locationsList[i]}');
          // Continue with other locations instead of failing completely
          continue;
        }
      }

      return locations;
    } catch (e) {
      print('Error in getWorkLocations: $e');
      rethrow;
    }
  }

  // Get Users by Location
  static Future<List<LocationUser>> getUsersByLocation({
    required String token,
    required String workLocationId,
    String? role,
  }) async {
    try {
      final Map<String, String> queryParams = {
        'workLocationId': workLocationId,
      };
      if (role != null) {
        queryParams['role'] = role;
      }

      final uri = Uri.parse(
        '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/users-by-location',
      ).replace(queryParameters: queryParams);

      final data = await getEncryptedJson(
        uri,
        headers: {'Authorization': 'Bearer $token'},
      );

      if (data['users'] == null) {
        throw Exception('Invalid response: users field is missing');
      }

      final usersList = data['users'] as List;
      final users = <LocationUser>[];

      for (var i = 0; i < usersList.length; i++) {
        try {
          final userJson = usersList[i] as Map<String, dynamic>;
          users.add(LocationUser.fromJson(userJson));
        } catch (e) {
          print('Error parsing user at index $i: $e');
          print('User data: ${usersList[i]}');
          // Continue with other users instead of failing completely
          continue;
        }
      }

      return users;
    } catch (e) {
      print('Error in getUsersByLocation: $e');
      rethrow;
    }
  }
}

class LoanType {
  final String id;
  final String name;
  final String? description;
  final bool isActive;

  LoanType({
    required this.id,
    required this.name,
    this.description,
    required this.isActive,
  });

  factory LoanType.fromJson(Map<String, dynamic> json) {
    return LoanType(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      isActive: json['isActive'] as bool? ?? true,
    );
  }
}

class LoanTypesService {
  static Future<List<LoanType>> getLoanTypes(String token) async {
    final response = await http.get(
      Uri.parse('${AppConfig.baseUrl}/api/mobile/loan-types'),
      headers: {'Authorization': 'Bearer $token'},
    );

    if (response.statusCode == 401) {
      throw Exception('UNAUTHORIZED');
    }

    if (response.statusCode != 200) {
      throw Exception('Failed to load loan types');
    }

    final data = json.decode(response.body);
    final loanTypes = (data['items'] as List)
        .map((json) => LoanType.fromJson(json))
        .where((lt) => lt.isActive)
        .toList();
    return loanTypes;
  }
}
