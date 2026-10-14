import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../providers/auth_provider.dart';
import '../services/conversion_reports_service.dart';

class ConvertedLeadsScreen extends StatefulWidget {
  const ConvertedLeadsScreen({super.key});

  @override
  State<ConvertedLeadsScreen> createState() => _ConvertedLeadsScreenState();
}

class _ConvertedLeadsScreenState extends State<ConvertedLeadsScreen> {
  bool _isLoading = false;
  Map<String, dynamic>? _stats;

  @override
  void initState() {
    super.initState();
    _loadStats();
  }

  Future<void> _loadStats() async {
    setState(() => _isLoading = true);
    try {
      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        final statsData = await authProvider.handleApiCall(
          () => ConversionReportsService.getConversionStats(
            authProvider.accessToken!,
          ),
        );

        if (mounted) {
          setState(() {
            _stats = statsData;
          });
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
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) async {
        if (!didPop) {
          context.go('/home');
        }
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Text('My Converted Leads'),
          leading: IconButton(
            icon: const Icon(Icons.arrow_back),
            onPressed: () => context.go('/home'),
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.refresh),
              onPressed: _isLoading ? null : _loadStats,
            ),
          ],
        ),
        body: _isLoading
            ? const Center(child: CircularProgressIndicator())
            : _stats == null
            ? const Center(child: Text('No data available'))
            : RefreshIndicator(
                onRefresh: _loadStats,
                child: SingleChildScrollView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (_stats?['userName'] != null) ...[
                        Text(
                          'For: ${_stats!['userName']}',
                          style: Theme.of(context).textTheme.bodySmall
                              ?.copyWith(color: Colors.grey[600]),
                        ),
                        const SizedBox(height: 12),
                      ],
                      _buildSummaryCard(
                        title: 'Converted Leads',
                        primaryColor: Colors.amber,
                        icon: Icons.star,
                        data: _stats?['conversions'] as Map<String, dynamic>?,
                      ),
                    ],
                  ),
                ),
              ),
      ),
    );
  }

  Widget _buildSummaryCard({
    required String title,
    required Color primaryColor,
    required IconData icon,
    required Map<String, dynamic>? data,
  }) {
    final lifetime = _getValue(data, 'lifetime');
    final thisMonth = _getValue(data, 'thisMonth');

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: primaryColor.withValues(alpha: 0.15),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(icon, color: primaryColor),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                          color: primaryColor.withValues(alpha: 0.95),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        lifetime.toString(),
                        style: const TextStyle(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          color: Colors.black87,
                        ),
                      ),
                    ],
                  ),
                ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    const Text(
                      'This Month',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: Colors.black87,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      thisMonth.toString(),
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: primaryColor.withValues(alpha: 0.95),
                      ),
                    ),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 16),
            _buildBreakdownRow('Today', _getValue(data, 'today')),
            _buildBreakdownRow('Past 7 days', _getValue(data, 'last7Days')),
            _buildBreakdownRow('Past 15 days', _getValue(data, 'last15Days')),
            _buildBreakdownRow('Past 30 days', _getValue(data, 'last30Days')),
            _buildBreakdownRow('Past 3 months', _getValue(data, 'last3Months')),
            _buildBreakdownRow('Past 6 months', _getValue(data, 'last6Months')),
            _buildBreakdownRow('This year', _getValue(data, 'thisYear')),
            _buildBreakdownRow('Lifetime', lifetime),
          ],
        ),
      ),
    );
  }

  Widget _buildBreakdownRow(String label, int value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              color: Colors.black87,
            ),
          ),
          Text(
            value.toString(),
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: Colors.black87,
            ),
          ),
        ],
      ),
    );
  }

  int _getValue(Map<String, dynamic>? data, String key) {
    if (data == null) return 0;
    final value = data[key];
    if (value is int) return value;
    if (value is num) return value.toInt();
    return 0;
  }
}
