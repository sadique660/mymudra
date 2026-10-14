import 'package:flutter/material.dart';
import '../models/lead_model.dart';
import '../services/lead_service.dart';

class LeadProvider extends ChangeNotifier {
  List<Lead> _myLeads = [];
  LeadStats? _stats;
  bool _isLoading = false;
  String? _error;

  List<Lead> get myLeads => _myLeads;
  LeadStats? get stats => _stats;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> fetchMyLeads(String accessToken) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      _myLeads = await LeadService.getMyLeads(accessToken);
      _isLoading = false;
      notifyListeners();
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      rethrow;
    }
  }

  Future<void> fetchMyStats(String accessToken) async {
    try {
      _stats = await LeadService.getLeadStats(accessToken);
      notifyListeners();
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      rethrow;
    }
  }

  Future<Lead> createLead(String accessToken, CreateLeadRequest request) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final lead = await LeadService.createLead(accessToken, request);
      _myLeads.insert(0, lead);
      _isLoading = false;
      notifyListeners();
      // Refresh stats
      await fetchMyStats(accessToken);
      return lead;
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      rethrow;
    }
  }

  Future<Lead> fetchLeadById(String accessToken, String leadId) async {
    try {
      return await LeadService.getLeadById(accessToken, leadId);
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      rethrow;
    }
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }
}
