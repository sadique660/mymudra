import '../config/app_config.dart';
import '../models/lead_model.dart';
import 'mobile_encryption.dart';

class LeadService {
  // Get all leads assigned to current user
  static Future<List<Lead>> getMyLeads(String accessToken) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/my-leads',
    );

    final data = await getEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
    );

    if (data.isNotEmpty) {
      final leads = List<dynamic>.from(data['leads']);
      return leads
          .map((json) => Lead.fromJson(Map<String, dynamic>.from(json)))
          .toList();
    }

    throw Exception('Failed to fetch leads');
  }

  // Get assigned leads based on role-specific statuses
  static Future<List<Lead>> getAssignedLeads(String accessToken) async {
    final allLeads = await getMyLeads(accessToken);

    // Filter based on role-specific assigned statuses
    // Since backend already filters by currentOwnerId, we further filter by status
    return allLeads.where((lead) {
      final status = lead.status.toUpperCase();
      return status == 'NEW' ||
          status == 'CONTACTED' ||
          status == 'ASSIGNED_TO_FIELD' ||
          status == 'ASSIGNED_TO_SENIOR' ||
          status == 'ASSIGNED_TO_SUPERVISOR';
    }).toList();
  }

  // Get follow-up leads with filter options for today and tomorrow
  static Future<List<Lead>> getFollowUpLeads(
    String accessToken, {
    String filter = 'today',
  }) async {
    final allLeads = await getMyLeads(accessToken);
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final tomorrow = DateTime(now.year, now.month, now.day + 1);

    // Filter for FOLLOW_UP status and check followUpDate based on filter
    return allLeads.where((lead) {
      final status = lead.status.toUpperCase();
      if (status != 'FOLLOW_UP') return false;

      // If no followUpDate, fall back to using updatedAt
      if (lead.followUpDate == null) {
        final updatedDate = DateTime(
          lead.updatedAt.year,
          lead.updatedAt.month,
          lead.updatedAt.day,
        );
        if (filter == 'today') {
          return updatedDate.isBefore(today) ||
              updatedDate.isAtSameMomentAs(today);
        } else if (filter == 'tomorrow') {
          return updatedDate.isAtSameMomentAs(tomorrow);
        }
        return false;
      }

      // Use followUpDate directly
      final followUpDay = DateTime(
        lead.followUpDate!.year,
        lead.followUpDate!.month,
        lead.followUpDate!.day,
      );

      if (filter == 'today') {
        // Show if scheduled for today or earlier (pending/overdue)
        return followUpDay.isBefore(today) ||
            followUpDay.isAtSameMomentAs(today);
      } else if (filter == 'tomorrow') {
        // Show if scheduled for tomorrow
        return followUpDay.isAtSameMomentAs(tomorrow);
      }
      return false;
    }).toList();
  }

  // Get lead statistics
  static Future<LeadStats> getLeadStats(String accessToken) async {
    try {
      final allLeads = await getMyLeads(accessToken);

      final totalLeads = allLeads.length;
      final assignedLeads = allLeads.where((lead) {
        final status = lead.status.toUpperCase();
        return status == 'NEW' ||
            status == 'CONTACTED' ||
            status == 'ASSIGNED_TO_FIELD' ||
            status == 'ASSIGNED_TO_SENIOR' ||
            status == 'ASSIGNED_TO_SUPERVISOR';
      }).length;

      // Count only pending/overdue followup leads (not future ones)
      final now = DateTime.now();
      final today = DateTime(now.year, now.month, now.day);

      final followUpLeads = allLeads.where((lead) {
        final status = lead.status.toUpperCase();
        if (status != 'FOLLOW_UP') return false;

        // Apply same filter as getFollowUpLeads
        if (lead.followUpDate == null) {
          final updatedDate = DateTime(
            lead.updatedAt.year,
            lead.updatedAt.month,
            lead.updatedAt.day,
          );
          return updatedDate.isBefore(today) ||
              updatedDate.isAtSameMomentAs(today);
        }

        // Use followUpDate directly (already in IST as UTC)
        final followUpDay = DateTime(
          lead.followUpDate!.year,
          lead.followUpDate!.month,
          lead.followUpDate!.day,
        );

        return followUpDay.isBefore(today) ||
            followUpDay.isAtSameMomentAs(today);
      }).length;

      final newLeads = allLeads.where((lead) {
        return lead.status.toUpperCase() == 'NEW';
      }).length;

      final convertedLeads = allLeads.where((lead) {
        return lead.status.toUpperCase() == 'CONVERTED';
      }).length;

      return LeadStats(
        totalLeads: totalLeads,
        assignedLeads: assignedLeads,
        followUpLeads: followUpLeads,
        newLeads: newLeads,
        convertedLeads: convertedLeads,
      );
    } catch (e) {
      rethrow;
    }
  }

  // Get postponed leads
  static Future<List<Lead>> getPostponedLeads(
    String accessToken, {
    bool overdueOnly = false,
  }) async {
    final allLeads = await getMyLeads(accessToken);
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);

    return allLeads.where((lead) {
      final status = lead.status.toUpperCase();
      if (status != 'POSTPONED') return false;

      if (!overdueOnly) return true;

      // Filter for overdue leads
      if (lead.followUpDate == null) return false;
      final followUpDay = DateTime(
        lead.followUpDate!.year,
        lead.followUpDate!.month,
        lead.followUpDate!.day,
      );
      return followUpDay.isBefore(today);
    }).toList();
  }

  static Future<Lead> createLead(
    String accessToken,
    CreateLeadRequest request,
  ) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}',
    );

    final result = await postEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
      jsonBody: request.toJson(),
    );

    return Lead.fromJson(result['lead'] as Map<String, dynamic>);
  }

  // Get single lead by ID
  static Future<Lead> getLeadById(String accessToken, String leadId) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/$leadId',
    );

    final data = await getEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
    );

    return Lead.fromJson(data['lead'] as Map<String, dynamic>);
  }

  // Update lead details (name and phone)
  static Future<Lead> updateLead(
    String accessToken,
    String leadId, {
    String? firstName,
    String? lastName,
    String? phone,
  }) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/$leadId',
    );

    final Map<String, dynamic> updates = {};
    if (firstName != null) updates['firstName'] = firstName;
    if (lastName != null) updates['lastName'] = lastName;
    if (phone != null) updates['phone'] = phone;

    final result = await postEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
      jsonBody: updates,
    );

    return Lead.fromJson(result['lead'] as Map<String, dynamic>);
  }

  // Get full assignment history for breadcrumb chain
  static Future<List<Map<String, dynamic>>> getAssignmentHistory(
    String accessToken,
    String leadId,
  ) async {
    final url = Uri.parse(
      '${AppConfig.baseUrl}${AppConfig.mobileLeadsEndpoint}/$leadId/assignment-history',
    );

    final data = await getEncryptedJson(
      url,
      headers: {'Authorization': 'Bearer $accessToken'},
    );

    return List<Map<String, dynamic>>.from(
      (data['assignments'] as List).map(
        (a) => Map<String, dynamic>.from(a as Map),
      ),
    );
  }
}
