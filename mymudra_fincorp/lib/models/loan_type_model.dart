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

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'isActive': isActive,
    };
  }
}
