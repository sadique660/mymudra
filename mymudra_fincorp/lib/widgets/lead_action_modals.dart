import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/lead_actions_service.dart';
import '../models/location_model.dart';

// Follow-up Modal
Future<Map<String, dynamic>?> showFollowUpModal(BuildContext context) async {
  final formKey = GlobalKey<FormState>();
  final reasonController = TextEditingController();
  DateTime? selectedDate;

  return showDialog<Map<String, dynamic>>(
    context: context,
    builder: (context) => AlertDialog(
      title: const Text('Add to Follow-up'),
      content: SizedBox(
        width: MediaQuery.of(context).size.width * 0.9,
        child: Form(
          key: formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextFormField(
                  controller: reasonController,
                  decoration: const InputDecoration(
                    labelText: 'Reason for Follow-up *',
                    hintText: 'Enter follow-up reason',
                    border: OutlineInputBorder(),
                  ),
                  maxLines: 3,
                  validator: (value) => value?.trim().isEmpty ?? true
                      ? 'Reason is required'
                      : null,
                ),
                const SizedBox(height: 16),
                StatefulBuilder(
                  builder: (context, setState) => InkWell(
                    onTap: () async {
                      final date = await showDatePicker(
                        context: context,
                        initialDate: DateTime.now().add(
                          const Duration(days: 1),
                        ),
                        firstDate: DateTime.now(),
                        lastDate: DateTime.now().add(const Duration(days: 365)),
                      );
                      if (date != null) {
                        final time = await showTimePicker(
                          context: context,
                          initialTime: const TimeOfDay(hour: 10, minute: 0),
                        );
                        if (time != null) {
                          setState(() {
                            selectedDate = DateTime.utc(
                              date.year,
                              date.month,
                              date.day,
                              time.hour,
                              time.minute,
                            );
                          });
                        }
                      }
                    },
                    child: Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        border: Border.all(color: Colors.grey),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.calendar_today),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Text(
                              selectedDate == null
                                  ? 'Select Follow-up Date & Time *'
                                  : DateFormat(
                                      'MMM dd, yyyy hh:mm a',
                                    ).format(selectedDate!),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            if (formKey.currentState!.validate() && selectedDate != null) {
              Navigator.pop(context, {
                'reason': reasonController.text.trim(),
                'followUpDate': selectedDate,
              });
            } else if (selectedDate == null) {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Please select follow-up date')),
              );
            }
          },
          style: ElevatedButton.styleFrom(
            backgroundColor: Colors.orange,
            foregroundColor: Colors.white,
          ),
          child: const Text('Submit'),
        ),
      ],
    ),
  );
}

// Mark as Converted Modal
Future<Map<String, dynamic>?> showConvertedModal(
  BuildContext context,
  String token,
) async {
  final formKey = GlobalKey<FormState>();
  final remarkController = TextEditingController();

  List<LoanType> loanTypes = [];
  String? loanTypeSelection;

  return showDialog<Map<String, dynamic>>(
    context: context,
    builder: (context) => StatefulBuilder(
      builder: (context, setState) {
        if (loanTypes.isEmpty) {
          LoanTypesService.getLoanTypes(token)
              .then((result) {
                setState(() => loanTypes = result);
              })
              .catchError((e) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Failed to load loan types: $e')),
                );
              });
        }

        return AlertDialog(
          title: const Text('Mark as Converted'),
          content: SizedBox(
            width: MediaQuery.of(context).size.width * 0.9,
            child: Form(
              key: formKey,
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    DropdownButtonFormField<String>(
                      initialValue: loanTypeSelection,
                      decoration: const InputDecoration(
                        labelText: 'Loan Type *',
                        border: OutlineInputBorder(),
                      ),
                      items: [
                        const DropdownMenuItem(
                          value: 'not_sure',
                          child: Text('Not Sure'),
                        ),
                        ...loanTypes.map((loanType) {
                          return DropdownMenuItem(
                            value: loanType.id,
                            child: Text(loanType.name),
                          );
                        }),
                      ],
                      onChanged: (value) =>
                          setState(() => loanTypeSelection = value),
                      validator: (value) =>
                          value == null ? 'Loan type is required' : null,
                    ),
                    const SizedBox(height: 16),
                    TextFormField(
                      controller: remarkController,
                      decoration: const InputDecoration(
                        labelText: 'Conversion Remark *',
                        hintText: 'Enter conversion details',
                        border: OutlineInputBorder(),
                      ),
                      maxLines: 4,
                      validator: (value) => value?.trim().isEmpty ?? true
                          ? 'Remark is required'
                          : null,
                    ),
                  ],
                ),
              ),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                if (formKey.currentState!.validate()) {
                  Navigator.pop(context, {
                    'remark': remarkController.text.trim(),
                    'loanTypeId': loanTypeSelection == 'not_sure'
                        ? null
                        : loanTypeSelection,
                  });
                }
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.green,
                foregroundColor: Colors.white,
              ),
              child: const Text('Submit'),
            ),
          ],
        );
      },
    ),
  );
}

