import '../config/app_config.dart';
import 'mobile_encryption.dart';

class ConvertedLeadModel {
  final String id;
  final String? firstName;
  final String? lastName;
  final String? phone;
  final String? email;
  final String? address;
  final String? city;
  final String? state;
  final String status;
  final String? convertedAt;
  final bool hasClientLogin;
  final ClientLoginInfo? clientLogin;

  ConvertedLeadModel({
    required this.id,
    this.firstName,
    this.lastName,
    this.phone,
    this.email,
    this.address,
    this.city,
    this.state,
    required this.status,
    this.convertedAt,
    required this.hasClientLogin,
    this.clientLogin,
  });

  factory ConvertedLeadModel.fromJson(Map<String, dynamic> json) {
    return ConvertedLeadModel(
      id: json['id'] as String,
      firstName: json['firstName'] as String?,
      lastName: json['lastName'] as String?,
      phone: json['phone'] as String?,
      email: json['email'] as String?,
      address: json['address'] as String?,
      city: json['city'] as String?,
      state: json['state'] as String?,
      status: json['status'] as String,
      convertedAt: json['convertedAt'] as String?,
      hasClientLogin: json['hasClientLogin'] as bool,
      clientLogin: json['clientLogin'] != null
          ? ClientLoginInfo.fromJson(json['clientLogin'])
          : null,
    );
  }

  String get fullName => '${firstName ?? ''} ${lastName ?? ''}'.trim();
}

class ClientLoginInfo {
  final String id;
  final String clientName;
  final String status;
  final double? loginAmount;
  final String? loginDate;

  ClientLoginInfo({
    required this.id,
    required this.clientName,
    required this.status,
    this.loginAmount,
    this.loginDate,
  });

  factory ClientLoginInfo.fromJson(Map<String, dynamic> json) {
    return ClientLoginInfo(
      id: json['id'] as String,
      clientName: json['clientName'] as String,
      status: json['status'] as String,
      loginAmount: json['loginAmount'] != null
          ? (json['loginAmount'] as num).toDouble()
          : null,
      loginDate: json['loginDate'] as String?,
    );
  }
}

class ClientLoginModel {
  final String id;
  final String clientName;
  final String? bankLocation;
  final String? loseNo;
  final double? loginAmount;
  final double? disbAmount;
  final double? roi;
  final String status;
  final String? loginDate;
  final String? rejectRemark;
  final String? loanTypeName;
  final String? partnerBankName;
  final LeadInfo? lead;

  ClientLoginModel({
    required this.id,
    required this.clientName,
    this.bankLocation,
    this.loseNo,
    this.loginAmount,
    this.disbAmount,
    this.roi,
    required this.status,
    this.loginDate,
    this.rejectRemark,
    this.loanTypeName,
    this.partnerBankName,
    this.lead,
  });

  factory ClientLoginModel.fromJson(Map<String, dynamic> json) {
    return ClientLoginModel(
      id: json['id'] as String,
      clientName: json['clientName'] as String,
      bankLocation: json['bankLocation'] as String?,
      loseNo: json['loseNo'] as String?,
      loginAmount: json['loginAmount'] != null
          ? (json['loginAmount'] as num).toDouble()
          : null,
      disbAmount: json['disbAmount'] != null
          ? (json['disbAmount'] as num).toDouble()
          : null,
      roi: json['roi'] != null ? (json['roi'] as num).toDouble() : null,
      status: json['status'] as String,
      loginDate: json['loginDate'] as String?,
      rejectRemark: json['rejectRemark'] as String?,
      loanTypeName: json['loanType']?['name'] as String?,
      partnerBankName: json['partnerBank']?['name'] as String?,
      lead: json['lead'] != null ? LeadInfo.fromJson(json['lead']) : null,
    );
  }
}

class LeadInfo {
  final String id;
  final String? firstName;
  final String? lastName;
  final String? phone;
  final String? email;

  LeadInfo({
    required this.id,
    this.firstName,
    this.lastName,
    this.phone,
    this.email,
  });

