import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../providers/auth_provider.dart';
import '../../services/lead_service.dart';
import '../../models/lead_model.dart';
import '../../widgets/lead_actions.dart';

class LeadDetailScreen extends StatefulWidget {
  final String leadId;
  final String source; // 'assigned' or 'followup'

  const LeadDetailScreen({
    super.key,
    required this.leadId,
    this.source = 'assigned',
  });

  @override
  State<LeadDetailScreen> createState() => _LeadDetailScreenState();
}

class _LeadDetailScreenState extends State<LeadDetailScreen> {
  bool _isLoading = false;
  Lead? _lead;

  @override
  void initState() {
    super.initState();
    _loadLead();
  }

  Future<void> _loadLead() async {
    setState(() => _isLoading = true);
    try {
      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        final lead = await authProvider.handleApiCall(
          () =>
              LeadService.getLeadById(authProvider.accessToken!, widget.leadId),
        );
        if (mounted) setState(() => _lead = lead);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(e.toString().replaceAll('Exception: ', '')),
            backgroundColor: Colors.red,
          ),
        );
        _navigateBack();
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _navigateBack() {
    final destination = widget.source == 'followup'
        ? '/leads/followup'
        : '/leads/assigned';
    context.go(destination);
  }

  void _copyToClipboard(String text, String label) {
    Clipboard.setData(ClipboardData(text: text));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('$label copied to clipboard'),
        duration: const Duration(seconds: 1),
      ),
    );
  }

  Future<void> _makePhoneCall(String phoneNumber) async {
    try {
      // Normalize number: keep digits and leading + only
      final sanitized = phoneNumber.replaceAll(RegExp(r'[^0-9+]'), '');
      if (sanitized.isEmpty) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Invalid phone number'),
            backgroundColor: Colors.red,
          ),
        );
        return;
      }

      final Uri dialUri = Uri(scheme: 'tel', path: sanitized);
      await launchUrl(dialUri, mode: LaunchMode.externalApplication);
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error opening dialer: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  void _showEditDialog() {
    if (_lead == null) return;

    final firstNameController = TextEditingController(text: _lead!.firstName);
    final lastNameController = TextEditingController(text: _lead!.lastName);
    final phoneController = TextEditingController(text: _lead!.mobile);

    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Edit Lead'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: firstNameController,
                decoration: const InputDecoration(
                  labelText: 'First Name',
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: lastNameController,
                decoration: const InputDecoration(
                  labelText: 'Last Name',
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                controller: phoneController,
                decoration: const InputDecoration(
                  labelText: 'Mobile Number',
                  border: OutlineInputBorder(),
                ),
                keyboardType: TextInputType.phone,
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          ElevatedButton(
            onPressed: () async {
              final firstName = firstNameController.text.trim();
              final lastName = lastNameController.text.trim();
              final phone = phoneController.text.trim();

              if (firstName.isEmpty || lastName.isEmpty || phone.isEmpty) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                    content: Text('All fields are required'),
                    backgroundColor: Colors.red,
                  ),
                );
                return;
              }

              Navigator.pop(context); // Close dialog
              await _updateLead(firstName, lastName, phone);
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  Future<void> _updateLead(
    String firstName,
    String lastName,
    String phone,
  ) async {
    setState(() => _isLoading = true);
    try {
      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        final updatedLead = await authProvider.handleApiCall(
          () => LeadService.updateLead(
            authProvider.accessToken!,
            widget.leadId,
            firstName: firstName,
            lastName: lastName,
            phone: phone,
          ),
        );
        if (mounted) {
          setState(() => _lead = updatedLead);
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Lead updated successfully'),
              backgroundColor: Colors.green,
            ),
          );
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
      onPopInvoked: (didPop) {
        if (!didPop) {
          _navigateBack();
        }
      },
      child: Scaffold(
        backgroundColor: theme.colorScheme.surface,
        body: SafeArea(
          child: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : _lead == null
            ? Center(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: _buildEmptyState(
                    theme,
                    title: 'Lead not found',
                    subtitle: 'Pull to refresh or go back and try again.',
                    icon: Icons.person_search_outlined,
                  ),
                ),
              )
            : RefreshIndicator(
                onRefresh: _loadLead,
                child: ListView(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 20),
                  children: [
                    Row(
                      children: [
                        IconButton(
                          onPressed: _navigateBack,
                          icon: const Icon(Icons.arrow_back),
                          tooltip: 'Back',
                        ),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            'Lead Details',
                            style: theme.textTheme.headlineSmall?.copyWith(
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                        IconButton(
                          icon: const Icon(Icons.edit_outlined),
                          onPressed: _showEditDialog,
                          tooltip: 'Edit Lead',
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    _buildSummaryCard(theme, _lead!),
                    if (_lead!.lastAssignedByName != null) ...[
                      const SizedBox(height: 10),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        decoration: BoxDecoration(
                          color: Colors.blue.shade50,
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: Colors.blue.shade100),
                        ),
                        child: Row(
                          children: [
                            Icon(Icons.person_outline, size: 14, color: Colors.blue.shade700),
                            const SizedBox(width: 6),
                            Expanded(
                              child: Text.rich(
                                TextSpan(
                                  children: [
                                    TextSpan(
                                      text: 'Assigned by: ',
                                      style: theme.textTheme.labelSmall?.copyWith(
                                        color: Colors.blue.shade400,
                                      ),
                                    ),
                                    TextSpan(
                                      text: _lead!.lastAssignedByName!,
                                      style: theme.textTheme.labelSmall?.copyWith(
                                        fontWeight: FontWeight.w700,
                                        color: Colors.blue.shade700,
                                      ),
                                    ),
                                    if (_lead!.lastAssignedByWorkLocation != null)
                                      TextSpan(
                                        text: ' • ${_lead!.lastAssignedByWorkLocation}',
                                        style: theme.textTheme.labelSmall?.copyWith(
                                          color: Colors.blue.shade400,
                                        ),
                                      ),
                                    if (_lead!.lastAssignedAt != null)
                                      TextSpan(
                                        text: ' • ${DateFormat('dd MMM, hh:mm a').format(_lead!.lastAssignedAt!.toLocal())}',
                                        style: theme.textTheme.labelSmall?.copyWith(
                                          color: Colors.blue.shade400,
                                        ),
                                      ),
                                  ],
                                ),
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                    const SizedBox(height: 14),
                    _buildSection(theme, 'Contact Information', [
                      _buildInfoRow(
                        theme,
                        Icons.phone,
                        'Mobile',
                        _lead!.mobile,
                        onTap: () => _makePhoneCall(_lead!.mobile),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(
                              icon: const Icon(Icons.phone, size: 20),
                              color: Colors.green,
                              onPressed: () => _makePhoneCall(_lead!.mobile),
                              padding: EdgeInsets.zero,
                              constraints: const BoxConstraints(),
                            ),
                            const SizedBox(width: 10),
                            IconButton(
                              icon: const Icon(Icons.copy, size: 18),
                              color: theme.colorScheme.onSurfaceVariant,
                              onPressed: () =>
                                  _copyToClipboard(_lead!.mobile, 'Mobile'),
                              padding: EdgeInsets.zero,
                              constraints: const BoxConstraints(),
                            ),
                          ],
                        ),
                      ),
                      if (_lead!.secondaryMobile != null)
                        _buildInfoRow(
                          theme,
                          Icons.phone_android,
                          'Secondary Mobile',
                          _lead!.secondaryMobile!,
                          onTap: () => _makePhoneCall(_lead!.secondaryMobile!),
                          trailing: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              IconButton(
                                icon: const Icon(Icons.phone, size: 20),
                                color: Colors.green,
                                onPressed: () =>
                                    _makePhoneCall(_lead!.secondaryMobile!),
                                padding: EdgeInsets.zero,
                                constraints: const BoxConstraints(),
                              ),
                              const SizedBox(width: 10),
                              IconButton(
                                icon: const Icon(Icons.copy, size: 18),
                                color: theme.colorScheme.onSurfaceVariant,
                                onPressed: () => _copyToClipboard(
                                  _lead!.secondaryMobile!,
                                  'Secondary Mobile',
                                ),
                                padding: EdgeInsets.zero,
                                constraints: const BoxConstraints(),
                              ),
                            ],
                          ),
                        ),
                      if (_lead!.email != null)
                        _buildInfoRow(
                          theme,
                          Icons.email_outlined,
                          'Email',
                          _lead!.email!,
                          onTap: () => _copyToClipboard(_lead!.email!, 'Email'),
                        ),
                    ]),
                    const SizedBox(height: 12),
                    _buildSection(theme, 'Address Information', [
                      _buildInfoRow(
                        theme,
                        Icons.home_outlined,
                        'Address',
                        _lead!.address,
                        onTap: () =>
                            _copyToClipboard(_lead!.address, 'Address'),
                      ),
                      _buildInfoRow(
                        theme,
                        Icons.location_city,
                        'City',
                        _lead!.city,
                      ),
                      _buildInfoRow(
                        theme,
                        Icons.map_outlined,
                        'State',
                        _lead!.state,
                      ),
                      _buildInfoRow(
                        theme,
                        Icons.pin_drop_outlined,
                        'Pincode',
                        _lead!.pincode,
                      ),
                    ]),
                    const SizedBox(height: 12),
                    _buildSection(theme, 'Additional Information', [
                      _buildInfoRow(
                        theme,
                        Icons.person_outline,
                        'Current Owner',
                        _lead!.currentOwnerName ?? 'Not assigned',
                      ),
                      if (_lead!.currentOwnerRole != null)
                        _buildInfoRow(
                          theme,
                          Icons.badge_outlined,
                          'Owner Role',
                          _lead!.currentOwnerRole!,
                        ),
                      _buildInfoRow(
                        theme,
                        Icons.calendar_today_outlined,
                        'Created At',
                        DateFormat(
                          'MMM dd, yyyy hh:mm a',
                        ).format(_lead!.createdAt),
                      ),
                      _buildInfoRow(
                        theme,
                        Icons.update,
                        'Last Updated',
                        DateFormat(
                          'MMM dd, yyyy hh:mm a',
                        ).format(_lead!.updatedAt),
                      ),
                    ]),
                    if ((_lead!.followUpNote != null &&
                            _lead!.followUpNote!.isNotEmpty) ||
                        _lead!.followUpDate != null) ...[
                      const SizedBox(height: 12),
                      _buildFollowUpCard(theme, _lead!),
                    ],
                    // Assigned by info (tappable for full history)
                    if (_lead!.lastAssignedByName != null) ...[
                      const SizedBox(height: 12),
                      GestureDetector(
                        onTap: () => _showAssignmentHistoryModal(),
                        child: Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: Colors.blue.shade50,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: Colors.blue.shade100),
                          ),
                          child: Row(
                            children: [
                              Icon(Icons.swap_horiz, size: 20, color: Colors.blue.shade700),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Assignment Info',
                                      style: theme.textTheme.titleSmall?.copyWith(
                                        fontWeight: FontWeight.w800,
                                        color: Colors.blue.shade800,
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    Text.rich(
                                      TextSpan(
                                        children: [
                                          TextSpan(
                                            text: 'Assigned by: ',
                                            style: theme.textTheme.bodySmall?.copyWith(
                                              color: Colors.blue.shade400,
                                            ),
                                          ),
                                          TextSpan(
                                            text: _lead!.lastAssignedByName!,
                                            style: theme.textTheme.bodySmall?.copyWith(
                                              fontWeight: FontWeight.w700,
                                              color: Colors.blue.shade700,
                                            ),
                                          ),
                                          if (_lead!.lastAssignedByWorkLocation != null)
                                            TextSpan(
                                              text: ' • ${_lead!.lastAssignedByWorkLocation}',
                                              style: theme.textTheme.bodySmall?.copyWith(
                                                color: Colors.blue.shade400,
                                              ),
                                            ),
                                          if (_lead!.lastAssignedAt != null)
                                            TextSpan(
                                              text: ' • ${DateFormat('dd MMM, hh:mm a').format(_lead!.lastAssignedAt!.toLocal())}',
                                              style: theme.textTheme.bodySmall?.copyWith(
                                                color: Colors.blue.shade400,
                                              ),
                                            ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              Icon(Icons.chevron_right, color: Colors.blue.shade400, size: 20),
                            ],
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: 12),
                    _buildSection(theme, 'Actions', [
                      LeadActions(
                        lead: _lead!,
                        onActionComplete: () {
                          _navigateBack();
                        },
                      ),
                    ]),
                  ],
                ),
              ),
            ), // SafeArea
      ),
    );
  }

  Future<void> _showAssignmentHistoryModal() async {
    final theme = Theme.of(context);
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        return Container(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.of(ctx).size.height * 0.7,
          ),
          decoration: BoxDecoration(
            color: theme.colorScheme.surface,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(20)),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              // Handle bar
              Container(
                margin: const EdgeInsets.only(top: 10),
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: theme.colorScheme.outlineVariant,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    Icon(Icons.history, color: Colors.blue.shade700),
                    const SizedBox(width: 8),
                    Text(
                      'Assignment History',
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const Spacer(),
                    IconButton(
                      icon: const Icon(Icons.close),
                      onPressed: () => Navigator.pop(ctx),
                    ),
                  ],
                ),
              ),
              const Divider(height: 1),
              Flexible(
                child: FutureBuilder<List<Map<String, dynamic>>>(
                  future: () async {
                    final auth = context.read<AuthProvider>();
                    return auth.handleApiCall(
                      () => LeadService.getAssignmentHistory(
                        auth.accessToken!,
                        widget.leadId,
                      ),
                    );
                  }(),
                  builder: (ctx, snapshot) {
                    if (snapshot.connectionState == ConnectionState.waiting) {
                      return const Padding(
                        padding: EdgeInsets.all(40),
                        child: Center(child: CircularProgressIndicator()),
                      );
                    }
                    if (snapshot.hasError) {
                      return Padding(
                        padding: const EdgeInsets.all(20),
                        child: Text(
                          'Error loading history: ${snapshot.error}',
                          style: TextStyle(color: Colors.red.shade700),
                        ),
                      );
                    }
                    final assignments = snapshot.data ?? [];
                    if (assignments.isEmpty) {
                      return const Padding(
                        padding: EdgeInsets.all(40),
                        child: Text('No assignment history found.'),
                      );
                    }
                    return ListView.builder(
                      shrinkWrap: true,
                      padding: const EdgeInsets.fromLTRB(16, 8, 16, 20),
                      itemCount: assignments.length,
                      itemBuilder: (ctx, index) {
                        final a = assignments[index];
                        final isLast = index == assignments.length - 1;
                        final assignedAt = a['assignedAt'] != null
                            ? DateFormat('dd MMM yyyy, hh:mm a')
                                .format(DateTime.parse(a['assignedAt']).toLocal())
                            : '';
                        return IntrinsicHeight(
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // Timeline indicator
                              SizedBox(
                                width: 28,
                                child: Column(
                                  children: [
                                    Container(
                                      width: 12,
                                      height: 12,
                                      decoration: BoxDecoration(
                                        color: isLast
                                            ? Colors.blue.shade700
                                            : Colors.blue.shade200,
                                        shape: BoxShape.circle,
                                        border: Border.all(
                                          color: Colors.blue.shade700,
                                          width: 2,
                                        ),
                                      ),
                                    ),
                                    if (!isLast)
                                      Expanded(
                                        child: Container(
                                          width: 2,
                                          color: Colors.blue.shade100,
                                        ),
                                      ),
                                  ],
                                ),
                              ),
                              const SizedBox(width: 10),
                              // Content
                              Expanded(
                                child: Container(
                                  margin: const EdgeInsets.only(bottom: 16),
                                  padding: const EdgeInsets.all(12),
                                  decoration: BoxDecoration(
                                    color: isLast
                                        ? Colors.blue.shade50
                                        : theme.colorScheme.surfaceContainerHighest,
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: isLast
                                          ? Colors.blue.shade200
                                          : theme.colorScheme.outlineVariant,
                                    ),
                                  ),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        children: [
                                          Icon(
                                            Icons.arrow_forward,
                                            size: 14,
                                            color: Colors.blue.shade600,
                                          ),
                                          const SizedBox(width: 4),
                                          Expanded(
                                            child: Text(
                                              '${a['assignedByName'] ?? 'System'} → ${a['assignedToName'] ?? 'Unknown'}',
                                              style: theme.textTheme.bodyMedium?.copyWith(
                                                fontWeight: FontWeight.w700,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 4),
                                      Wrap(
                                        spacing: 6,
                                        runSpacing: 4,
                                        children: [
                                          if ((a['assignedByRole'] ?? '').isNotEmpty)
                                            _historyBadge(
                                              theme,
                                              a['assignedByRole'],
                                              Icons.badge_outlined,
                                            ),
                                          if ((a['assignedByWorkLocation'] ?? '').isNotEmpty)
                                            _historyBadge(
                                              theme,
                                              a['assignedByWorkLocation'],
                                              Icons.location_on_outlined,
                                            ),
                                          if ((a['toRole'] ?? '').isNotEmpty)
                                            _historyBadge(
                                              theme,
                                              'To: ${a['toRole']}',
                                              Icons.arrow_forward,
                                            ),
                                        ],
                                      ),
                                      if (assignedAt.isNotEmpty) ...[
                                        const SizedBox(height: 4),
                                        Text(
                                          assignedAt,
                                          style: theme.textTheme.labelSmall?.copyWith(
                                            color: theme.colorScheme.onSurfaceVariant,
                                          ),
                                        ),
                                      ],
                                      if ((a['reason'] ?? '').isNotEmpty) ...[
                                        const SizedBox(height: 4),
                                        Text(
                                          'Reason: ${a['reason']}',
                                          style: theme.textTheme.bodySmall?.copyWith(
                                            fontStyle: FontStyle.italic,
                                            color: theme.colorScheme.onSurfaceVariant,
                                          ),
                                        ),
                                      ],
                                    ],
                                  ),
                                ),
                              ),
                            ],
                          ),
                        );
                      },
                    );
                  },
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _historyBadge(ThemeData theme, String text, IconData icon) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
      decoration: BoxDecoration(
        color: theme.colorScheme.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: theme.colorScheme.outlineVariant),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 11, color: theme.colorScheme.onSurfaceVariant),
          const SizedBox(width: 3),
          Text(
            text,
            style: theme.textTheme.labelSmall?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSummaryCard(ThemeData theme, Lead lead) {
    final statusColor = _getStatusColor(theme, lead.status);
    final initial = (lead.firstName.isNotEmpty)
        ? lead.firstName[0].toUpperCase()
        : '?';

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: theme.colorScheme.outlineVariant),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.04),
            blurRadius: 16,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 28,
            backgroundColor: theme.colorScheme.surfaceContainerHighest,
            child: Text(
              initial,
              style: theme.textTheme.headlineSmall?.copyWith(
                fontWeight: FontWeight.w800,
                color: theme.colorScheme.onSurface,
              ),
            ),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  lead.fullName,
                  style: theme.textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.w800,
                  ),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 8),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 7,
                  ),
                  decoration: BoxDecoration(
                    color: statusColor.withOpacity(0.10),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: statusColor.withOpacity(0.22)),
                  ),
                  child: Text(
                    lead.statusDisplayName,
                    style: theme.textTheme.labelLarge?.copyWith(
                      fontWeight: FontWeight.w800,
                      color: statusColor,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFollowUpCard(ThemeData theme, Lead lead) {
    final dateText = lead.followUpDate != null
        ? DateFormat('MMM dd, yyyy hh:mm a').format(lead.followUpDate!)
        : null;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: theme.colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(
                Icons.schedule,
                color: theme.colorScheme.onSurfaceVariant,
                size: 20,
              ),
              const SizedBox(width: 8),
              Text(
                'Follow-up Information',
                style: theme.textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w800,
                ),
              ),
            ],
          ),
          if (dateText != null) ...[
            const SizedBox(height: 12),
            _buildInfoRow(
              theme,
              Icons.calendar_today_outlined,
              'Scheduled',
              dateText,
            ),
          ],
          if (lead.followUpNote != null && lead.followUpNote!.isNotEmpty) ...[
            const SizedBox(height: 10),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: theme.colorScheme.surfaceContainerHighest,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: theme.colorScheme.outlineVariant),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(
                    Icons.note_outlined,
                    size: 16,
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      lead.followUpNote!,
                      style: theme.textTheme.bodyMedium?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildSection(ThemeData theme, String title, List<Widget> children) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: theme.colorScheme.outlineVariant),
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
          const SizedBox(height: 12),
          ...children,
        ],
      ),
    );
  }

  Widget _buildInfoRow(
    ThemeData theme,
    IconData icon,
    String label,
    String value, {
    VoidCallback? onTap,
    Widget? trailing,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(icon, size: 18, color: theme.colorScheme.onSurfaceVariant),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      label,
                      style: TextStyle(
                        fontSize: 11,
                        color: theme.colorScheme.onSurfaceVariant,
                        fontWeight: FontWeight.w500,
                        letterSpacing: 0.3,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      value,
                      style: theme.textTheme.bodyLarge?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
              if (trailing != null)
                trailing
              else if (onTap != null)
                Icon(
                  Icons.copy,
                  size: 16,
                  color: theme.colorScheme.onSurfaceVariant,
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildEmptyState(
    ThemeData theme, {
    required String title,
    required String subtitle,
    required IconData icon,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: theme.colorScheme.outlineVariant),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 44, color: theme.colorScheme.onSurfaceVariant),
          const SizedBox(height: 10),
          Text(
            title,
            style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w800,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 4),
          Text(
            subtitle,
            style: theme.textTheme.bodyMedium?.copyWith(
              color: theme.colorScheme.onSurfaceVariant,
            ),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  Color _getStatusColor(ThemeData theme, String status) {
    switch (status.toUpperCase()) {
      case 'NEW':
        return theme.colorScheme.primary;
      case 'CONTACTED':
        return Colors.green;
      case 'FOLLOW_UP':
        return Colors.orange;
      case 'CONVERTED':
        return Colors.blueGrey;
      case 'LOST':
        return Colors.red;
      default:
        return theme.colorScheme.onSurfaceVariant;
    }
  }
}
