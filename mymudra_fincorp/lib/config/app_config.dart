class AppConfig {
  // TODO: Change this to your actual backend URL
  // For physical device:
  // static const String baseUrl = 'http://192.168.1.3:8000';
  // For production:
  static const String baseUrl = 'https://api.mymudrajharkhand.org';
  // For emulator device:
  // static const String baseUrl = 'http://10.0.2.2:8000';

  static const String mobileAuthEndpoint = '/api/mobile/auth';
  static const String mobileUsersEndpoint = '/api/mobile/users';
  static const String mobileAttendanceEndpoint = '/api/mobile/attendance';
  static const String mobileLeadsEndpoint = '/api/mobile/leads';
}
