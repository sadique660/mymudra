import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'dart:convert';
import 'package:http/http.dart' as http;
import '../../providers/auth_provider.dart';
import '../../services/client_login_mobile_service.dart';
import '../../config/app_config.dart';

class CreateClientLoginScreen extends StatefulWidget {
  final String leadId;
  final String clientName;

  const CreateClientLoginScreen({
    super.key,
    required this.leadId,
    required this.clientName,
  });

  @override
  State<CreateClientLoginScreen> createState() =>
      _CreateClientLoginScreenState();
}

class _CreateClientLoginScreenState extends State<CreateClientLoginScreen> {
  final _formKey = GlobalKey<FormState>();
  bool _isLoading = false;
  bool _isLoadingDropdowns = false;

  Widget _sectionCard({required Widget child}) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: theme.colorScheme.outlineVariant),
      ),
      child: child,
    );
  }

  Widget _sectionHeader(String title, {String? subtitle}) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: theme.textTheme.titleMedium?.copyWith(
            fontWeight: FontWeight.w800,
          ),
        ),
        if (subtitle != null) ...[
          const SizedBox(height: 4),
          Text(
            subtitle,
            style: theme.textTheme.bodySmall?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
            ),
          ),
        ],
      ],
    );
  }

  // Form field controllers
  final _clientNameController = TextEditingController();
  final _loginAmountController = TextEditingController();
  final _bankLocationController = TextEditingController();
  final _roiController = TextEditingController();
  final _loseNoController = TextEditingController();
  final _tenureController = TextEditingController();
  final _disbAmountController = TextEditingController();
  final _insuranceAmountController = TextEditingController();
  final _insuranceNameController = TextEditingController();
  final _smNameController = TextEditingController();
  final _loginDateController = TextEditingController();
  final _disbursedDateController = TextEditingController();
  final _emiStartDateController = TextEditingController();
  final _emiEndDateController = TextEditingController();
  final _rejectRemarkController = TextEditingController();

  String _status = 'PENDING';
  String? _loanTypeId;
  String? _partnerBankId;
  String? _smId;

  List<dynamic> _loanTypes = [];
  List<dynamic> _partnerBanks = [];
  List<dynamic> _salesManagers = [];

  @override
  void initState() {
    super.initState();
    _clientNameController.text = widget.clientName;
    _loadDropdownData();
  }

  @override
  void dispose() {
    _clientNameController.dispose();
    _loginAmountController.dispose();
    _bankLocationController.dispose();
    _roiController.dispose();
    _loseNoController.dispose();
    _tenureController.dispose();
    _disbAmountController.dispose();
    _insuranceAmountController.dispose();
    _insuranceNameController.dispose();
    _smNameController.dispose();
    _loginDateController.dispose();
    _disbursedDateController.dispose();
    _emiStartDateController.dispose();
    _emiEndDateController.dispose();
    _rejectRemarkController.dispose();
    super.dispose();
  }

  Future<void> _loadDropdownData() async {
    setState(() => _isLoadingDropdowns = true);
    try {
      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        final token = authProvider.accessToken!;
        final loanTypesData = await _fetchActiveLoanTypes(token);
        final banksData = await _fetchActivePartnerBanks(token);
        final smsData = await _fetchActiveSMs(token);
        setState(() {
          _loanTypes = loanTypesData;
          _partnerBanks = banksData;
          _salesManagers = smsData;
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to load dropdown data: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoadingDropdowns = false);
    }
  }

  Future<List<dynamic>> _fetchActiveLoanTypes(String token) async {
    final response = await http.get(
      Uri.parse('${AppConfig.baseUrl}/api/mobile/loan-types?isActive=true'),
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
    );
    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return data['items'] ?? [];
    } else {
      throw Exception('Failed to load loan types: ${response.statusCode}');
    }
  }

  Future<List<dynamic>> _fetchActivePartnerBanks(String token) async {
    final response = await http.get(
      Uri.parse('${AppConfig.baseUrl}/api/mobile/partner-banks?isActive=true'),
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
    );
    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return data['items'] ?? [];
    } else {
      throw Exception('Failed to load partner banks: ${response.statusCode}');
    }
  }

  Future<List<dynamic>> _fetchActiveSMs(String token) async {
    final response = await http.get(
      Uri.parse('${AppConfig.baseUrl}/api/mobile/sms?isActive=true'),
      headers: {
        'Authorization': 'Bearer $token',
        'Content-Type': 'application/json',
      },
    );
    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return data['items'] ?? [];
    } else {
      throw Exception('Failed to load sales managers: ${response.statusCode}');
    }
  }

  Future<void> _submitForm() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);

    try {
      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        final payload = {
          'leadId': widget.leadId,
          'clientName': _clientNameController.text.trim(),
          if (_status.isNotEmpty) 'status': _status,
          if (_loginAmountController.text.isNotEmpty)
            'loginAmount': double.tryParse(_loginAmountController.text.trim()),
          if (_bankLocationController.text.isNotEmpty)
            'bankLocation': _bankLocationController.text.trim(),
          if (_roiController.text.isNotEmpty)
            'roi': double.tryParse(_roiController.text.trim()),
          if (_status == 'REJECTED' && _rejectRemarkController.text.isNotEmpty)
            'rejectRemark': _rejectRemarkController.text.trim(),
          if (_loginDateController.text.isNotEmpty)
            'loginDate': _loginDateController.text.trim(),
          if (_loseNoController.text.isNotEmpty)
            'loseNo': _loseNoController.text.trim(),
          if (_tenureController.text.isNotEmpty)
            'tenure': int.tryParse(_tenureController.text.trim()),
          if (_disbAmountController.text.isNotEmpty)
            'disbAmount': double.tryParse(_disbAmountController.text.trim()),
          if (_insuranceAmountController.text.isNotEmpty)
            'insuranceAmount': double.tryParse(
              _insuranceAmountController.text.trim(),
            ),
          if (_insuranceNameController.text.isNotEmpty)
            'insuranceName': _insuranceNameController.text.trim(),
          if (_smNameController.text.isNotEmpty)
            'smName': _smNameController.text.trim(),
          if (_disbursedDateController.text.isNotEmpty)
            'disbursedDate': _disbursedDateController.text.trim(),
          if (_emiStartDateController.text.isNotEmpty)
            'emiStartDate': _emiStartDateController.text.trim(),
          if (_emiEndDateController.text.isNotEmpty)
            'emiEndDate': _emiEndDateController.text.trim(),
          if (_loanTypeId != null) 'loanTypeId': _loanTypeId,
          if (_partnerBankId != null) 'partnerBankId': _partnerBankId,
          if (_smId != null) 'smId': _smId,
        };

        await ClientLoginMobileService.createClientLogin(
          token: authProvider.accessToken!,
          payload: payload,
        );

        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Client login created successfully'),
              backgroundColor: Colors.green,
            ),
          );
          context.go('/client-login/converted-clients');
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(e.toString().replaceAll('Exception: ', '')),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) async {
        if (!didPop) {
          context.go('/client-login/converted-clients');
        }
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Create Client Login'),
          leading: IconButton(
            icon: const Icon(Icons.arrow_back),
            onPressed: () => context.go('/client-login/converted-clients'),
          ),
        ),
        body: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : SingleChildScrollView(
                padding: const EdgeInsets.all(16.0),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _sectionCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _sectionHeader(
                              'Client details',
                              subtitle: 'Basic details for this login.',
                            ),
                            const SizedBox(height: 12),
                            TextFormField(
                              controller: _clientNameController,
                              decoration: const InputDecoration(
                                labelText: 'Client Name *',
                                border: OutlineInputBorder(),
                              ),
                              validator: (value) {
                                if (value == null || value.trim().isEmpty) {
                                  return 'Client name is required';
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 14),
                            _isLoadingDropdowns
                                ? Text(
                                    'Loading loan types...',
                                    style: theme.textTheme.bodySmall?.copyWith(
                                      color: theme.colorScheme.onSurfaceVariant,
                                    ),
                                  )
                                : DropdownButtonFormField<String>(
                                    initialValue: _loanTypeId,
                                    decoration: const InputDecoration(
                                      labelText: 'Loan Type',
                                      border: OutlineInputBorder(),
                                    ),
                                    items: _loanTypes.map((loanType) {
                                      return DropdownMenuItem<String>(
                                        value: loanType['id'],
                                        child: Text(loanType['name']),
                                      );
                                    }).toList(),
                                    onChanged: (value) {
                                      setState(() {
                                        _loanTypeId = value;
                                      });
                                    },
                                    hint: const Text('Select a loan type'),
                                  ),
                            const SizedBox(height: 14),
                            _isLoadingDropdowns
                                ? Text(
                                    'Loading partner banks...',
                                    style: theme.textTheme.bodySmall?.copyWith(
                                      color: theme.colorScheme.onSurfaceVariant,
                                    ),
                                  )
                                : DropdownButtonFormField<String>(
                                    initialValue: _partnerBankId,
                                    decoration: const InputDecoration(
                                      labelText: 'Partner Bank',
                                      border: OutlineInputBorder(),
                                    ),
                                    items: _partnerBanks.map((bank) {
                                      return DropdownMenuItem<String>(
                                        value: bank['id'],
                                        child: Text(bank['name']),
                                      );
                                    }).toList(),
                                    onChanged: (value) {
                                      setState(() {
                                        _partnerBankId = value;
                                        final selectedBank = _partnerBanks
                                            .firstWhere(
                                              (bank) => bank['id'] == value,
                                              orElse: () => {'name': ''},
                                            );
                                        _bankLocationController.text =
                                            selectedBank['name'];
                                      });
                                    },
                                    hint: const Text('Select a partner bank'),
                                  ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      _sectionCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _sectionHeader(
                              'Loan details',
                              subtitle: 'LOS/loan number, amounts and dates.',
                            ),
                            const SizedBox(height: 12),
                            TextFormField(
                              controller: _loseNoController,
                              decoration: const InputDecoration(
                                labelText: 'LOSE/LOAN No',
                                border: OutlineInputBorder(),
                              ),
                            ),
                            const SizedBox(height: 14),
                            TextFormField(
                              controller: _loginDateController,
                              decoration: const InputDecoration(
                                labelText: 'Login Date',
                                border: OutlineInputBorder(),
                                suffixIcon: Icon(Icons.calendar_today),
                              ),
                              readOnly: true,
                              onTap: () async {
                                DateTime? pickedDate = await showDatePicker(
                                  context: context,
                                  initialDate: DateTime.now(),
                                  firstDate: DateTime(2000),
                                  lastDate: DateTime(2101),
                                );
                                if (pickedDate != null) {
                                  setState(() {
                                    _loginDateController.text = pickedDate
                                        .toIso8601String()
                                        .split('T')[0];
                                  });
                                }
                              },
                              validator: (value) {
                                if (value != null && value.isNotEmpty) {
                                  try {
                                    DateTime.parse(value);
                                    return null;
                                  } catch (e) {
                                    return 'Invalid date format';
                                  }
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 14),
                            TextFormField(
                              controller: _loginAmountController,
                              decoration: const InputDecoration(
                                labelText: 'Login Amount',
                                border: OutlineInputBorder(),
                                prefixText: '₹',
                              ),
                              keyboardType: TextInputType.number,
                              validator: (value) {
                                if (value != null && value.isNotEmpty) {
                                  final numValue = double.tryParse(value);
                                  if (numValue == null || numValue <= 0) {
                                    return 'Invalid amount';
                                  }
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 14),
                            TextFormField(
                              controller: _disbAmountController,
                              decoration: const InputDecoration(
                                labelText: 'Disbursement Amount',
                                border: OutlineInputBorder(),
                                prefixText: '₹',
                              ),
                              keyboardType: TextInputType.number,
                              validator: (value) {
                                if (value != null && value.isNotEmpty) {
                                  final numValue = double.tryParse(value);
                                  if (numValue == null || numValue <= 0) {
                                    return 'Invalid amount';
                                  }
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 14),
                            Row(
                              children: [
                                Expanded(
                                  child: TextFormField(
                                    controller: _roiController,
                                    decoration: const InputDecoration(
                                      labelText: 'ROI (%)',
                                      border: OutlineInputBorder(),
                                    ),
                                    keyboardType: TextInputType.number,
                                    validator: (value) {
                                      if (value != null && value.isNotEmpty) {
                                        final numValue = double.tryParse(value);
                                        if (numValue == null || numValue < 0) {
                                          return 'Invalid ROI value';
                                        }
                                      }
                                      return null;
                                    },
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: TextFormField(
                                    controller: _tenureController,
                                    decoration: const InputDecoration(
                                      labelText: 'Tenure (Months)',
                                      border: OutlineInputBorder(),
                                    ),
                                    keyboardType: TextInputType.number,
                                    validator: (value) {
                                      if (value != null && value.isNotEmpty) {
                                        final numValue = int.tryParse(value);
                                        if (numValue == null || numValue <= 0) {
                                          return 'Invalid tenure value';
                                        }
                                      }
                                      return null;
                                    },
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      _sectionCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _sectionHeader(
                              'Disbursement & insurance',
                              subtitle:
                                  'Optional insurance and disbursement details.',
                            ),
                            const SizedBox(height: 12),
                            TextFormField(
                              controller: _disbursedDateController,
                              decoration: const InputDecoration(
                                labelText: 'Disbursed Date',
                                border: OutlineInputBorder(),
                                suffixIcon: Icon(Icons.calendar_today),
                              ),
                              readOnly: true,
                              onTap: () async {
                                DateTime? pickedDate = await showDatePicker(
                                  context: context,
                                  initialDate: DateTime.now(),
                                  firstDate: DateTime(2000),
                                  lastDate: DateTime(2101),
                                );
                                if (pickedDate != null) {
                                  setState(() {
                                    _disbursedDateController.text = pickedDate
                                        .toIso8601String()
                                        .split('T')[0];
                                  });
                                }
                              },
                              validator: (value) {
                                if (value != null && value.isNotEmpty) {
                                  try {
                                    DateTime.parse(value);
                                    return null;
                                  } catch (e) {
                                    return 'Invalid date format';
                                  }
                                }
                                return null;
                              },
                            ),
                            const SizedBox(height: 14),
                            Row(
                              children: [
                                Expanded(
                                  child: TextFormField(
                                    controller: _insuranceAmountController,
                                    decoration: const InputDecoration(
                                      labelText: 'Insurance Amount',
                                      border: OutlineInputBorder(),
                                      prefixText: '₹',
                                    ),
                                    keyboardType: TextInputType.number,
                                    validator: (value) {
                                      if (value != null && value.isNotEmpty) {
                                        final numValue = double.tryParse(value);
                                        if (numValue == null || numValue < 0) {
                                          return 'Invalid amount';
                                        }
                                      }
                                      return null;
                                    },
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: TextFormField(
                                    controller: _insuranceNameController,
                                    decoration: const InputDecoration(
                                      labelText: 'Insurance Name',
                                      border: OutlineInputBorder(),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 14),
                            _isLoadingDropdowns
                                ? Text(
                                    'Loading sales managers...',
                                    style: theme.textTheme.bodySmall?.copyWith(
                                      color: theme.colorScheme.onSurfaceVariant,
                                    ),
                                  )
                                : DropdownButtonFormField<String>(
                                    initialValue: _smId,
                                    decoration: const InputDecoration(
                                      labelText: 'Sales Manager',
                                      border: OutlineInputBorder(),
                                    ),
                                    items: _salesManagers.map((sm) {
                                      return DropdownMenuItem<String>(
                                        value: sm['id'],
                                        child: Text(sm['name']),
                                      );
                                    }).toList(),
                                    onChanged: (value) {
                                      setState(() {
                                        _smId = value;
                                        final selectedSm = _salesManagers
                                            .firstWhere(
                                              (sm) => sm['id'] == value,
                                              orElse: () => {'name': ''},
                                            );
                                        _smNameController.text =
                                            selectedSm['name'];
                                      });
                                    },
                                    hint: const Text('Select a sales manager'),
                                  ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      _sectionCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _sectionHeader(
                              'EMI details',
                              subtitle: 'Optional EMI dates.',
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                Expanded(
                                  child: TextFormField(
                                    controller: _emiStartDateController,
                                    decoration: const InputDecoration(
                                      labelText: 'EMI Start Date',
                                      border: OutlineInputBorder(),
                                      suffixIcon: Icon(Icons.calendar_today),
                                    ),
                                    readOnly: true,
                                    onTap: () async {
                                      DateTime? pickedDate =
                                          await showDatePicker(
                                            context: context,
                                            initialDate: DateTime.now(),
                                            firstDate: DateTime(2000),
                                            lastDate: DateTime(2101),
                                          );
                                      if (pickedDate != null) {
                                        setState(() {
                                          _emiStartDateController.text =
                                              pickedDate
                                                  .toIso8601String()
                                                  .split('T')[0];
                                        });
                                      }
                                    },
                                    validator: (value) {
                                      if (value != null && value.isNotEmpty) {
                                        try {
                                          DateTime.parse(value);
                                          return null;
                                        } catch (e) {
                                          return 'Invalid date format';
                                        }
                                      }
                                      return null;
                                    },
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: TextFormField(
                                    controller: _emiEndDateController,
                                    decoration: const InputDecoration(
                                      labelText: 'EMI End Date',
                                      border: OutlineInputBorder(),
                                      suffixIcon: Icon(Icons.calendar_today),
                                    ),
                                    readOnly: true,
                                    onTap: () async {
                                      DateTime? pickedDate =
                                          await showDatePicker(
                                            context: context,
                                            initialDate: DateTime.now(),
                                            firstDate: DateTime(2000),
                                            lastDate: DateTime(2101),
                                          );
                                      if (pickedDate != null) {
                                        setState(() {
                                          _emiEndDateController.text =
                                              pickedDate
                                                  .toIso8601String()
                                                  .split('T')[0];
                                        });
                                      }
                                    },
                                    validator: (value) {
                                      if (value != null && value.isNotEmpty) {
                                        try {
                                          DateTime.parse(value);
                                          return null;
                                        } catch (e) {
                                          return 'Invalid date format';
                                        }
                                      }
                                      return null;
                                    },
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      _sectionCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _sectionHeader(
                              'Status',
                              subtitle: 'Set the login status.',
                            ),
                            const SizedBox(height: 12),
                            DropdownButtonFormField<String>(
                              initialValue: _status,
                              decoration: const InputDecoration(
                                labelText: 'Status',
                                border: OutlineInputBorder(),
                              ),
                              items:
                                  [
                                        'PENDING',
                                        'APPROVED',
                                        'REJECTED',
                                        'DISBURSED',
                                      ]
                                      .map(
                                        (status) => DropdownMenuItem(
                                          value: status,
                                          child: Text(status),
                                        ),
                                      )
                                      .toList(),
                              onChanged: (value) {
                                setState(() {
                                  _status = value!;
                                });
                              },
                            ),
                            const SizedBox(height: 14),
                            if (_status == 'REJECTED') ...[
                              TextFormField(
                                controller: _rejectRemarkController,
                                decoration: const InputDecoration(
                                  labelText: 'Reject Remark *',
                                  border: OutlineInputBorder(),
                                  hintText: 'Enter reason for rejection',
                                ),
                                maxLines: 3,
                                validator: (value) {
                                  if (_status == 'REJECTED' &&
                                      (value == null || value.trim().isEmpty)) {
                                    return 'Reject remark is required when status is REJECTED';
                                  }
                                  return null;
                                },
                              ),
                              const SizedBox(height: 14),
                            ],
                            SizedBox(
                              width: double.infinity,
                              height: 52,
                              child: ElevatedButton(
                                onPressed: _isLoading ? null : _submitForm,
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: theme.colorScheme.primary,
                                  foregroundColor: theme.colorScheme.onPrimary,
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                ),
                                child: _isLoading
                                    ? const SizedBox(
                                        width: 24,
                                        height: 24,
                                        child: CircularProgressIndicator(
                                          color: Colors.white,
                                          strokeWidth: 2,
                                        ),
                                      )
                                    : const Text(
                                        'Create Client Login',
                                        style: TextStyle(
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
      ),
    );
  }
}
