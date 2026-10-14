import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../providers/auth_provider.dart';
import '../services/attendance_service.dart';
import '../services/location_service.dart';
import '../models/user_model.dart';
import '../utils/date_utils.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  bool _isLoadingAttendance = false;
  bool _isMarkingAttendance = false;
  Map<String, dynamic>? _todayAttendance;
  DateTime? _lastBackPressed;

  Widget _sectionTitle(BuildContext context, String title, {String? subtitle}) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: theme.textTheme.titleMedium?.copyWith(
              fontWeight: FontWeight.w700,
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
      ),
    );
  }

  Widget _quickActionTile({
    required BuildContext context,
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
    bool disabled = false,
  }) {
    final theme = Theme.of(context);
    final content = Row(
      children: [
        Container(
          height: 44,
          width: 44,
          decoration: BoxDecoration(
            color: theme.colorScheme.primary.withValues(alpha: 0.08),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: theme.colorScheme.outlineVariant),
          ),
          child: Icon(icon, color: theme.colorScheme.primary),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: theme.textTheme.titleSmall?.copyWith(
                  fontWeight: FontWeight.w700,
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
        Icon(Icons.chevron_right, color: theme.colorScheme.onSurfaceVariant),
      ],
    );

    return Opacity(
      opacity: disabled ? 0.5 : 1,
      child: InkWell(
        onTap: disabled ? null : onTap,
        borderRadius: BorderRadius.circular(14),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
          decoration: BoxDecoration(
            color: theme.colorScheme.surface,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: theme.colorScheme.outlineVariant),
          ),
          child: content,
        ),
      ),
    );
  }

  String _roleLabel(String? role) {
    switch (role) {
      case 'TELE_CALLER':
        return 'Telecaller';
      case 'FIELD_AGENT':
        return 'Field Agent';
      case 'SENIOR':
        return 'Senior';
      case 'SUPERVISOR':
        return 'Supervisor';
      case 'CLIENT':
        return 'Client';
      default:
        return 'User';
    }
  }

  @override
  void initState() {
    super.initState();
    _loadTodayAttendance();
  }

  Future<void> _loadTodayAttendance() async {
    setState(() => _isLoadingAttendance = true);
    try {
      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        final statusData = await authProvider.handleApiCall(
          () => AttendanceService.getTodayStatus(authProvider.accessToken!),
        );

        // Backend returns: { hasCheckedIn, hasCheckedOut, attendance: {...} | null }
        if (mounted) {
          setState(() {
            _todayAttendance = statusData['attendance'];
          });
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(e.toString().replaceAll('Exception: ', '')),
            backgroundColor: Colors.orange,
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoadingAttendance = false);
    }
  }

  Future<void> _markAttendance(String type) async {
    setState(() => _isMarkingAttendance = true);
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
                'Location services are disabled. Please enable them to mark attendance.',
              ),
              actions: <Widget>[
                TextButton(
                  style: TextButton.styleFrom(foregroundColor: Colors.grey),
                  child: const Text('Cancel'),
                  onPressed: () => Navigator.of(context).pop(false),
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
          setState(() => _isMarkingAttendance = false);
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text(
                'Location services are required to mark attendance',
              ),
              backgroundColor: Colors.red,
            ),
          );
          return;
        }
      }

      // Get location with geocoding
      final locationData = await LocationService.getLocationWithAddress();

      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        // Call appropriate endpoint based on type
        final responseData = await authProvider.handleApiCall(
          () => type == 'IN'
              ? AttendanceService.checkIn(
                  accessToken: authProvider.accessToken!,
                  location: locationData['address'],
                  latitude: locationData['latitude'],
                  longitude: locationData['longitude'],
                )
              : AttendanceService.checkOut(
                  accessToken: authProvider.accessToken!,
                  location: locationData['address'],
                  latitude: locationData['latitude'],
                  longitude: locationData['longitude'],
                ),
        );

        if (mounted) {
          // Update UI with the returned attendance data
          setState(() {
            _todayAttendance = responseData['attendance'];
          });

          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(
                type == 'IN'
                    ? 'Checked in successfully'
                    : 'Checked out successfully',
              ),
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
      if (mounted) setState(() => _isMarkingAttendance = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final auth = context.watch<AuthProvider>();

    final user = auth.user;
    final name = user?.name;
    final userName = (name != null && name.trim().isNotEmpty)
        ? name.trim()
        : 'Welcome';

    if (_buildRoleBasedCards(user).isNotEmpty) {}

    final role = _roleLabel(user?.role);
    final hasCheckedIn =
        _todayAttendance != null && _todayAttendance!['checkInTime'] != null;
    final hasCheckedOut =
        _todayAttendance != null && _todayAttendance!['checkOutTime'] != null;

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) async {
        if (didPop) return;

        final now = DateTime.now();
        if (_lastBackPressed == null ||
            now.difference(_lastBackPressed!) > const Duration(seconds: 2)) {
          _lastBackPressed = now;
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Press back again to exit'),
                duration: Duration(seconds: 2),
              ),
            );
          }
          return;
        }

        SystemNavigator.pop();
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Dashboard'),
          actions: [
            IconButton(
              icon: const Icon(Icons.refresh),
              tooltip: 'Refresh',
              onPressed: _isLoadingAttendance ? null : _loadTodayAttendance,
            ),
            IconButton(
              icon: const Icon(Icons.person_outline),
              tooltip: 'Profile',
              onPressed: () => context.go('/profile'),
            ),
            IconButton(
              icon: const Icon(Icons.logout),
              tooltip: 'Logout',
              onPressed: () async {
                await context.read<AuthProvider>().logout();
                if (context.mounted) context.go('/login');
              },
            ),
          ],
        ),
        body: RefreshIndicator(
          onRefresh: _loadTodayAttendance,
          child: ListView(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.surface,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: theme.colorScheme.outlineVariant),
                  ),
                  child: Row(
                    children: [
                      Container(
                        height: 44,
                        width: 44,
                        decoration: BoxDecoration(
                          color: theme.colorScheme.primary.withValues(
                            alpha: 0.10,
                          ),
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(
                            color: theme.colorScheme.outlineVariant,
                          ),
                        ),
                        child: Icon(
                          Icons.account_circle_outlined,
                          color: theme.colorScheme.primary,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              userName,
                              style: theme.textTheme.titleMedium?.copyWith(
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              role,
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: theme.colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 6,
                        ),
                        decoration: BoxDecoration(
                          color: theme.colorScheme.surfaceContainerHighest,
                          borderRadius: BorderRadius.circular(999),
                          border: Border.all(
                            color: theme.colorScheme.outlineVariant,
                          ),
                        ),
                        child: Text(
                          ISTDateUtils.formatDate(
                            DateTime.now().toIso8601String(),
                          ),
                          style: theme.textTheme.labelSmall?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              _sectionTitle(
                context,
                'Attendance',
                subtitle: 'Mark your check-in and check-out for today.',
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.surface,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: theme.colorScheme.outlineVariant),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (_isLoadingAttendance)
                        const Padding(
                          padding: EdgeInsets.symmetric(vertical: 18),
                          child: Center(child: CircularProgressIndicator()),
                        )
                      else
                        Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 6,
                              ),
                              decoration: BoxDecoration(
                                color:
                                    theme.colorScheme.surfaceContainerHighest,
                                borderRadius: BorderRadius.circular(999),
                                border: Border.all(
                                  color: theme.colorScheme.outlineVariant,
                                ),
                              ),
                              child: Text(
                                hasCheckedOut
                                    ? 'Completed'
                                    : hasCheckedIn
                                    ? 'Checked in'
                                    : 'Not marked',
                                style: theme.textTheme.labelSmall?.copyWith(
                                  fontWeight: FontWeight.w700,
                                  color: theme.colorScheme.onSurfaceVariant,
                                ),
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    hasCheckedIn
                                        ? 'Check-in: ${_todayAttendance!['checkInTime'] != null ? ISTDateUtils.formatTime(_todayAttendance!['checkInTime'] as String?) : 'N/A'}'
                                        : 'Check-in: Not yet',
                                    style: theme.textTheme.bodyMedium?.copyWith(
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    hasCheckedOut
                                        ? 'Check-out: ${_todayAttendance!['checkOutTime'] != null ? ISTDateUtils.formatTime(_todayAttendance!['checkOutTime'] as String?) : 'N/A'}'
                                        : 'Check-out: Not yet',
                                    style: theme.textTheme.bodySmall?.copyWith(
                                      color: theme.colorScheme.onSurfaceVariant,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(
                            child: SizedBox(
                              height: 48,
                              child: OutlinedButton(
                                onPressed:
                                    (_isMarkingAttendance || hasCheckedIn)
                                    ? null
                                    : () => _markAttendance('IN'),
                                style: OutlinedButton.styleFrom(
                                  foregroundColor: (_isMarkingAttendance || hasCheckedIn)
                                      ? Colors.grey
                                      : Colors.green,
                                  side: BorderSide(
                                    color: (_isMarkingAttendance || hasCheckedIn)
                                        ? Colors.grey.shade300
                                        : Colors.green,
                                    width: 1.5,
                                  ),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                  disabledForegroundColor: Colors.grey.shade400,
                                ),
                                child: _isMarkingAttendance
                                    ? SizedBox(
                                        height: 20,
                                        width: 20,
                                        child: CircularProgressIndicator(
                                          strokeWidth: 2,
                                          valueColor:
                                              AlwaysStoppedAnimation<Color>(
                                                Colors.green.shade400,
                                              ),
                                        ),
                                      )
                                    : const Text(
                                        'Check In',
                                        style: TextStyle(
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: SizedBox(
                              height: 48,
                              child: OutlinedButton(
                                onPressed:
                                    (_isMarkingAttendance ||
                                        !hasCheckedIn ||
                                        hasCheckedOut)
                                    ? null
                                    : () => _markAttendance('OUT'),
                                style: OutlinedButton.styleFrom(
                                  foregroundColor: (_isMarkingAttendance || !hasCheckedIn || hasCheckedOut)
                                      ? Colors.grey
                                      : Colors.red,
                                  side: BorderSide(
                                    color: (_isMarkingAttendance || !hasCheckedIn || hasCheckedOut)
                                        ? Colors.grey.shade300
                                        : Colors.red,
                                    width: 1.5,
                                  ),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                  disabledForegroundColor: Colors.grey.shade400,
                                ),
                                child: const Text(
                                  'Check Out',
                                  style: TextStyle(fontWeight: FontWeight.w700),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),

              _sectionTitle(
                context,
                'Quick actions',
                subtitle: 'Shortcuts based on your role permissions.',
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                child: Column(
                  children: [
                    if (auth.canAccessLeads()) ...[
                      _quickActionTile(
                        context: context,
                        icon: Icons.list_alt_outlined,
                        title: 'Assigned leads',
                        subtitle: 'View and manage your assigned leads',
                        onTap: () => context.go('/leads/assigned'),
                      ),
                      const SizedBox(height: 10),
                      _quickActionTile(
                        context: context,
                        icon: Icons.follow_the_signs_outlined,
                        title: 'Follow-up leads',
                        subtitle: 'Leads that need follow-up',
                        onTap: () => context.go('/leads/followup'),
                      ),
                      const SizedBox(height: 10),
                    ],

                    if (auth.canAccessClientLogin()) ...[
                      _quickActionTile(
                        context: context,
                        icon: Icons.account_balance_outlined,
                        title: 'Client logins',
                        subtitle: 'Converted leads and login tracking',
                        onTap: () => context.go('/client-login'),
                      ),
                      const SizedBox(height: 10),
                    ],
                    _quickActionTile(
                      context: context,
                      icon: Icons.person_add_outlined,
                      title: 'Create lead',
                      subtitle: 'Add a new lead to the system',
                      onTap: () => context.go('/leads/create'),
                    ),
                    const SizedBox(height: 10),
                    _quickActionTile(
                      context: context,
                      icon: Icons.location_on_outlined,
                      title: 'Submit field visit',
                      subtitle: 'Record a new field visit',
                      onTap: () => context.go('/field-visits/create'),
                    ),
                    const SizedBox(height: 10),
                    _quickActionTile(
                      context: context,
                      icon: Icons.person_outline,
                      title: 'Profile',
                      subtitle: 'Your account and settings',
                      onTap: () => context.go('/profile'),
                    ),
                    const SizedBox(height: 10),
                    // Logout tile commented out per request
                    // _quickActionTile(
                    //   context: context,
                    //   icon: Icons.logout,
                    //   title: 'Logout',
                    //   subtitle: 'Sign out of your account',
                    //   onTap: () async {
                    //     await context.read<AuthProvider>().logout();
                    //     if (context.mounted) context.go('/login');
                    //   },
                    // ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _buildRoleBasedCards(User? user) {
    if (user == null) return [];

    List<Widget> cards = [];

    // All Roles: Leads
    cards.add(
      _buildCompactCard(
        title: 'Leads',
        icon: Icons.people_outline,
        color: Colors.blue,
        sections: [
          {'label': 'Assigned Leads', 'route': '/leads/assigned'},
          {'label': 'Follow Up', 'route': '/leads/followup'},
        ],
      ),
    );
    cards.add(const SizedBox(height: 12));

    // My Converted Leads for all roles
    cards.add(
      _buildCompactCard(
        title: 'My Converted Leads',
        icon: Icons.star_outline,
        color: Colors.amber,
        sections: [
          {'label': 'View Stats', 'route': '/converted-leads'},
        ],
      ),
    );
    cards.add(const SizedBox(height: 12));

    // TELECALLER, FIELD_AGENT, SENIOR and SUPERVISOR: Create Lead
    if (user.role == 'TELECALLER' ||
        user.role == 'FIELD_AGENT' ||
        user.role == 'SENIOR' ||
        user.role == 'SUPERVISOR') {
      cards.add(
        _buildCompactCard(
          title: 'Create Lead',
          icon: Icons.person_add_outlined,
          color: Colors.orange,
          sections: [
            {'label': 'New Lead', 'route': '/leads/create'},
          ],
        ),
      );
      cards.add(const SizedBox(height: 12));

      // Field Visit submission
      cards.add(
        _buildCompactCard(
          title: 'Field Visit',
          icon: Icons.location_on_outlined,
          color: Colors.green,
          sections: [
            {'label': 'Submit Field Visit', 'route': '/field-visits/create'},
          ],
        ),
      );
      cards.add(const SizedBox(height: 12));
    }

    // NOTE: Supervisor Client Login Management card was previously removed.
    // If you want to re-enable supervisor-specific home actions in the
    // mobile app, uncomment the block below.
    //
    // if (user.role == 'SUPERVISOR') {
    //   cards.add(
    //     _buildCompactCard(
    //       title: 'Client Login Management',
    //       icon: Icons.account_circle_outlined,
    //       color: Colors.purple,
    //       sections: [
    //         {'label': 'Converted Clients', 'route': '/client-login/converted-clients'},
    //         {'label': 'Client Logins', 'route': '/client-login/client-logins'},
    //       ],
    //     ),
    //   );
    //   cards.add(const SizedBox(height: 12));
    // }

    // Commented out Field Visit for all roles as per requirement
    // if (user.role == 'FIELD_AGENT' || user.role == 'SENIOR' || user.role == 'SUPERVISOR') {
    //   cards.add(
    //     _buildCompactCard(
    //       title: 'Field Visit',
    //       icon: Icons.location_on_outlined,
    //       color: Colors.green,
    //       sections: [
    //         {'label': 'Assigned Visits', 'route': '/field-visit/assigned'},
    //         {'label': 'Follow Up', 'route': '/field-visit/followup'},
    //       ],
    //     ),
    //   );
    //   cards.add(const SizedBox(height: 12));
    // }

    return cards;
  }

  Widget _buildCompactCard({
    required String title,
    required IconData icon,
    required Color color,
    required List<Map<String, String>> sections,
  }) {
    return Card(
      elevation: 2,
      shadowColor: Colors.black26,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: InkWell(
        onTap: sections.length == 1
            ? () => context.go(sections[0]['route']!)
            : null,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(16),
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                color.withValues(alpha: 0.10),
                color.withValues(alpha: 0.05),
              ],
            ),
          ),
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              // Icon with clean circular background
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.15),
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: color, size: 32),
              ),
              const SizedBox(height: 12),
              // Title
              Text(
                title,
                style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                  color: Colors.grey[800],
                ),
                textAlign: TextAlign.center,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              // Show section options only if multiple sections
              if (sections.length > 1) ...[
                const SizedBox(height: 12),
                const Divider(height: 1),
                const SizedBox(height: 8),
                ...sections.map(
                  (section) => InkWell(
                    onTap: () => context.go(section['route']!),
                    borderRadius: BorderRadius.circular(10),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        vertical: 12,
                        horizontal: 8,
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.arrow_forward_ios, color: color, size: 18),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              section['label']!,
                              style: TextStyle(
                                fontSize: 15,
                                fontWeight: FontWeight.w600,
                                color: Colors.grey[800],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
