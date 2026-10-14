import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/lead_model.dart';
import '../providers/auth_provider.dart';
import '../services/lead_actions_service.dart';
import './lead_action_modals.dart';

/// Reusable lead actions component for mobile
class LeadActions extends StatefulWidget {
  final Lead lead;
  final VoidCallback? onActionComplete;

  const LeadActions({
    super.key,
    required this.lead,
    this.onActionComplete,
  });

  @override
  State<LeadActions> createState() => _LeadActionsState();
}

class _LeadActionsState extends State<LeadActions> {
  bool _isLoading = false;

  Future<void> _handleAddToFollowUp() async {
    final result = await showFollowUpModal(context);
    if (result == null) return;

    setState(() => _isLoading = true);
    try {
      final authProvider = context.read<AuthProvider>();
      await authProvider.handleApiCall(
        () => LeadActionsService.addToFollowUp(
          token: authProvider.accessToken!,
          leadId: widget.lead.id,
          reason: result['reason'],
          followUpDate: result['followUpDate'],
        ),
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Lead added to follow-up successfully'),
            backgroundColor: Colors.green,
          ),
        );
        widget.onActionComplete?.call();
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

  Future<void> _handleMarkAsConverted() async {
    final authProvider = context.read<AuthProvider>();
    final result = await showConvertedModal(context, authProvider.accessToken!);
    if (result == null) return;

    setState(() => _isLoading = true);
    try {
      await authProvider.handleApiCall(
        () => LeadActionsService.markAsConverted(
          token: authProvider.accessToken!,
          leadId: widget.lead.id,
          remark: result['remark'],
          loanTypeId: result['loanTypeId'],
        ),
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Lead marked as converted successfully'),
            backgroundColor: Colors.green,
          ),
        );
        widget.onActionComplete?.call();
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

  Future<void> _handleMarkAsLost() async {
    final result = await showLostModal(context);
    if (result == null) return;

    setState(() => _isLoading = true);
    try {
      final authProvider = context.read<AuthProvider>();
      await authProvider.handleApiCall(
        () => LeadActionsService.markAsLost(
          token: authProvider.accessToken!,
          leadId: widget.lead.id,
          reason: result['reason'],
          availableDate: result['availableDate'],
        ),
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Lead marked as postponed successfully'),
            backgroundColor: Colors.green,
          ),
        );
        widget.onActionComplete?.call();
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

  Future<void> _handleReassignFieldVisit() async {
    final authProvider = context.read<AuthProvider>();
    final result = await showReassignModal(
      context,
      authProvider.accessToken!,
      'Reassign for Field Visit',
      'FIELD_VISIT',
    );
    if (result == null) return;

    setState(() => _isLoading = true);
    try {
      await authProvider.handleApiCall(
        () => LeadActionsService.reassignForFieldVisit(
          token: authProvider.accessToken!,
          leadId: widget.lead.id,
          workLocationId: result['workLocationId'],
          assignedToId: result['userId'],
          reason: result['reason'],
          visitDate: result['date'],
        ),
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Lead reassigned for field visit successfully'),
            backgroundColor: Colors.green,
          ),
        );
        widget.onActionComplete?.call();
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

  Future<void> _handleReassignToSenior() async {
    final authProvider = context.read<AuthProvider>();
    final result = await showReassignModal(
      context,
      authProvider.accessToken!,
      'Reassign to Senior',
      'SENIOR',
    );
    if (result == null) return;

    setState(() => _isLoading = true);
    try {
      await authProvider.handleApiCall(
        () => LeadActionsService.reassignToSenior(
          token: authProvider.accessToken!,
          leadId: widget.lead.id,
          workLocationId: result['workLocationId'],
          seniorId: result['userId'],
          reason: result['reason'],
          assignmentDate: result['date'],
        ),
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Lead reassigned to senior successfully'),
            backgroundColor: Colors.green,
          ),
        );
        widget.onActionComplete?.call();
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

  Future<void> _handleReassignToSupervisor() async {
    final authProvider = context.read<AuthProvider>();
    final result = await showReassignModal(
      context,
      authProvider.accessToken!,
      'Reassign to Supervisor',
      'SUPERVISOR',
    );
    if (result == null) return;

    setState(() => _isLoading = true);
    try {
      await authProvider.handleApiCall(
        () => LeadActionsService.reassignToSupervisor(
          token: authProvider.accessToken!,
          leadId: widget.lead.id,
          workLocationId: result['workLocationId'],
          supervisorId: result['userId'],
          reason: result['reason'],
          assignmentDate: result['date'],
        ),
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Lead reassigned to supervisor successfully'),
            backgroundColor: Colors.green,
          ),
        );
        widget.onActionComplete?.call();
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
    if (_isLoading) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(24.0),
          child: CircularProgressIndicator(),
        ),
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Text(
          'Actions',
          style: TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            _ActionButton(
              icon: Icons.phone_callback,
              label: 'Add to Follow-up',
              color: Colors.orange,
              onPressed: _handleAddToFollowUp,
            ),
            _ActionButton(
              icon: Icons.check_circle,
              label: 'Mark as Converted',
              color: Colors.green,
              onPressed: _handleMarkAsConverted,
            ),
            _ActionButton(
              icon: Icons.event_busy,
              label: 'Mark as Postponed',
              color: Colors.orange.shade700,
              onPressed: _handleMarkAsLost,
            ),
            _ActionButton(
              icon: Icons.directions_walk,
              label: 'Reassign for Field Visit',
              color: Colors.blue,
              onPressed: _handleReassignFieldVisit,
            ),
            _ActionButton(
              icon: Icons.supervisor_account,
              label: 'Reassign to Senior',
              color: Colors.purple,
              onPressed: _handleReassignToSenior,
            ),
            _ActionButton(
              icon: Icons.admin_panel_settings,
              label: 'Reassign to Supervisor',
              color: Colors.indigo,
              onPressed: _handleReassignToSupervisor,
            ),
          ],
        ),
      ],
    );
  }
}

class _ActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback? onPressed;

  const _ActionButton({
    required this.icon,
    required this.label,
    required this.color,
    this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: (MediaQuery.of(context).size.width - 48) / 2, // 2 buttons per row
      child: ElevatedButton.icon(
        onPressed: onPressed,
        icon: Icon(icon, size: 18),
        label: Text(
          label,
          textAlign: TextAlign.center,
          style: const TextStyle(fontSize: 12),
        ),
        style: ElevatedButton.styleFrom(
          backgroundColor: color,
          foregroundColor: Colors.white,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8),
          ),
        ),
      ),
    );
  }
}
