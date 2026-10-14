import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import '../../providers/auth_provider.dart';
import '../../services/field_visit_service.dart';
import '../../services/location_service.dart';
import '../../services/loan_type_service.dart';
import '../../models/loan_type_model.dart';

class CreateFieldVisitScreen extends StatefulWidget {
  const CreateFieldVisitScreen({Key? key}) : super(key: key);

  @override
  State<CreateFieldVisitScreen> createState() => _CreateFieldVisitScreenState();
}

class _CreateFieldVisitScreenState extends State<CreateFieldVisitScreen> {
  final _formKey = GlobalKey<FormState>();
  final _clientFirstNameController = TextEditingController();
  final _clientLastNameController = TextEditingController();
  final _clientLocationController = TextEditingController();
  final _statusController = TextEditingController(text: 'PENDING');

  bool _isSubmitting = false;
  bool _isLoadingLocation = false;
  bool _locationMissing = false; // shows inline error if submit attempted without location
  bool _photoMissing = false;    // shows inline error if submit attempted without photo

  // Location data
  double? _latitude;
  double? _longitude;
  String? _locationString;

  // Image
  XFile? _selectedImage;
  final ImagePicker _picker = ImagePicker();

  // Loan type
  String? _selectedLoanTypeId;
  List<LoanType> _loanTypes = [];
  bool _isLoadingLoanTypes = false;

  // Common status options
  final List<String> _statusOptions = [
    'PENDING',
    'IN_PROGRESS',
    'COMPLETED',
    'FOLLOW_UP_REQUIRED',
    'REJECTED',
    'ON_HOLD',
  ];

  @override
  void initState() {
    super.initState();
    _loadLoanTypes();
  }

