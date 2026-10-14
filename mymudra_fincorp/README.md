# MyMudra FinCorp Mobile App

Flutter mobile application for MyMudra FinCorp with role-based access for Telecaller, Field Agent, Senior, and Supervisor roles.

## Setup Instructions

### 1. Install Dependencies

```bash
flutter pub get
```

### 2. Create Directory Structure

Create these directories in the `lib` folder:

```
lib/
├── config/
├── models/
├── providers/
├── screens/
├── services/
├── utils/
└── widgets/
```

### 3. Create Required Files

You need to create the following files manually. The code for each file is provided below.

## File Contents

### `lib/config/app_config.dart`

**IMPORTANT: Update `baseUrl` before deployment!**

```dart
class AppConfig {
  // TODO: Update before deployment
  // Android emulator: 'http://10.0.2.2:3000'
  // iOS simulator: 'http://localhost:3000'
  // Production: 'https://your-domain.com'
  static const String baseUrl = 'http://10.0.2.2:3000';
  
  static const String apiVersion = '/api';
  static String get apiBaseUrl => '$baseUrl$apiVersion';
  
  // Endpoints
  static String get loginEndpoint => '$apiBaseUrl/auth/mobile/login/mobile';
  static String get logoutEndpoint => '$apiBaseUrl/auth/mobile/logout';
  static String get userProfileEndpoint => '$apiBaseUrl/users/mobile/me';
  static String get markAttendanceEndpoint => '$apiBaseUrl/attendance/mark';
  static String get myAttendanceEndpoint => '$apiBaseUrl/attendance/my';
  
  static const String appName = 'MyMudra FinCorp';
  static const int requestTimeout = 30;
}
```

### `lib/utils/time_utils.dart`

```dart
import 'package:intl/intl.dart';

class TimeUtils {
  static const Duration istOffset = Duration(hours: 5, minutes: 30);
  
  static DateTime utcToIst(DateTime utcTime) => utcTime.add(istOffset);
  static DateTime istToUtc(DateTime istTime) => istTime.subtract(istOffset);
  
  static String formatToIst(DateTime utcTime, {String format = 'dd MMM yyyy, hh:mm a'}) {
    return DateFormat(format).format(utcToIst(utcTime));
  }
  
  static String formatTimeOnly(DateTime utcTime) => formatToIst(utcTime, format: 'hh:mm a');
  static String formatDateOnly(DateTime utcTime) => formatToIst(utcTime, format: 'dd MMM yyyy');
  static DateTime getCurrentIst() => utcToIst(DateTime.now().toUtc());
  static DateTime getCurrentUtc() => DateTime.now().toUtc();
}
```

### `lib/models/user_model.dart`

```dart
class UserModel {
  final String id;
  final String email;
  final String role;

  UserModel({required this.id, required this.email, required this.role});

  factory UserModel.fromJson(Map<String, dynamic> json) => UserModel(
        id: json['id'] as String,
        email: json['email'] as String,
        role: json['role'] as String,
      );

  Map<String, dynamic> toJson() => {'id': id, 'email': email, 'role': role};

  bool get isTelecaller => role == 'TELECALLER';
  bool get isFieldAgent => role == 'FIELD_AGENT';
  bool get isSenior => role == 'SENIOR';
  bool get isSupervisor => role == 'SUPERVISOR';
  bool get isAdmin => role == 'ADMIN';
}
```

### `lib/models/attendance_model.dart`

```dart
class AttendanceModel {
  final String id;
  final String userId;
  final DateTime date;
  final DateTime? checkInTime;
  final DateTime? checkOutTime;
  final String status;
  final double? workHours;

  AttendanceModel({
    required this.id,
    required this.userId,
    required this.date,
    this.checkInTime,
    this.checkOutTime,
    required this.status,
    this.workHours,
  });

  factory AttendanceModel.fromJson(Map<String, dynamic> json) => AttendanceModel(
        id: json['id'] as String,
        userId: json['userId'] as String,
        date: DateTime.parse(json['date'] as String),
        checkInTime: json['checkInTime'] != null ? DateTime.parse(json['checkInTime']) : null,
        checkOutTime: json['checkOutTime'] != null ? DateTime.parse(json['checkOutTime']) : null,
        status: json['status'] as String,
        workHours: json['workHours']?.toDouble(),
      );

  bool get isCheckedIn => status == 'CHECKED_IN';
  bool get isCheckedOut => status == 'CHECKED_OUT';
}
```

### `lib/services/storage_service.dart`

```dart
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';

class StorageService {
  static final StorageService _instance = StorageService._internal();
  factory StorageService() => _instance;
  StorageService._internal();

  final _secureStorage = const FlutterSecureStorage();

  Future<void> saveToken(String token) async {
    await _secureStorage.write(key: 'access_token', value: token);
  }

  Future<String?> getToken() async {
    return await _secureStorage.read(key: 'access_token');
  }

  Future<void> deleteToken() async {
    await _secureStorage.delete(key: 'access_token');
  }

  Future<void> saveUserData(Map<String, dynamic> userData) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('user_data', jsonEncode(userData));
  }

  Future<Map<String, dynamic>?> getUserData() async {
    final prefs = await SharedPreferences.getInstance();
    final data = prefs.getString('user_data');
    return data != null ? jsonDecode(data) as Map<String, dynamic> : null;
  }

  Future<void> clearAll() async {
    await _secureStorage.deleteAll();
    final prefs = await SharedPreferences.getInstance();
    await prefs.clear();
  }
}
```