// Mark as Postponed Modal
Future<Map<String, dynamic>?> showLostModal(BuildContext context) async {
  final formKey = GlobalKey<FormState>();
  final reasonController = TextEditingController();
  DateTime? availableDate;

  return showDialog<Map<String, dynamic>>(
    context: context,
    builder: (context) => AlertDialog(
      title: const Text('Mark as Postponed'),
      content: SizedBox(
        width: MediaQuery.of(context).size.width * 0.9,
        child: Form(
          key: formKey,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextFormField(
                  controller: reasonController,
                  decoration: const InputDecoration(
                    labelText: 'Reason for Postponing *',
                    hintText: 'e.g., Client busy, Need more time',
                    border: OutlineInputBorder(),
                  ),
                  maxLines: 3,
                  validator: (value) => value?.trim().isEmpty ?? true
                      ? 'Reason is required'
                      : null,
                ),
                const SizedBox(height: 16),
                StatefulBuilder(
                  builder: (context, setState) => InkWell(
                    onTap: () async {
                      final date = await showDatePicker(
                        context: context,
                        initialDate: DateTime.now().add(
                          const Duration(days: 30),
                        ),
                        firstDate: DateTime.now(),
                        lastDate: DateTime.now().add(const Duration(days: 365)),
                      );
                      if (date != null) {
                        setState(() {
                          availableDate = DateTime.utc(
                            date.year,
                            date.month,
                            date.day,
                          );
                        });
                      }
                    },
                    child: Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        border: Border.all(color: Colors.grey),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Row(
                        children: [
                          const Icon(Icons.calendar_today),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Text(
                              availableDate == null
                                  ? 'Next Available Date *'
                                  : 'Available: ${DateFormat('MMM dd, yyyy').format(availableDate!)}',
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            if (formKey.currentState!.validate() && availableDate != null) {
              Navigator.pop(context, {
                'reason': reasonController.text.trim(),
                'availableDate': availableDate,
              });
            } else if (availableDate == null) {
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Please select available date')),
              );
            }
          },
          style: ElevatedButton.styleFrom(
            backgroundColor: Colors.orange.shade700,
            foregroundColor: Colors.white,
          ),
          child: const Text('Submit'),
        ),
      ],
    ),
  );
}

// Reassignment Modal
Future<Map<String, dynamic>?> showReassignModal(
  BuildContext context,
  String token,
  String title,
  String userRole,
) async {
  final formKey = GlobalKey<FormState>();
  final reasonController = TextEditingController();

  List<WorkLocation> locations = [];
  List<LocationUser> users = [];
  WorkLocation? selectedLocation;
  LocationUser? selectedUser;
  DateTime? selectedDate;
  bool isLoadingLocations = true;
  String? locationError;
  final bool isFieldVisit = userRole == 'FIELD_VISIT';

  return showDialog<Map<String, dynamic>>(
    context: context,
    builder: (context) => StatefulBuilder(
      builder: (context, setState) {
        if (isLoadingLocations && locations.isEmpty && locationError == null) {
          LeadActionsService.getWorkLocations(token)
              .then((result) {
                setState(() {
                  locations = result;
                  isLoadingLocations = false;
                  if (locations.isEmpty) {
                    locationError = 'No active work locations found';
                  }
                });
              })
              .catchError((e) {
                setState(() {
                  locationError = e.toString().replaceAll('Exception: ', '');
                  isLoadingLocations = false;
                });
              });
        }

        return AlertDialog(
          title: Text(title),
          content: SizedBox(
            width: MediaQuery.of(context).size.width * 0.9,
            child: Form(
              key: formKey,
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (isLoadingLocations)
                      const Padding(
                        padding: EdgeInsets.all(16.0),
                        child: CircularProgressIndicator(),
                      )
                    else if (locationError != null)
                      Padding(
                        padding: const EdgeInsets.all(16.0),
                        child: Column(
                          children: [
                            const Icon(
                              Icons.error_outline,
                              color: Colors.red,
                              size: 48,
                            ),
                            const SizedBox(height: 8),
                            Text(
                              locationError!,
                              style: const TextStyle(color: Colors.red),
                              textAlign: TextAlign.center,
                            ),
                          ],
                        ),
                      )
                    else ...[
                      DropdownButtonFormField<WorkLocation>(
                        value: selectedLocation,
                        decoration: const InputDecoration(
                          labelText: 'Work Location *',
                          border: OutlineInputBorder(),
                        ),
                        items: locations
                            .map(
                              (loc) => DropdownMenuItem(
                                value: loc,
                                child: Text(loc.name),
                              ),
                            )
                            .toList(),
                        onChanged: (location) async {
                          setState(() {
                            selectedLocation = location;
                            selectedUser = null;
                            users = [];
                          });

                          if (location != null) {
                            try {
                              final result = isFieldVisit
                                  ? await LeadActionsService.getUsersByLocation(
                                      token: token,
                                      workLocationId: location.id,
                                      role:
                                          'FIELD_AGENT', // Using singular role instead of roles array
                                    )
                                  : await LeadActionsService.getUsersByLocation(
                                      token: token,
                                      workLocationId: location.id,
                                      role: userRole,
                                    );
                              setState(() => users = result);
                            } catch (e) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: Text('Failed to load users: $e'),
                                ),
                              );
                            }
                          }
                        },
                        validator: (value) => value == null ? 'Required' : null,
                      ),
                      const SizedBox(height: 16),
                      DropdownButtonFormField<LocationUser>(
                        value: selectedUser,
                        decoration: InputDecoration(
                          labelText: isFieldVisit
                              ? 'Assign to *'
                              : 'Select User *',
                          border: const OutlineInputBorder(),
                        ),
                        items: users
                            .map(
                              (user) => DropdownMenuItem(
                                value: user,
                                child: Text('${user.name} (${user.role})'),
                              ),
                            )
                            .toList(),
                        onChanged: (user) =>
                            setState(() => selectedUser = user),
                        validator: (value) => value == null ? 'Required' : null,
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: reasonController,
                        decoration: const InputDecoration(
                          labelText: 'Reason *',
                          hintText: 'Enter reassignment reason',
                          border: OutlineInputBorder(),
                        ),
                        maxLines: 3,
                        validator: (value) => value?.trim().isEmpty ?? true
                            ? 'Reason is required'
                            : null,
                      ),
                      const SizedBox(height: 16),
                      InkWell(
                        onTap: () async {
                          final date = await showDatePicker(
                            context: context,
                            initialDate: DateTime.now().add(
                              const Duration(days: 1),
                            ),
                            firstDate: DateTime.now(),
                            lastDate: DateTime.now().add(
                              const Duration(days: 365),
                            ),
                          );
                          if (date != null) {
                            final time = await showTimePicker(
                              context: context,
                              initialTime: const TimeOfDay(hour: 10, minute: 0),
                            );
                            if (time != null) {
                              setState(() {
                                selectedDate = DateTime.utc(
                                  date.year,
                                  date.month,
                                  date.day,
                                  time.hour,
                                  time.minute,
                                );
                              });
                            }
                          }
                        },
                        child: Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            border: Border.all(color: Colors.grey),
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Row(
                            children: [
                              const Icon(Icons.calendar_today),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Text(
                                  selectedDate == null
                                      ? '${isFieldVisit ? 'Visit' : 'Assignment'} Date & Time *'
                                      : DateFormat(
                                          'MMM dd, yyyy hh:mm a',
                                        ).format(selectedDate!),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                final isValid = formKey.currentState!.validate();
                final hasDate = selectedDate != null;

                if (isValid && hasDate) {
                  Navigator.pop(context, {
                    'workLocationId': selectedLocation!.id,
                    'userId': selectedUser!.id,
                    'reason': reasonController.text.trim(),
                    'date': selectedDate,
                  });
                } else if (!hasDate) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(
                        'Please select ${isFieldVisit ? 'visit' : 'assignment'} date & time',
                      ),
                      backgroundColor: Colors.red,
                    ),
                  );
                }
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.blue,
                foregroundColor: Colors.white,
              ),
              child: const Text('Submit'),
            ),
          ],
        );
      },
    ),
  );
}
