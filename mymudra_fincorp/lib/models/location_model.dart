class WorkLocation {
  final String id;
  final String name;
  final String? address;
  final String? city;
  final String? state;
  final String? pincode;
  final String? country;
  final bool isActive;

  WorkLocation({
    required this.id,
    required this.name,
    this.address,
    this.city,
    this.state,
    this.pincode,
    this.country,
    required this.isActive,
  });

  factory WorkLocation.fromJson(Map<String, dynamic> json) {
    return WorkLocation(
      id: json['id'] as String,
      name: json['name'] as String,
      address: json['address'] as String?,
      city: json['city'] as String?,
      state: json['state'] as String?,
      pincode: json['pincode'] as String?,
      country: json['country'] as String?,
      isActive: json['isActive'] as bool? ?? true,
    );
  }
}

class LocationUser {
  final String id;
  final String name;
  final String? email;  // Make email optional since backend doesn't always send it
  final String role;

  LocationUser({
    required this.id,
    required this.name,
    this.email,  // Make email optional
    required this.role,
  });

  factory LocationUser.fromJson(Map<String, dynamic> json) {
    // Handle both flat string role and nested object role
    String parsedRole = 'Unknown Role';
    if (json['role'] != null) {
      if (json['role'] is String) {
        // Backend mobile API returns role as flat string
        parsedRole = json['role'] as String;
      } else if (json['role'] is Map) {
        // Some APIs might return role as nested object
        parsedRole = json['role']['name'] ?? 'Unknown Role';
      }
    }
    
    return LocationUser(
      id: json['id'] as String,
      name: json['name'] as String? ?? 'Unknown',
      email: json['email'] as String? ?? '',
      role: parsedRole,
    );
  }
}
