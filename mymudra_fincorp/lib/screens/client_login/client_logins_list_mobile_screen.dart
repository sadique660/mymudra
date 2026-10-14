import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../../providers/auth_provider.dart';
import '../../services/client_login_mobile_service.dart';

class ClientLoginsListMobileScreen extends StatefulWidget {
  const ClientLoginsListMobileScreen({super.key});

  @override
  State<ClientLoginsListMobileScreen> createState() =>
      _ClientLoginsListMobileScreenState();
}

class _ClientLoginsListMobileScreenState
    extends State<ClientLoginsListMobileScreen> {
  bool _isLoading = false;
  bool _isLoadingMore = false;
  List<ClientLoginModel> _clientLogins = [];
  Map<String, dynamic>? _pagination;

  final _searchController = TextEditingController();
  String _searchQuery = '';
  int _currentPage = 1;
  final int _pageSize = 20;
  String? _expandedId;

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
        final data = await ClientLoginMobileService.getClientLogins(
          token: authProvider.accessToken!,
          page: _currentPage,
          pageSize: _pageSize,
          search: _searchQuery,
        );

        if (mounted) {
          setState(() {
            if (isLoadMore) {
              _clientLogins.addAll(data['items'] as List<ClientLoginModel>);
            } else {
              _clientLogins = data['items'] as List<ClientLoginModel>;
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

  void _handleEdit(ClientLoginModel clientLogin) {
    _showEditDialog(clientLogin);
  }

  void _showEditDialog(ClientLoginModel clientLogin) {
    final roiController = TextEditingController(
      text: clientLogin.roi?.toString() ?? '',
    );
    final rejectRemarkController = TextEditingController(
      text: clientLogin.rejectRemark ?? '',
    );
    String selectedStatus = clientLogin.status;

    showDialog(
      context: context,
      builder: (BuildContext context) {
        return StatefulBuilder(
          builder: (context, setDialogState) {
            return AlertDialog(
              title: Text('Edit ${clientLogin.clientName}'),
              content: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // ROI Field
                    TextField(
                      controller: roiController,
                      decoration: const InputDecoration(
                        labelText: 'ROI (%)',
                        border: OutlineInputBorder(),
                      ),
                      keyboardType: TextInputType.number,
                    ),
                    const SizedBox(height: 16),

                    // Status Dropdown
                    DropdownButtonFormField<String>(
                      value: selectedStatus,
                      decoration: const InputDecoration(
                        labelText: 'Status',
                        border: OutlineInputBorder(),
                      ),
                      items: ['PENDING', 'APPROVED', 'REJECTED', 'DISBURSED']
                          .map(
                            (status) => DropdownMenuItem(
                              value: status,
                              child: Text(status),
                            ),
                          )
                          .toList(),
                      onChanged: (value) {
                        setDialogState(() {
                          selectedStatus = value!;
                        });
                      },
                    ),
                    const SizedBox(height: 16),

                    // Reject Remark (only if REJECTED)
                    if (selectedStatus == 'REJECTED') ...[
                      TextField(
                        controller: rejectRemarkController,
                        decoration: const InputDecoration(
                          labelText: 'Reject Remark *',
                          border: OutlineInputBorder(),
                          hintText: 'Enter reason for rejection',
                        ),
                        maxLines: 3,
                      ),
                    ],
                  ],
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.of(context).pop(),
                  child: const Text('Cancel'),
                ),
                ElevatedButton(
                  onPressed: () async {
                    // Validate
                    if (selectedStatus == 'REJECTED' &&
                        rejectRemarkController.text.trim().isEmpty) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(
                          content: Text(
                            'Reject remark is required when status is REJECTED',
                          ),
                          backgroundColor: Colors.red,
                        ),
                      );
                      return;
                    }

                    Navigator.of(context).pop();
                    await _submitUpdate(
                      clientLogin.id,
                      roiController.text.trim().isNotEmpty
                          ? double.tryParse(roiController.text.trim())
                          : null,
                      selectedStatus,
                      selectedStatus == 'REJECTED'
                          ? rejectRemarkController.text.trim()
                          : null,
                    );
                  },
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.purple,
                    foregroundColor: Colors.white,
                  ),
                  child: const Text('Save'),
                ),
              ],
            );
          },
        );
      },
    );
  }

  Future<void> _submitUpdate(
    String id,
    double? roi,
    String status,
    String? rejectRemark,
  ) async {
    try {
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (context) => const Center(child: CircularProgressIndicator()),
      );

      final authProvider = context.read<AuthProvider>();
      await ClientLoginMobileService.updateClientLogin(
        token: authProvider.accessToken!,
        id: id,
        roi: roi,
        status: status,
        rejectRemark: rejectRemark,
      );

      if (mounted) {
        Navigator.of(context).pop(); // Close loading dialog
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Client login updated successfully'),
            backgroundColor: Colors.green,
          ),
        );
        await _loadData(); // Refresh list
      }
    } catch (e) {
      if (mounted) {
        Navigator.of(context).pop(); // Close loading dialog
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(e.toString().replaceAll('Exception: ', '')),
            backgroundColor: Colors.red,
          ),
        );
      }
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
        appBar: AppBar(
          title: const Text('Client Logins'),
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
                                hintText: 'Name / bank / LOSE no',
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

                    if (_clientLogins.isNotEmpty)
                      ..._clientLogins.map(
                        (login) => _buildClientLoginCard(login),
                      ),

                    if (_clientLogins.isEmpty && !_isLoading) ...[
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
                              'No client logins found',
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
                          'Page $_currentPage of ${_pagination!['totalPages']} • ${_pagination!['totalCount']} total logins',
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

  Widget _buildClientLoginCard(ClientLoginModel login) {
    final theme = Theme.of(context);
    final isExpanded = _expandedId == login.id;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      elevation: 0,
      child: Column(
        children: [
          InkWell(
            onTap: () {
              setState(() {
                _expandedId = isExpanded ? null : login.id;
              });
            },
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(
                        Icons.person,
                        color: _getStatusColor(login.status),
                        size: 20,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          login.clientName,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: _getStatusColor(login.status).withOpacity(0.2),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Text(
                          login.status,
                          style: TextStyle(
                            color: _getStatusColor(login.status),
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      IconButton(
                        icon: Icon(
                          isExpanded ? Icons.expand_less : Icons.expand_more,
                        ),
                        onPressed: () {
                          setState(() {
                            _expandedId = isExpanded ? null : login.id;
                          });
                        },
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  if (login.lead?.phone != null)
                    _buildInfoRow(Icons.phone, login.lead!.phone!),
                  if (login.bankLocation != null) ...[
                    const SizedBox(height: 4),
                    _buildInfoRow(Icons.location_on, login.bankLocation!),
                  ],
                  if (login.loseNo != null &&
                      login.loseNo!.trim().isNotEmpty) ...[
                    const SizedBox(height: 4),
                    _buildInfoRow(Icons.tag, 'LOSE/LOAN No: ${login.loseNo!}'),
                  ],
                  if (login.loginAmount != null) ...[
                    const SizedBox(height: 4),
                    _buildInfoRow(
                      Icons.currency_rupee,
                      '₹${login.loginAmount!.toStringAsFixed(0)}',
                    ),
                  ],
                  if (login.roi != null) ...[
                    const SizedBox(height: 4),
                    _buildInfoRow(Icons.percent, 'ROI: ${login.roi}%'),
                  ],
                  const SizedBox(height: 8),
                  ElevatedButton.icon(
                    onPressed: () => _handleEdit(login),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: theme.colorScheme.primary,
                      foregroundColor: theme.colorScheme.onPrimary,
                      minimumSize: const Size(double.infinity, 36),
                    ),
                    icon: const Icon(Icons.edit, size: 16),
                    label: const Text('Edit ROI & Status'),
                  ),
                ],
              ),
            ),
          ),

          // Expanded Details
          if (isExpanded) ...[
            const Divider(height: 1),
            Container(
              color: theme.colorScheme.surfaceContainerHighest,
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Loan Details',
                    style: TextStyle(
                      fontWeight: FontWeight.bold,
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: 8),
                  if (login.loanTypeName != null)
                    _buildDetailRow('Loan Type', login.loanTypeName!),
                  if (login.partnerBankName != null)
                    _buildDetailRow('Partner Bank', login.partnerBankName!),
                  if (login.disbAmount != null)
                    _buildDetailRow(
                      'Disb Amount',
                      '₹${login.disbAmount!.toStringAsFixed(0)}',
                    ),
                  if (login.loginDate != null)
                    _buildDetailRow(
                      'Login Date',
                      _formatDate(login.loginDate!),
                    ),
                  if (login.rejectRemark != null)
                    _buildDetailRow(
                      'Reject Remark',
                      login.rejectRemark!,
                      isHighlight: true,
                    ),
                ],
              ),
            ),
          ],
        ],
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

  Widget _buildDetailRow(
    String label,
    String value, {
    bool isHighlight = false,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 120,
            child: Text(
              '$label:',
              style: TextStyle(fontSize: 13, color: Colors.grey[600]),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: TextStyle(
                fontSize: 13,
                fontWeight: isHighlight ? FontWeight.bold : FontWeight.normal,
                color: isHighlight ? Colors.red[700] : Colors.grey[800],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Color _getStatusColor(String status) {
    switch (status.toUpperCase()) {
      case 'PENDING':
        return Colors.orange;
      case 'APPROVED':
        return Colors.blue;
      case 'DISBURSED':
        return Colors.green;
      case 'REJECTED':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  String _formatDate(String isoDate) {
    try {
      final date = DateTime.parse(isoDate);
      return '${date.day}/${date.month}/${date.year}';
    } catch (e) {
      return isoDate;
    }
  }
}
