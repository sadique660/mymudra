class User {
  final String id;
  final String email;
  final String name;
  final String? phone;
  final String role;
  final String roleId;
  final String? workLocationId;
  final WorkLocation? workLocation;
  final bool isActive;
  final String? profileImagePath;

  User({
    required this.id,
    required this.email,
    required this.name,
    this.phone,
    required this.role,
    required this.roleId,
    this.workLocationId,
    this.workLocation,
    required this.isActive,
    this.profileImagePath,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] as String,
      email: json['email'] as String,
      name: json['name'] as String,
      phone: json['phone'] as String?,
      role: json['role'] as String,
      roleId: json['roleId'] as String,
      workLocationId: json['workLocationId'] as String?,
      workLocation: json['workLocation'] != null
          ? WorkLocation.fromJson(json['workLocation'] as Map<String, dynamic>)
          : null,
      isActive: json['isActive'] as bool,
      profileImagePath: json['profileImagePath'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'email': email,
    'name': name,
    'phone': phone,
    'role': role,
    'roleId': roleId,
    'workLocationId': workLocationId,
    'workLocation': workLocation?.toJson(),
    'isActive': isActive,
    'profileImagePath': profileImagePath,
  };

  String get roleDisplayName => role.replaceAll('_', ' ');
}

class WorkLocation {
  final String id;
  final String name;

  WorkLocation({required this.id, required this.name});

  factory WorkLocation.fromJson(Map<String, dynamic> json) =>
      WorkLocation(id: json['id'] as String, name: json['name'] as String);

  Map<String, dynamic> toJson() => {'id': id, 'name': name};
}
