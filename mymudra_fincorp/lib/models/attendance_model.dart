class Attendance {
  final String id;
  final String userId;
  final DateTime date;
  final DateTime? checkInTime;
  final DateTime? checkOutTime;
  final String status;
  final double? workHours;

  Attendance({
    required this.id,
    required this.userId,
    required this.date,
    this.checkInTime,
    this.checkOutTime,
    required this.status,
    this.workHours,
  });

  factory Attendance.fromJson(Map<String, dynamic> json) => Attendance(
    id: json['id'] as String,
    userId: json['userId'] as String,
    date: DateTime.parse(json['date'] as String),
    checkInTime: json['checkInTime'] != null
        ? DateTime.parse(json['checkInTime'] as String)
        : null,
    checkOutTime: json['checkOutTime'] != null
        ? DateTime.parse(json['checkOutTime'] as String)
        : null,
    status: json['status'] as String,
    workHours: json['workHours'] != null
        ? (json['workHours'] as num).toDouble()
        : null,
  );
}
