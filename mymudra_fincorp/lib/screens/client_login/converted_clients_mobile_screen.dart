import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../../providers/auth_provider.dart';
import '../../services/client_login_mobile_service.dart';

class ConvertedClientsMobileScreen extends StatefulWidget {
  const ConvertedClientsMobileScreen({super.key});

  @override
  State<ConvertedClientsMobileScreen> createState() =>
      _ConvertedClientsMobileScreenState();
}

class _ConvertedClientsMobileScreenState
    extends State<ConvertedClientsMobileScreen> {
  bool _isLoading = false;
  bool _isLoadingMore = false;
  List<ConvertedLeadModel> _withClientLogin = [];
  List<ConvertedLeadModel> _withoutClientLogin = [];
  Map<String, dynamic>? _pagination;

  final _searchController = TextEditingController();
  String _searchQuery = '';
  int _currentPage = 1;
  final int _pageSize = 20;

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadData({bool isLoadMore = false}) async {
    if (isLoadMore) {
      setState(() => _isLoadingMore = true);
    } else {
      setState(() {
        _isLoading = true;
        _currentPage = 1;
      });
    }

    try {
      final authProvider = context.read<AuthProvider>();
      if (authProvider.accessToken != null) {
        final data = await ClientLoginMobileService.getConvertedLeads(
          token: authProvider.accessToken!,
          page: _currentPage,
          pageSize: _pageSize,
          search: _searchQuery,
        );

        if (mounted) {
          setState(() {
            if (isLoadMore) {
              _withClientLogin.addAll(
                data['withClientLogin'] as List<ConvertedLeadModel>,
              );
              _withoutClientLogin.addAll(
                data['withoutClientLogin'] as List<ConvertedLeadModel>,
              );
            } else {
              _withClientLogin =
                  data['withClientLogin'] as List<ConvertedLeadModel>;
              _withoutClientLogin =
                  data['withoutClientLogin'] as List<ConvertedLeadModel>;
            }
            _pagination = data['pagination'];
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
      if (mounted) {
        setState(() {
          _isLoading = false;
          _isLoadingMore = false;
        });
      }
    }
  }

  Future<void> _handleSearch(String query) async {
    setState(() {
      _searchQuery = query;
      _currentPage = 1; // Reset to first page on search
    });
    await _loadData();
  }

  Future<void> _loadNextPage() async {
    if (_pagination != null && _currentPage < _pagination!['totalPages']) {
      setState(() => _currentPage++);
      await _loadData(isLoadMore: true);
    }
  }

  void _handleCreateLogin(ConvertedLeadModel lead) {
    context.go(
      '/client-login/create',
      extra: {'leadId': lead.id, 'clientName': lead.fullName},
    );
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
        appBar: AppBar(
          title: const Text('Converted Clients'),
          leading: IconButton(
            icon: const Icon(Icons.arrow_back),
            onPressed: () => context.go('/home'),
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.refresh),
              onPressed: _isLoading ? null : () => _loadData(),
            ),
          ],
        ),
        body: RefreshIndicator(
          onRefresh: () => _loadData(),
          child: _isLoading
              ? const Center(child: CircularProgressIndicator())
              : ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    Container(
                      padding: const EdgeInsets.all(14),
                      decoration: BoxDecoration(
                        color: theme.colorScheme.surface,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: theme.colorScheme.outlineVariant,
                        ),
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _searchController,
                              decoration: InputDecoration(
                                labelText: 'Search',
                                hintText: 'Name / phone / email',
                                prefixIcon: const Icon(Icons.search),
                                suffixIcon: _searchQuery.isNotEmpty
                                    ? IconButton(
                                        icon: const Icon(Icons.clear),
                                        onPressed: () {
                                          _searchController.clear();
                                          _handleSearch('');
                                        },
                                      )
                                    : null,
                              ),
                              onSubmitted: _handleSearch,
                            ),
                          ),
                          const SizedBox(width: 12),
                          SizedBox(
                            height: 48,
                            child: ElevatedButton(
                              onPressed: () =>
                                  _handleSearch(_searchController.text.trim()),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: theme.colorScheme.primary,
                                foregroundColor: theme.colorScheme.onPrimary,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(14),
                                ),
                              ),
                              child: const Text(
                                'Go',
                                style: TextStyle(fontWeight: FontWeight.w700),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    if (_withoutClientLogin.isNotEmpty) ...[
                      _buildSectionHeader(
                        'Pending client login',
                        _withoutClientLogin.length,
                        icon: Icons.pending_actions,
                      ),
                      const SizedBox(height: 12),
                      ..._withoutClientLogin.map(
                        (lead) => _buildLeadCard(lead, false),
                      ),
                      const SizedBox(height: 18),
                    ],

                    if (_withClientLogin.isNotEmpty) ...[
                      _buildSectionHeader(
                        'Client login completed',
                        _withClientLogin.length,
                        icon: Icons.verified,
                      ),
                      const SizedBox(height: 12),
                      ..._withClientLogin.map(
                        (lead) => _buildLeadCard(lead, true),
                      ),
                    ],

                    if (_withClientLogin.isEmpty &&
                        _withoutClientLogin.isEmpty &&
                        !_isLoading) ...[
                      const SizedBox(height: 50),
                      Center(
                        child: Column(
                          children: [
                            Icon(
                              Icons.folder_off,
                              size: 64,
                              color: theme.colorScheme.onSurfaceVariant,
                            ),
                            const SizedBox(height: 16),
                            Text(
                              'No converted clients found',
                              style: theme.textTheme.bodyMedium?.copyWith(
                                color: theme.colorScheme.onSurfaceVariant,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],

                    if (_pagination != null &&
                        _currentPage < _pagination!['totalPages']) ...[
                      const SizedBox(height: 16),
                      Center(
                        child: OutlinedButton.icon(
                          onPressed: _isLoadingMore ? null : _loadNextPage,
                          icon: _isLoadingMore
                              ? const SizedBox(
                                  width: 16,
                                  height: 16,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                  ),
                                )
                              : const Icon(Icons.arrow_downward),
                          label: Text(
                            _isLoadingMore ? 'Loading...' : 'Load More',
                          ),
                        ),
                      ),
                    ],

                    if (_pagination != null) ...[
                      const SizedBox(height: 16),
                      Center(
                        child: Text(
                          'Page $_currentPage of ${_pagination!['totalPages']} • ${_pagination!['totalCount']} total clients',
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: theme.colorScheme.onSurfaceVariant,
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

  Widget _buildSectionHeader(
    String title,
    int count, {
    required IconData icon,
  }) {
    final theme = Theme.of(context);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: theme.colorScheme.outlineVariant),
      ),
      child: Row(
        children: [
          Container(
            height: 36,
            width: 36,
            decoration: BoxDecoration(
              color: theme.colorScheme.primary.withOpacity(0.08),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: theme.colorScheme.outlineVariant),
            ),
            child: Icon(icon, color: theme.colorScheme.primary, size: 20),
          ),
          const SizedBox(width: 8),
          Text(
            title,
            style: theme.textTheme.titleSmall?.copyWith(
              fontWeight: FontWeight.w800,
            ),
          ),
          const Spacer(),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            decoration: BoxDecoration(
              color: theme.colorScheme.surfaceContainerHighest,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: theme.colorScheme.outlineVariant),
            ),
            child: Text(
              count.toString(),
              style: theme.textTheme.labelSmall?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLeadCard(ConvertedLeadModel lead, bool hasClientLogin) {
    final theme = Theme.of(context);
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 0,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.person,
                  color: hasClientLogin
                      ? theme.colorScheme.primary
                      : theme.colorScheme.onSurfaceVariant,
                  size: 20,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    lead.fullName.isEmpty ? 'Unnamed Client' : lead.fullName,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                if (hasClientLogin)
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.surfaceContainerHighest,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: theme.colorScheme.outlineVariant,
                      ),
                    ),
                    child: Text(
                      'Login done',
                      style: theme.textTheme.labelSmall?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  )
                else
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.surfaceContainerHighest,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: theme.colorScheme.outlineVariant,
                      ),
                    ),
                    child: Text(
                      'Pending',
                      style: theme.textTheme.labelSmall?.copyWith(
                        color: theme.colorScheme.onSurfaceVariant,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 8),
            if (lead.phone != null) ...[
              _buildInfoRow(Icons.phone, lead.phone!),
              const SizedBox(height: 4),
            ],
            if (lead.email != null) ...[
              _buildInfoRow(Icons.email, lead.email!),
              const SizedBox(height: 4),
            ],
            if (lead.city != null || lead.state != null) ...[
              _buildInfoRow(
                Icons.location_on,
                '${lead.city ?? ''}${lead.city != null && lead.state != null ? ', ' : ''}${lead.state ?? ''}',
              ),
              const SizedBox(height: 8),
            ],
            if (!hasClientLogin) ...[
              const Divider(),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: () => _handleCreateLogin(lead),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: theme.colorScheme.primary,
                    foregroundColor: theme.colorScheme.onPrimary,
                  ),
                  icon: const Icon(Icons.add, size: 18),
                  label: const Text('Create Client Login'),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(IconData icon, String text) {
    return Row(
      children: [
        Icon(icon, size: 16, color: Colors.grey[600]),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            text,
            style: TextStyle(fontSize: 14, color: Colors.grey[800]),
          ),
        ),
      ],
    );
  }
}
