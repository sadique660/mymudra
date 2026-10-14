import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../../providers/auth_provider.dart';
import '../../services/lead_service.dart';
import '../../services/lead_actions_service.dart';
import '../../models/location_model.dart';
import '../../models/lead_model.dart';

class CreateLeadScreen extends StatefulWidget {
  const CreateLeadScreen({Key? key}) : super(key: key);

  @override
  State<CreateLeadScreen> createState() => _CreateLeadScreenState();
}

class _CreateLeadScreenState extends State<CreateLeadScreen> {
  final _formKey = GlobalKey<FormState>();
  final _firstNameController = TextEditingController();
  final _lastNameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _emailController = TextEditingController();
  final _addressController = TextEditingController();
  final _cityController = TextEditingController();
  final _stateController = TextEditingController();
  final _pincodeController = TextEditingController();
  final _noteController = TextEditingController();

  bool _isSubmitting = false;
  bool _isConverted = false;
  bool _assignToSelf = false;

  // Location and Supervisor management
  List<WorkLocation> _locations = [];
  List<LocationUser> _supervisors = [];
  String? _selectedLocationId;
  String? _selectedSupervisorId;
  bool _isLoadingLocations = true;
  bool _isLoadingSupervisors = false;
  String? _locationError;
  String? _supervisorError;

  // Loan types for converted-at-creation flow
  List<LoanType> _loanTypes = [];
  bool _isLoadingLoanTypes = false;
  String? _loanTypesError;
  String? _selectedLoanTypeId;

  @override
  void initState() {
    super.initState();
    _loadLocations();
  }

  Future<void> _loadLoanTypes() async {
    if (_isLoadingLoanTypes || _loanTypes.isNotEmpty) return;

    setState(() {
      _isLoadingLoanTypes = true;
      _loanTypesError = null;
    });

    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    if (authProvider.accessToken == null) {
      setState(() {
        _loanTypesError = 'Authentication token not available';
        _isLoadingLoanTypes = false;
      });
      return;
    }

    try {
      final types = await LoanTypesService.getLoanTypes(
        authProvider.accessToken!,
      );
      if (!mounted) return;
      setState(() {
        _loanTypes = types;
        if (_loanTypes.isEmpty) {
          _loanTypesError = 'No loan types found';
        }
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _loanTypesError = e.toString().replaceAll('Exception: ', '');
      });
    } finally {
      if (mounted) {
        setState(() {
          _isLoadingLoanTypes = false;
        });
      }
    }
  }

  @override
  void dispose() {
    _firstNameController.dispose();
    _lastNameController.dispose();
    _phoneController.dispose();
    _emailController.dispose();
    _addressController.dispose();
    _cityController.dispose();
    _stateController.dispose();
    _pincodeController.dispose();
    _noteController.dispose();
    super.dispose();
  }

  void _loadLocations() {
    setState(() => _isLoadingLocations = true);
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    if (authProvider.accessToken != null) {
      LeadActionsService.getWorkLocations(authProvider.accessToken!)
          .then((result) {
            if (mounted) {
              setState(() {
                _locations = result;
                _isLoadingLocations = false;
                if (_locations.isEmpty) {
                  _locationError = 'No active work locations found';
                }
              });
            }
          })
          .catchError((e) {
            if (mounted) {
              setState(() {
                _locationError = e.toString().replaceAll('Exception: ', '');
                _isLoadingLocations = false;
              });
            }
          });
    } else {
      setState(() {
        _locationError = 'Authentication token not available';
        _isLoadingLocations = false;
      });
    }
  }

