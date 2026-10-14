import 'package:flutter/material.dart';
import '../models/user_model.dart';
import '../services/auth_service.dart';
import '../services/storage_service.dart';

class AuthProvider extends ChangeNotifier {
  User? _user;
  String? _accessToken;
  bool _isLoading = false;

  User? get user => _user;
  String? get accessToken => _accessToken;
  bool get isAuthenticated => _user != null && _accessToken != null;
  bool get isLoading => _isLoading;

  bool get isTelecaller => _user?.role == 'TELE_CALLER';
  bool get isFieldAgent => _user?.role == 'FIELD_AGENT';
  bool get isSenior => _user?.role == 'SENIOR';
  bool get isSupervisor => _user?.role == 'SUPERVISOR';
  bool get isClient => _user?.role == 'CLIENT';

  bool canAccessLeads() => isTelecaller || isFieldAgent || isSenior || isSupervisor;
  bool canAccessFieldVisit() => isFieldAgent || isSenior;
  bool canCreateLeads() => isFieldAgent || isSenior;
  bool canAccessClientLogin() => isSupervisor;

  Future<void> init() async {
    _isLoading = true;
    notifyListeners();
    _accessToken = await StorageService.getAccessToken();
    _user = await StorageService.getUser();
    _isLoading = false;
    notifyListeners();
  }

  Future<void> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();

    try {
      final response = await AuthService.login(email, password);
      _accessToken = response['accessToken'] as String;
      _user = User.fromJson(response['user'] as Map<String, dynamic>);
      await StorageService.saveAccessToken(_accessToken!);
      await StorageService.saveUser(_user!);
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _isLoading = false;
      notifyListeners();
      rethrow;
    }
  }

  Future<void> logout() async {
    if (_accessToken != null) {
      try {
        await AuthService.logout(_accessToken!);
      } catch (e) {
        // Ignore logout errors
      }
    }
    _user = null;
    _accessToken = null;
    await StorageService.clearAll();
    notifyListeners();
  }

  void updateUser(User user) {
    _user = user;
    StorageService.saveUser(user);
    notifyListeners();
  }

  // Handle API errors and auto-logout on token expiration
  Future<T> handleApiCall<T>(Future<T> Function() apiCall) async {
    try {
      return await apiCall();
    } catch (e) {
      if (e.toString().contains('UNAUTHORIZED') ||
          e.toString().contains('Invalid token') ||
          e.toString().contains('Token expired')) {
        // Auto logout and redirect to login
        await logout();
        throw Exception('Session expired. Please login again.');
      }
      rethrow;
    }
  }
}