  factory LeadInfo.fromJson(Map<String, dynamic> json) {
    return LeadInfo(
      id: json['id'] as String,
      firstName: json['firstName'] as String?,
      lastName: json['lastName'] as String?,
      phone: json['phone'] as String?,
      email: json['email'] as String?,
    );
  }

  String get fullName => '${firstName ?? ''} ${lastName ?? ''}'.trim();
}

class ClientLoginMobileService {
  // Fetch converted leads with pagination and search
  static Future<Map<String, dynamic>> getConvertedLeads({
    required String token,
    int page = 1,
    int pageSize = 20,
    String search = '',
  }) async {
    try {
      final queryParams = {
        'page': page.toString(),
        'pageSize': pageSize.toString(),
        if (search.isNotEmpty) 'search': search,
      };

      final uri = Uri.parse(
        '${AppConfig.baseUrl}/api/mobile/client-logins/converted-leads',
      ).replace(queryParameters: queryParams);

      final data = await getEncryptedJson(
        uri,
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      // Transform data
      final withClientLogin = (data['withClientLogin']['items'] as List)
          .map((item) => ConvertedLeadModel.fromJson(item))
          .toList();

      final withoutClientLogin = (data['withoutClientLogin']['items'] as List)
          .map((item) => ConvertedLeadModel.fromJson(item))
          .toList();

      return {
        'withClientLogin': withClientLogin,
        'withoutClientLogin': withoutClientLogin,
        'pagination': data['pagination'],
      };
    } catch (e) {
      throw Exception('Failed to load converted leads: $e');
    }
  }

  // Fetch client login stats
  static Future<Map<String, int>> getClientLoginStats(String token) async {
    try {
      final data = await getEncryptedJson(
        Uri.parse('${AppConfig.baseUrl}/api/mobile/client-logins/stats'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );
      return {
        'total': data['total'] as int,
        'pending': data['pending'] as int,
        'approved': data['approved'] as int,
        'disbursed': data['disbursed'] as int,
        'rejected': data['rejected'] as int,
      };
    } catch (e) {
      throw Exception('Failed to load stats: $e');
    }
  }

  // Fetch client logins with pagination and search
  static Future<Map<String, dynamic>> getClientLogins({
    required String token,
    int page = 1,
    int pageSize = 20,
    String search = '',
  }) async {
    try {
      final queryParams = {
        'page': page.toString(),
        'pageSize': pageSize.toString(),
        if (search.isNotEmpty) 'search': search,
      };

      final uri = Uri.parse(
        '${AppConfig.baseUrl}/api/mobile/client-logins',
      ).replace(queryParameters: queryParams);

      final data = await getEncryptedJson(
        uri,
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      final items = (data['items'] as List)
          .map((item) => ClientLoginModel.fromJson(item))
          .toList();

      return {'items': items, 'pagination': data['pagination']};
    } catch (e) {
      throw Exception('Failed to load client logins: $e');
    }
  }

  // Update client login (limited fields)
  static Future<ClientLoginModel> updateClientLogin({
    required String token,
    required String id,
    double? roi,
    String? status,
    String? rejectRemark,
  }) async {
    try {
      final payload = <String, dynamic>{};
      if (roi != null) payload['roi'] = roi;
      if (status != null) payload['status'] = status;
      if (rejectRemark != null) payload['rejectRemark'] = rejectRemark;

      final result = await patchEncryptedJson(
        Uri.parse('${AppConfig.baseUrl}/api/mobile/client-logins/$id'),
        headers: {'Authorization': 'Bearer $token'},
        jsonBody: payload,
      );

      return ClientLoginModel.fromJson(result);
    } catch (e) {
      throw Exception('Failed to update client login: $e');
    }
  }

  // Create client login (uses web endpoint, supervisors can create)
  static Future<ClientLoginModel> createClientLogin({
    required String token,
    required Map<String, dynamic> payload,
  }) async {
    try {
      final data = await postEncryptedJson(
        Uri.parse('${AppConfig.baseUrl}/api/mobile/client-logins'),
        headers: {'Authorization': 'Bearer $token'},
        jsonBody: payload,
      );

      return ClientLoginModel.fromJson(data);
    } catch (e) {
      throw Exception('Failed to create client login: $e');
    }
  }
}