### `lib/services/api_service.dart`

```dart
import 'dart:convert';
import 'package:http/http.dart' as http;
import '../config/app_config.dart';
import 'storage_service.dart';

class ApiService {
  final StorageService _storage = StorageService();

  Future<Map<String, String>> _getHeaders({bool includeAuth = true}) async {
    final headers = {'Content-Type': 'application/json'};
    if (includeAuth) {
      final token = await _storage.getToken();
      if (token != null) headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  Future<Map<String, dynamic>> post(String url, Map<String, dynamic> body, {bool includeAuth = true}) async {
    final headers = await _getHeaders(includeAuth: includeAuth);
    final response = await http.post(Uri.parse(url), headers: headers, body: jsonEncode(body))
        .timeout(Duration(seconds: AppConfig.requestTimeout));
    return _handleResponse(response);
  }

  Future<Map<String, dynamic>> get(String url, {bool includeAuth = true}) async {
    final headers = await _getHeaders(includeAuth: includeAuth);
    final response = await http.get(Uri.parse(url), headers: headers)
        .timeout(Duration(seconds: AppConfig.requestTimeout));
    return _handleResponse(response);
  }

  Map<String, dynamic> _handleResponse(http.Response response) {
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return jsonDecode(response.body) as Map<String, dynamic>;
    }
    final error = jsonDecode(response.body);
    throw Exception(error['error'] ?? 'Request failed');
  }
}
```

### `lib/services/auth_service.dart`

```dart
import '../config/app_config.dart';
import '../models/user_model.dart';
import 'api_service.dart';
import 'storage_service.dart';

class AuthService {
  final ApiService _api = ApiService();
  final StorageService _storage = StorageService();

  Future<UserModel> login(String email, String password) async {
    final response = await _api.post(
      AppConfig.loginEndpoint,
      {'email': email, 'password': password},
      includeAuth: false,
    );

    final token = response['accessToken'] as String;
    final userData = response['user'] as Map<String, dynamic>;

    await _storage.saveToken(token);
    await _storage.saveUserData(userData);

    return UserModel.fromJson(userData);
  }

  Future<void> logout() async {
    try {
      await _api.post(AppConfig.logoutEndpoint, {});
    } finally {
      await _storage.clearAll();
    }
  }

  Future<UserModel?> getCurrentUser() async {
    final userData = await _storage.getUserData();
    return userData != null ? UserModel.fromJson(userData) : null;
  }

  Future<bool> isLoggedIn() async => await _storage.getToken() != null;

  Future<UserModel> fetchProfile() async {
    final response = await _api.get(AppConfig.userProfileEndpoint);
    final userData = response['user'] as Map<String, dynamic>;
    await _storage.saveUserData(userData);
    return UserModel.fromJson(userData);
  }
}
```

### `lib/services/attendance_service.dart`

```dart
import '../config/app_config.dart';
import '../models/attendance_model.dart';
import 'api_service.dart';
import 'package:geolocator/geolocator.dart';

class AttendanceService {
  final ApiService _api = ApiService();

  Future<Position?> _getCurrentLocation() async {
    try {
      if (!await Geolocator.isLocationServiceEnabled()) return null;
      
      var permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
      }
      if (permission == LocationPermission.denied || permission == LocationPermission.deniedForever) {
        return null;
      }
      
      return await Geolocator.getCurrentPosition();
    } catch (e) {
      return null;
    }
  }

  Future<AttendanceModel> markAttendance(String type, {String? notes}) async {
    final position = await _getCurrentLocation();
    String? location = position != null ? '${position.latitude},${position.longitude}' : null;

    final response = await _api.post(AppConfig.markAttendanceEndpoint, {
      'type': type,
      if (location != null) 'location': location,
      if (notes != null) 'notes': notes,
    });

    return AttendanceModel.fromJson(response['attendance'] as Map<String, dynamic>);
  }

  Future<AttendanceModel?> getTodayAttendance() async {
    try {
      final response = await _api.get(AppConfig.myAttendanceEndpoint);
      final data = response['attendance'];
      return data != null ? AttendanceModel.fromJson(data as Map<String, dynamic>) : null;
    } catch (e) {
      return null;
    }
  }
}
```

## Next Steps

After creating all the above files, you need to create the UI screens:

1. `lib/providers/auth_provider.dart` - State management
2. `lib/screens/login_screen.dart` - Login UI
3. `lib/screens/home_screen.dart` - Home dashboard
4. `lib/screens/profile_screen.dart` - User profile
5. `lib/screens/attendance_screen.dart` - Attendance check-in/out

These will be provided in the next step.

## Running the App

```bash
flutter run
```

## Important Notes

- Update `baseUrl` in `app_config.dart` before deployment
- The app uses UTC time internally and converts to IST (+5:30) for display
- Location permissions are required for attendance marking
- Tokens are stored securely using flutter_secure_storage
