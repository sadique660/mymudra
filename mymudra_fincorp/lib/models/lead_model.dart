class Lead {
  final String id;
  final String firstName;
  final String lastName;
  final String? email;
  final String mobile;
  final String? secondaryMobile;
  final String address;
  final String city;
  final String state;
  final String pincode;
  final String? sourceId;
  final String? sourceName;
  final String? sourceType;
  final String? currentOwnerId;
  final String? currentOwnerName;
  final String? currentOwnerRole;
  final bool isReassigned;
  final String? reassignedTo;
  final String? reassignedToName;
  final String? reassignedToRole;
  final DateTime? reassignedAt;
  final String status;
  final DateTime createdAt;
  final DateTime updatedAt;
  final DateTime? followUpDate;
  final String? followUpNote;
  // Last assignment info
  final String? lastAssignedByName;
  final String? lastAssignedByRole;
  final String? lastAssignedByWorkLocation;
  final DateTime? lastAssignedAt;

  Lead({
    required this.id,
    required this.firstName,
    required this.lastName,
    this.email,
    required this.mobile,
    this.secondaryMobile,
    required this.address,
    required this.city,
    required this.state,
    required this.pincode,
    this.sourceId,
    this.sourceName,
    this.sourceType,
    this.currentOwnerId,
    this.currentOwnerName,
    this.currentOwnerRole,
    required this.isReassigned,
    this.reassignedTo,
    this.reassignedToName,
    this.reassignedToRole,
    this.reassignedAt,
    required this.status,
    required this.createdAt,
    required this.updatedAt,
    this.followUpDate,
    this.followUpNote,
    this.lastAssignedByName,
    this.lastAssignedByRole,
    this.lastAssignedByWorkLocation,
    this.lastAssignedAt,
  });

  factory Lead.fromJson(Map<String, dynamic> json) {
    // Debug logging to identify null cast issues
    void logFieldError(String field, dynamic value) {
      // ignore: avoid_print
      print('[Lead.fromJson] WARNING: field "$field" is null or unexpected type. '
          'Lead id=${json["id"]}, firstName=${json["firstName"]}, value=$value');
    }

    final rawMobile = json['mobile'] ?? json['phone'];
    if (rawMobile == null) {
      logFieldError('mobile/phone', null);
    }

    return Lead(
      id: (json['id'] as String?) ?? 'unknown-id',
      firstName: (json['firstName'] as String?) ?? '',
      lastName: (json['lastName'] as String?) ?? '',
      email: json['email'] as String?,
      mobile: (rawMobile as String?) ?? '',
      secondaryMobile:
          (json['secondaryMobile'] ?? json['secondaryPhone']) as String?,
      address: (json['address'] as String?) ?? '',
      city: (json['city'] as String?) ?? '',
      state: (json['state'] as String?) ?? '',
      pincode: (json['pincode'] as String?) ?? '',
      sourceId: json['sourceId'] as String?,
      sourceName: json['sourceName'] as String?,
      sourceType: json['sourceType'] as String?,
      currentOwnerId: json['currentOwnerId'] as String?,
      currentOwnerName: json['currentOwnerName'] as String?,
      currentOwnerRole: json['currentOwnerRole'] as String?,
      isReassigned: json['isReassigned'] as bool? ?? false,
      reassignedTo: json['reassignedTo'] as String?,
      reassignedToName: json['reassignedToName'] as String?,
      reassignedToRole: json['reassignedToRole'] as String?,
      reassignedAt: json['reassignedAt'] != null
          ? DateTime.parse(json['reassignedAt'] as String)
          : null,
      status: (json['status'] as String?) ?? 'UNKNOWN',
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
      followUpDate: json['followUpDate'] != null
          ? DateTime.parse(json['followUpDate'] as String)
          : null,
      followUpNote: json['followUpNote'] as String?,
      lastAssignedByName: json['lastAssignedByName'] as String?,
      lastAssignedByRole: json['lastAssignedByRole'] as String?,
      lastAssignedByWorkLocation: json['lastAssignedByWorkLocation'] as String?,
      lastAssignedAt: json['lastAssignedAt'] != null
          ? DateTime.parse(json['lastAssignedAt'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'firstName': firstName,
    'lastName': lastName,
    'email': email,
    'mobile': mobile,
    'secondaryMobile': secondaryMobile,
    'address': address,
    'city': city,
    'state': state,
    'pincode': pincode,
    'sourceId': sourceId,
    'sourceName': sourceName,
    'sourceType': sourceType,
    'currentOwnerId': currentOwnerId,
    'currentOwnerName': currentOwnerName,
    'currentOwnerRole': currentOwnerRole,
    'isReassigned': isReassigned,
    'reassignedTo': reassignedTo,
    'reassignedToName': reassignedToName,
    'reassignedToRole': reassignedToRole,
    'reassignedAt': reassignedAt?.toIso8601String(),
    'status': status,
    'createdAt': createdAt.toIso8601String(),
    'updatedAt': updatedAt.toIso8601String(),
    'followUpDate': followUpDate?.toIso8601String(),
    'followUpNote': followUpNote,
    'lastAssignedByName': lastAssignedByName,
    'lastAssignedByRole': lastAssignedByRole,
    'lastAssignedByWorkLocation': lastAssignedByWorkLocation,
    'lastAssignedAt': lastAssignedAt?.toIso8601String(),
  };

  String get fullName => '$firstName $lastName';

  String get statusDisplayName {
    return status
        .replaceAll('_', ' ')
        .split(' ')
        .map((word) => word[0].toUpperCase() + word.substring(1).toLowerCase())
        .join(' ');
  }
}

class LeadStats {
  final int totalLeads;
  final int assignedLeads;
  final int followUpLeads;
  final int newLeads;
  final int convertedLeads;

  LeadStats({
    required this.totalLeads,
    required this.assignedLeads,
    required this.followUpLeads,
    required this.newLeads,
    required this.convertedLeads,
  });

  factory LeadStats.fromJson(Map<String, dynamic> json) {
    return LeadStats(
      totalLeads: json['totalLeads'] as int? ?? 0,
      assignedLeads: json['assignedLeads'] as int? ?? 0,
      followUpLeads: json['followUpLeads'] as int? ?? 0,
      newLeads: json['newLeads'] as int? ?? 0,
      convertedLeads: json['convertedLeads'] as int? ?? 0,
    );
  }
}

class CreateLeadRequest {
  final String firstName;
  final String lastName;
  final String? email;
  final String phone;
  final String? secondaryPhone;
  final String address;
  final String city;
  final String state;
  final String pincode;
  final String sourceId;
  final String sourceName;
  final String sourceType;
  final String? currentOwnerId;
  final String? note;
  final String status;

  CreateLeadRequest({
    required this.firstName,
    required this.lastName,
    this.email,
    required this.phone,
    this.secondaryPhone,
    required this.address,
    required this.city,
    required this.state,
    required this.pincode,
    required this.sourceId,
    required this.sourceName,
    required this.sourceType,
    this.currentOwnerId,
    this.note,
    this.status = 'NEW',
  });

  Map<String, dynamic> toJson() => {
    'firstName': firstName,
    'lastName': lastName,
    if (email != null) 'email': email,
    'phone': phone,
    if (secondaryPhone != null) 'secondaryPhone': secondaryPhone,
    'address': address,
    'city': city,
    'state': state,
    'pincode': pincode,
    'sourceId': sourceId,
    'sourceName': sourceName,
    'sourceType': sourceType,
    if (currentOwnerId != null) 'currentOwnerId': currentOwnerId,
    if (note != null) 'note': note,
    'status': status,
  };
}