  Future<void> _loadLoanTypes() async {
    setState(() => _isLoadingLoanTypes = true);
    try {
      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        final loanTypes = await LoanTypeService.getLoanTypes(
          authProvider.accessToken!,
        );
        setState(() {
          _loanTypes = loanTypes;
          _isLoadingLoanTypes = false;
        });
      }
    } catch (e) {
      setState(() => _isLoadingLoanTypes = false);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to load loan types: ${e.toString()}'),
            backgroundColor: Colors.orange,
          ),
        );
      }
    }
  }

  @override
  void dispose() {
    _clientFirstNameController.dispose();
    _clientLastNameController.dispose();
    _clientLocationController.dispose();
    _statusController.dispose();
    super.dispose();
  }

  Future<void> _getCurrentLocation() async {
    setState(() => _isLoadingLocation = true);
    try {
      // Check if location service is enabled
      bool isLocationEnabled = await LocationService.isLocationServiceEnabled();
      if (!isLocationEnabled) {
        // Show modal to enable location services
        bool? result = await showDialog<bool>(
          context: context,
          barrierDismissible: false,
          builder: (BuildContext context) {
            return AlertDialog(
              title: const Text('Enable Location Services'),
              content: const Text(
                'Location services are disabled. Please enable them to capture field visit location.',
              ),
              actions: <Widget>[
                TextButton(
                  child: const Text('Cancel'),
                  onPressed: () {
                    Navigator.of(context).pop(false);
                  },
                ),
                TextButton(
                  style: TextButton.styleFrom(foregroundColor: Colors.blue),
                  child: const Text('Open Settings'),
                  onPressed: () async {
                    await LocationService.openLocationSettings();
                    Navigator.of(context).pop(true);
                  },
                ),
              ],
            );
          },
        );

        if (result != true ||
            !(await LocationService.isLocationServiceEnabled())) {
          setState(() => _isLoadingLocation = false);
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text(
                  'Location services are required to capture field visit location',
                ),
                backgroundColor: Colors.red,
              ),
            );
          }
          return;
        }
      }

      // Get location with address using LocationService
      final locationData = await LocationService.getLocationWithAddress();

      setState(() {
        _latitude = locationData['latitude'];
        _longitude = locationData['longitude'];
        _locationString = locationData['address'];
        _isLoadingLocation = false;
      });

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Location captured successfully'),
            backgroundColor: Colors.green,
            duration: Duration(seconds: 2),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoadingLocation = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to get location: ${e.toString()}'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  Future<void> _pickImage() async {
    try {
      // Only camera source allowed - no gallery
      final XFile? image = await _picker.pickImage(
        source: ImageSource.camera, // ONLY CAMERA
        maxWidth: 1920,
        maxHeight: 1920,
        imageQuality: 85,
        preferredCameraDevice: CameraDevice.rear,
      );

      if (image != null) {
        setState(() => _selectedImage = image);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Photo captured successfully'),
              backgroundColor: Colors.green,
              duration: Duration(seconds: 2),
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Failed to capture photo: ${e.toString()}'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }
  }

  Future<void> _submitFieldVisit() async {
    if (!_formKey.currentState!.validate()) return;

    // Check if location service is enabled before submission
    bool isLocationEnabled = await LocationService.isLocationServiceEnabled();
    if (!isLocationEnabled) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please enable location services before submitting'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    // Validate location
    if (_latitude == null || _longitude == null) {
      setState(() => _locationMissing = true);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please capture your current location'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    } else {
      setState(() => _locationMissing = false);
    }

    // Validate image
    if (_selectedImage == null) {
      setState(() => _photoMissing = true);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please capture a photo'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    } else {
      setState(() => _photoMissing = false);
    }

    setState(() => _isSubmitting = true);

    try {
      final authProvider = context.read<AuthProvider>();

      await authProvider.handleApiCall(
        () => FieldVisitService.createFieldVisit(
          token: authProvider.accessToken!,
          clientFirstName: _clientFirstNameController.text.trim(),
          clientLastName: _clientLastNameController.text.trim(),
          clientLocation: _clientLocationController.text.trim(),
          latitude: _latitude!,
          longitude: _longitude!,
          locationString: _locationString,
          loanTypeId: _selectedLoanTypeId,
          status: _statusController.text.trim(),
          imagePath: _selectedImage!.path,
        ),
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Field visit submitted successfully'),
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
      onPopInvoked: (didPop) async {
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
                          'Submit Field Visit',
                          style: theme.textTheme.headlineSmall?.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'Capture location and photo on-site',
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
                title: 'Client Details',
                subtitle: 'Who did you meet?',
                child: Column(
                  children: [
                    // Client First Name
                    _buildTextField(
                      theme: theme,
                      controller: _clientFirstNameController,
                      label: 'Client First Name *',
                      icon: Icons.person,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'First name is required'
                          : null,
                    ),
                    const SizedBox(height: 16),

                    // Client Last Name
                    _buildTextField(
                      theme: theme,
                      controller: _clientLastNameController,
                      label: 'Client Last Name *',
                      icon: Icons.person_outline,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'Last name is required'
                          : null,
                    ),
                    const SizedBox(height: 16),

                    // Client Location/Address
                    _buildTextField(
                      theme: theme,
                      controller: _clientLocationController,
                      label: 'Client Location/Address *',
                      icon: Icons.location_on,
                      maxLines: 2,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'Location is required'
                          : null,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              _sectionCard(
                theme,
                title: 'Visit Details',
                subtitle: 'Loan type and status',
                child: Column(
                  children: [
                    // Loan Type Dropdown
                    DropdownButtonFormField<String>(
                      decoration: _dropdownDecoration(
                        theme,
                        label: 'Loan Type (Optional)',
                        icon: Icons.account_balance_outlined,
                      ),
                      initialValue: _selectedLoanTypeId,
                      items: _loanTypes.map((loanType) {
                        return DropdownMenuItem<String>(
                          value: loanType.id,
                          child: Text(loanType.name),
                        );
                      }).toList(),
                      onChanged: (value) {
                        setState(() => _selectedLoanTypeId = value);
                      },
                      hint: _isLoadingLoanTypes
                          ? const Text('Loading loan types...')
                          : const Text('Select a loan type'),
                    ),
                    const SizedBox(height: 16),

                    // Status Dropdown
                    DropdownButtonFormField<String>(
                      decoration: _dropdownDecoration(
                        theme,
                        label: 'Status *',
                        icon: Icons.flag_outlined,
                      ),
                      initialValue: _statusController.text,
                      items: _statusOptions.map((status) {
                        return DropdownMenuItem<String>(
                          value: status,
                          child: Text(status.replaceAll('_', ' ')),
                        );
                      }).toList(),
                      onChanged: (value) {
                        if (value != null) {
                          setState(() => _statusController.text = value);
                        }
                      },
                      validator: (value) =>
                          value?.isEmpty ?? true ? 'Status is required' : null,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 24),

              _sectionCard(
                theme,
                title: 'Capture Location',
                subtitle: 'Required before submission',
                child: Column(
                  children: [
                    // Location Capture Button
                    ElevatedButton.icon(
                      onPressed: _isLoadingLocation
                          ? null
                          : _getCurrentLocation,
                      icon: _isLoadingLocation
                          ? const SizedBox(
                              width: 20,
                              height: 20,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                              ),
                            )
                          : const Icon(Icons.my_location),
                      label: Text(
                        _isLoadingLocation
                            ? 'Capturing...'
                            : 'Capture Current Location *',
                      ),
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size.fromHeight(52),
                        backgroundColor: const Color(0xFF2563EB),
                        foregroundColor: Colors.white,
                        disabledBackgroundColor: const Color(0xFF2563EB).withOpacity(0.5),
                        disabledForegroundColor: Colors.white70,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                    ),

                    if (_locationString != null) ...[
                      const SizedBox(height: 8),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: theme.colorScheme.surfaceContainerHighest,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: theme.colorScheme.outlineVariant,
                          ),
                        ),
                        child: Row(
                          children: [
                            Icon(
                              Icons.check_circle,
                              color: theme.colorScheme.primary,
                              size: 20,
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                _locationString!,
                                style: TextStyle(
                                  fontSize: 12,
                                  color: theme.colorScheme.onSurfaceVariant,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                    if (_locationMissing && _latitude == null) ...[
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          const Icon(Icons.error_outline, color: Colors.red, size: 16),
                          const SizedBox(width: 6),
                          Text(
                            'Location is required before submitting',
                            style: theme.textTheme.bodySmall?.copyWith(color: Colors.red),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),

              const SizedBox(height: 16),

              _sectionCard(
                theme,
                title: 'Capture Photo',
                subtitle: 'Camera only (required)',
                child: Column(
                  children: [
                    // Camera Photo Button (ONLY CAMERA - NO GALLERY)
                    ElevatedButton.icon(
                      onPressed: _pickImage,
                      icon: const Icon(Icons.camera_alt),
                      label: Text(
                        _selectedImage == null
                            ? 'Take Photo *'
                            : 'Photo Captured ✓',
                      ),
                      style: ElevatedButton.styleFrom(
                        minimumSize: const Size.fromHeight(52),
                        backgroundColor: const Color(0xFF2563EB),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(14),
                        ),
                      ),
                    ),

                    if (_selectedImage != null) ...[
                      const SizedBox(height: 8),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: theme.colorScheme.surfaceContainerHighest,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: theme.colorScheme.outlineVariant,
                          ),
                        ),
                        child: Row(
                          children: [
                            Icon(
                              Icons.check_circle,
                              color: theme.colorScheme.primary,
                              size: 20,
                            ),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                'Image ready to upload',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: theme.colorScheme.onSurfaceVariant,
                                  fontWeight: FontWeight.w500,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                    if (_photoMissing && _selectedImage == null) ...[
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          const Icon(Icons.error_outline, color: Colors.red, size: 16),
                          const SizedBox(width: 6),
                          Text(
                            'A photo is required before submitting',
                            style: theme.textTheme.bodySmall?.copyWith(color: Colors.red),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),

              const SizedBox(height: 32),

              // Submit Button
              SizedBox(
                height: 52,
                child: ElevatedButton(
                  onPressed: _isSubmitting ? null : _submitFieldVisit,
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
                          'Submit Field Visit',
                          style: TextStyle(fontWeight: FontWeight.w600),
                        ),
                ),
              ),
              const SizedBox(height: 16),
            ],
          ),
        ),
      ),
      ), // Scaffold
    ); // PopScope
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