  void _loadSupervisors(String locationId) {
    setState(() {
      _isLoadingSupervisors = true;
      _supervisorError = null;
    });
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    if (authProvider.accessToken != null) {
      LeadActionsService.getUsersByLocation(
            token: authProvider.accessToken!,
            workLocationId: locationId,
            role: 'SUPERVISOR',
          )
          .then((result) {
            if (mounted) {
              setState(() {
                _supervisors = result;
                _isLoadingSupervisors = false;
                if (_supervisors.isEmpty) {
                  _supervisorError = 'No supervisors found for this location';
                }
              });
            }
          })
          .catchError((e) {
            if (mounted) {
              setState(() {
                _supervisorError = e.toString().replaceAll('Exception: ', '');
                _isLoadingSupervisors = false;
              });
            }
          });
    } else {
      setState(() {
        _supervisorError = 'Authentication token not available';
        _isLoadingSupervisors = false;
      });
    }
  }

  Future<void> _submitLead() async {
    if (!_formKey.currentState!.validate()) return;

    // When marking as converted, require a loan type selection so we can
    // store it as the remark in the conversion event.
    if (_isConverted) {
      if (_selectedLoanTypeId == null || _selectedLoanTypeId!.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Please select a loan type'),
            backgroundColor: Colors.red,
          ),
        );
        return;
      }
    }

    // Validate company location & supervisor only when we are explicitly
    // assigning to a supervisor (not assigning to self and not marking converted).
    if (!_isConverted && !_assignToSelf) {
      if (_selectedLocationId == null || _selectedLocationId!.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Please select a company location'),
            backgroundColor: Colors.red,
          ),
        );
        return;
      }

      if (_selectedSupervisorId == null || _selectedSupervisorId!.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Please select a supervisor'),
            backgroundColor: Colors.red,
          ),
        );
        return;
      }
    }

    setState(() => _isSubmitting = true);

    try {
      final authProvider = context.read<AuthProvider>();
      final user = authProvider.user;

      final request = CreateLeadRequest(
        firstName: _firstNameController.text.trim(),
        lastName: _lastNameController.text.trim(),
        phone: _phoneController.text.trim(),
        email: _emailController.text.trim().isEmpty
            ? null
            : _emailController.text.trim(),
        address: _addressController.text.trim(),
        city: _cityController.text.trim(),
        state: _stateController.text.trim(),
        pincode: _pincodeController.text.trim(),
        sourceId: user?.id ?? '',
        sourceName: user?.name ?? 'Unknown',
        sourceType: user?.role ?? 'FIELD_AGENT',
        // Always create as NEW; if _isConverted is true we will
        // call the mark-converted action after creation.
        // When _assignToSelf is true we omit currentOwnerId so that
        // backend assigns the lead to the creating user.
        currentOwnerId: (_isConverted || _assignToSelf)
            ? null
            : _selectedSupervisorId,
        note: _noteController.text.trim().isEmpty
            ? null
            : _noteController.text.trim(),
        status: 'NEW',
      );

      final lead = await authProvider.handleApiCall(
        () => LeadService.createLead(authProvider.accessToken!, request),
      );

      // If user chose to mark as converted at creation time, call the
      // same mark-converted action used in the lead actions so that
      // LeadEvent.oldStatus/newStatus and remark are updated correctly.
      if (_isConverted) {
        final selectedLoanType = _loanTypes.firstWhere(
          (lt) => lt.id == _selectedLoanTypeId,
          orElse: () => LoanType(
            id: _selectedLoanTypeId!,
            name: _selectedLoanTypeId!,
            description: null,
            isActive: true,
          ),
        );

        await authProvider.handleApiCall(
          () => LeadActionsService.markAsConverted(
            token: authProvider.accessToken!,
            leadId: lead.id,
            remark: selectedLoanType.name,
            loanTypeId: selectedLoanType.id,
          ),
        );
      }

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Lead created successfully'),
            backgroundColor: Colors.green,
          ),
        );
        context.go('/home');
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
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return PopScope(
      canPop: false,
      onPopInvoked: (didPop) {
        if (!didPop) {
          context.go('/home');
        }
      },
      child: Scaffold(
        backgroundColor: theme.colorScheme.surface,
        body: SafeArea(
          child: Form(
          key: _formKey,
          child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 20),
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: () => context.go('/home'),
                    icon: const Icon(Icons.arrow_back),
                    tooltip: 'Back',
                  ),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Create Lead',
                          style: theme.textTheme.headlineSmall?.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'Add lead details and optionally assign',
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              _sectionCard(
                theme,
                title: 'Lead Details',
                subtitle: 'Basic customer information',
                child: Column(
                  children: [
                    _buildTextField(
                      theme: theme,
                      controller: _firstNameController,
                      label: 'First Name *',
                      icon: Icons.person,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'First name is required'
                          : null,
                    ),
                    const SizedBox(height: 12),
                    _buildTextField(
                      theme: theme,
                      controller: _lastNameController,
                      label: 'Last Name *',
                      icon: Icons.person_outline,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'Last name is required'
                          : null,
                    ),
                    const SizedBox(height: 12),
                    _buildTextField(
                      theme: theme,
                      controller: _phoneController,
                      label: 'Phone *',
                      icon: Icons.phone,
                      keyboardType: TextInputType.phone,
                      validator: (value) {
                        final v = value?.trim() ?? '';
                        if (v.isEmpty) return 'Phone is required';
                        if (v.length != 10) return 'Phone must be exactly 10 digits';
                        if (!RegExp(r'^[0-9]+$').hasMatch(v)) return 'Phone must contain only digits';
                        return null;
                      },
                    ),
                    const SizedBox(height: 12),
                    _buildTextField(
                      theme: theme,
                      controller: _emailController,
                      label: 'Email',
                      icon: Icons.email_outlined,
                      keyboardType: TextInputType.emailAddress,
                      validator: (value) {
                        final v = value?.trim() ?? '';
                        if (v.isEmpty) return null; // optional
                        final emailRegex = RegExp(r'^[\w.+-]+@[\w-]+\.[\w.]+$');
                        if (!emailRegex.hasMatch(v)) return 'Enter a valid email address';
                        return null;
                      },
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              _sectionCard(
                theme,
                title: 'Address',
                subtitle: 'Where the customer is located',
                child: Column(
                  children: [
                    _buildTextField(
                      theme: theme,
                      controller: _addressController,
                      label: 'Address *',
                      icon: Icons.home_outlined,
                      maxLines: 2,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'Address is required'
                          : null,
                    ),
                    const SizedBox(height: 12),
                    _buildTextField(
                      theme: theme,
                      controller: _cityController,
                      label: 'City *',
                      icon: Icons.location_city,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'City is required'
                          : null,
                    ),
                    const SizedBox(height: 12),
                    _buildTextField(
                      theme: theme,
                      controller: _stateController,
                      label: 'State *',
                      icon: Icons.map_outlined,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'State is required'
                          : null,
                    ),
                    const SizedBox(height: 12),
                    _buildTextField(
                      theme: theme,
                      controller: _pincodeController,
                      label: 'Pincode *',
                      icon: Icons.pin_drop_outlined,
                      keyboardType: TextInputType.number,
                      validator: (value) {
                        final v = value?.trim() ?? '';
                        if (v.isEmpty) return 'Pincode is required';
                        if (v.length != 6) return 'Pincode must be exactly 6 digits';
                        if (!RegExp(r'^[0-9]+$').hasMatch(v)) return 'Pincode must contain only digits';
                        return null;
                      },
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 12),
              _sectionCard(
                theme,
                title: 'Options',
                subtitle: 'Choose how to handle this lead',
                child: Column(
                  children: [
                    _switchTile(
                      theme,
                      title: 'Assign to Self',
                      subtitle: 'Skip supervisor assignment',
                      value: _assignToSelf,
                      onChanged: (value) {
                        setState(() {
                          _assignToSelf = value;
                          if (_assignToSelf) {
                            _isConverted = false;
                            _selectedLocationId = null;
                            _selectedSupervisorId = null;
                            _supervisors = [];
                            _supervisorError = null;
                          }
                        });
                      },
                    ),
                    const SizedBox(height: 8),
                    _switchTile(
                      theme,
                      title: 'Mark as Converted',
                      subtitle:
                          'Skip assignment and mark converted after creation',
                      value: _isConverted,
                      onChanged: (value) {
                        setState(() {
                          _isConverted = value;
                          if (_isConverted) {
                            _assignToSelf = false;
                            _selectedLocationId = null;
                            _selectedSupervisorId = null;
                            _supervisors = [];
                            _supervisorError = null;
                            _selectedLoanTypeId = null;
                          }
                        });

                        if (value == true) {
                          _loadLoanTypes();
                        }
                      },
                    ),
                    if (_isConverted) ...[
                      const SizedBox(height: 12),
                      Align(
                        alignment: Alignment.centerLeft,
                        child: Text(
                          'Loan Type *',
                          style: theme.textTheme.labelLarge?.copyWith(
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                      ),
                      const SizedBox(height: 8),
                      if (_isLoadingLoanTypes)
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 8.0),
                          child: SizedBox(
                            height: 20,
                            width: 20,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          ),
                        )
                      else if (_loanTypesError != null)
                        Padding(
                          padding: const EdgeInsets.only(bottom: 8.0),
                          child: Text(
                            _loanTypesError!,
                            style: const TextStyle(
                              color: Colors.red,
                              fontSize: 12,
                            ),
                          ),
                        )
                      else
                        DropdownButtonFormField<String>(
                          initialValue: _selectedLoanTypeId,
                          decoration: _dropdownDecoration(
                            theme,
                            label: 'Loan Type',
                            icon: Icons.account_balance_outlined,
                          ),
                          hint: const Text('Select loan type'),
                          items: _loanTypes.map((lt) {
                            return DropdownMenuItem<String>(
                              value: lt.id,
                              child: Text(lt.name),
                            );
                          }).toList(),
                          onChanged: (value) {
                            setState(() {
                              _selectedLoanTypeId = value;
                            });
                          },
                          validator: (value) {
                            if (!_isConverted) return null;
                            if (value == null || value.isEmpty) {
                              return 'Please select a loan type';
                            }
                            return null;
                          },
                        ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 12),
              _sectionCard(
                theme,
                title: 'Assignment',
                subtitle: _isConverted
                    ? 'Assignment skipped for converted lead'
                    : _assignToSelf
                    ? 'Assignment skipped for self-assigned lead'
                    : 'Assign to a supervisor for processing',
                child: Column(
                  children: [
                    if (_isLoadingLocations)
                      const Padding(
                        padding: EdgeInsets.all(8.0),
                        child: Center(child: CircularProgressIndicator()),
                      )
                    else if (_locationError != null)
                      Padding(
                        padding: const EdgeInsets.all(8.0),
                        child: Text(
                          _locationError!,
                          style: const TextStyle(color: Colors.red),
                          textAlign: TextAlign.center,
                        ),
                      )
                    else
                      DropdownButtonFormField<String>(
                        initialValue: _selectedLocationId,
                        decoration: _dropdownDecoration(
                          theme,
                          label: 'Company Location *',
                          icon: Icons.business_outlined,
                        ),
                        items: _locations.map((location) {
                          return DropdownMenuItem<String>(
                            value: location.id,
                            child: Text(location.name),
                          );
                        }).toList(),
                        onChanged: _isConverted || _assignToSelf
                            ? null
                            : (value) {
                                setState(() {
                                  _selectedLocationId = value;
                                  _selectedSupervisorId = null;
                                  _supervisors = [];
                                  _supervisorError = null;
                                  if (value != null) {
                                    _loadSupervisors(value);
                                  }
                                });
                              },
                        validator: (value) {
                          if (_isConverted || _assignToSelf) return null;
                          return value == null
                              ? 'Please select a location'
                              : null;
                        },
                      ),
                    const SizedBox(height: 12),
                    if (_isLoadingSupervisors)
                      const Padding(
                        padding: EdgeInsets.all(8.0),
                        child: Center(child: CircularProgressIndicator()),
                      )
                    else if (_supervisorError != null)
                      Padding(
                        padding: const EdgeInsets.all(8.0),
                        child: Text(
                          _supervisorError!,
                          style: const TextStyle(color: Colors.red),
                          textAlign: TextAlign.center,
                        ),
                      )
                    else if (_supervisors.isEmpty)
                      Padding(
                        padding: const EdgeInsets.all(8.0),
                        child: Text(
                          _isConverted
                              ? 'Assignment skipped for converted lead'
                              : _assignToSelf
                              ? 'Assignment skipped for self-assigned lead'
                              : 'Please select a location first',
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                          ),
                          textAlign: TextAlign.center,
                        ),
                      )
                    else
                      DropdownButtonFormField<String>(
                        initialValue: _selectedSupervisorId,
                        decoration: _dropdownDecoration(
                          theme,
                          label: 'Assign to Supervisor *',
                          icon: Icons.supervisor_account_outlined,
                        ),
                        items: _supervisors.map((user) {
                          return DropdownMenuItem<String>(
                            value: user.id,
                            child: Text('${user.name} (${user.role})'),
                          );
                        }).toList(),
                        onChanged: _isConverted
                            ? null
                            : (value) {
                                setState(() {
                                  _selectedSupervisorId = value;
                                });
                              },
                        validator: (value) {
                          if (_isConverted || _assignToSelf) return null;
                          return value == null
                              ? 'Please select a supervisor'
                              : null;
                        },
                      ),
                    if (!_isConverted && !_assignToSelf) ...[
                      const SizedBox(height: 12),
                      _buildTextField(
                        theme: theme,
                        controller: _noteController,
                        label: 'Note for Supervisor',
                        icon: Icons.note_outlined,
                        maxLines: 3,
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 16),
              SizedBox(
                height: 52,
                child: ElevatedButton(
                  onPressed: _isSubmitting ? null : _submitLead,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF2563EB),
                    foregroundColor: Colors.white,
                    disabledBackgroundColor: const Color(0xFF2563EB).withOpacity(0.5),
                    disabledForegroundColor: Colors.white70,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14),
                    ),
                  ),
                  child: _isSubmitting
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                          ),
                        )
                      : const Text(
                          'Create Lead',
                          style: TextStyle(fontWeight: FontWeight.w600),
                        ),
                ),
              ),
              const SizedBox(height: 12),
            ],
          ),
        ),
      ),
      ),
    );
  }

  Widget _sectionCard(
    ThemeData theme, {
    required String title,
    String? subtitle,
    required Widget child,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: theme.colorScheme.outlineVariant),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.04),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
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
              style: theme.textTheme.bodyMedium?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ),
          ],
          const SizedBox(height: 12),
          child,
        ],
      ),
    );
  }

  Widget _switchTile(
    ThemeData theme, {
    required String title,
    required String subtitle,
    required bool value,
    required ValueChanged<bool> onChanged,
  }) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: theme.colorScheme.outlineVariant),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: theme.textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
          Switch(value: value, onChanged: (v) => onChanged(v)),
        ],
      ),
    );
  }

  InputDecoration _dropdownDecoration(
    ThemeData theme, {
    required String label,
    required IconData icon,
  }) {
    return InputDecoration(
      labelText: label,
      prefixIcon: Icon(icon),
      filled: true,
      fillColor: theme.colorScheme.surfaceContainerHighest,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: theme.colorScheme.outlineVariant),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: theme.colorScheme.outlineVariant),
      ),
    );
  }

  Widget _buildTextField({
    required ThemeData theme,
    required TextEditingController controller,
    required String label,
    required IconData icon,
    TextInputType? keyboardType,
    int maxLines = 1,
    String? Function(String?)? validator,
  }) {
    return TextFormField(
      controller: controller,
      decoration: InputDecoration(
        labelText: label,
        prefixIcon: Icon(icon),
        filled: true,
        fillColor: theme.colorScheme.surfaceContainerHighest,
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: theme.colorScheme.outlineVariant),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: theme.colorScheme.outlineVariant),
        ),
      ),
      keyboardType: keyboardType,
      maxLines: maxLines,
      validator: validator,
    );
  }
}
