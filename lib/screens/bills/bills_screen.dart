import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/metric_card.dart';
import '../../widgets/status_badge.dart';
import '../../widgets/section_header.dart';
import '../../widgets/empty_state.dart';
import 'monthly_spending_chart.dart';

class BillsScreen extends ConsumerStatefulWidget {
  const BillsScreen({super.key});

  @override
  ConsumerState<BillsScreen> createState() => _BillsScreenState();
}

class _BillsScreenState extends ConsumerState<BillsScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  List<dynamic> _bills = [];
  List<dynamic> _transactions = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    Future.microtask(() {
      _fetchBills();
      _fetchTransactions();
    });
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _fetchBills() async {
    final flatId = ref.read(authProvider).flatId;
    if (flatId == null) {
      if (mounted) setState(() => _loading = false);
      return;
    }
    try {
      final data = await SupabaseService.client
          .from('bills')
          .select('*')
          .eq('flat_id', flatId)
          .order('due_date', ascending: false);
      if (mounted) {
        setState(() {
          _bills = data;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching bills: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _fetchTransactions() async {
    final userId = ref.read(authProvider).user?.id;
    if (userId == null) return;
    try {
      final data = await SupabaseService.client
          .from('ledger')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', ascending: false)
          .limit(100);
      if (mounted) {
        setState(() {
          _transactions = data;
        });
      }
    } catch (e) {
      print('Error fetching transactions: $e');
    }
  }

  void _handlePayBill(dynamic bill) {
    final desc = '${bill['billing_month']} - ${bill['description'] ?? 'Maintenance Bill'}';
    // Navigate to pay
    context.go('/pay?billId=${bill['id']}&amount=${bill['amount']}&description=$desc');
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);

    if (authState.flatId == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Bills & Payments')),
        body: const EmptyState(
          icon: Icons.access_time_rounded,
          message: 'No flat assigned',
          subMessage: 'Contact your society admin to view your bills.',
        ),
      );
    }

    final totalDue = _bills.where((b) => b['status'] != 'paid').fold<num>(0, (sum, b) => sum + (b['amount'] ?? 0));
    final pendingCount = _bills.where((b) => b['status'] != 'paid').length;
    final paidCount = _bills.where((b) => b['status'] == 'paid').length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Bills & Payments'),
        bottom: TabBar(
          controller: _tabController,
          tabs: const [
            Tab(text: 'Bills'),
            Tab(text: 'Transaction History'),
          ],
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : TabBarView(
              controller: _tabController,
              children: [
                _buildBillsTab(totalDue, pendingCount, paidCount),
                _buildTransactionsTab(),
              ],
            ),
    );
  }

  Widget _buildBillsTab(num totalDue, int pendingCount, int paidCount) {
    final isDesktop = MediaQuery.of(context).size.width >= 768;
    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(
            spacing: 16,
            runSpacing: 16,
            children: [
              SizedBox(
                width: isDesktop ? 300 : double.infinity,
                child: MetricCard(
                  title: 'Total Due',
                  value: '₹${NumberFormat('#,##0').format(totalDue)}',
                  subtitle: '',
                  icon: Icons.receipt_long,
                  color: AppColors.destructive,
                ),
              ),
              SizedBox(
                width: isDesktop ? 300 : double.infinity,
                child: MetricCard(
                  title: 'Pending Bills',
                  value: pendingCount.toString(),
                  subtitle: '',
                  icon: Icons.access_time_rounded,
                  color: AppColors.warning,
                ),
              ),
              SizedBox(
                width: isDesktop ? 300 : double.infinity,
                child: MetricCard(
                  title: 'Paid Bills',
                  value: paidCount.toString(),
                  subtitle: '',
                  icon: Icons.check_circle_outline,
                  color: AppColors.success,
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          Card(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Padding(
                  padding: const EdgeInsets.all(24.0),
                  child: Text('Payment History', style: AppStyles.h3),
                ),
                const Divider(height: 1),
                if (_bills.isEmpty)
                  Padding(
                    padding: const EdgeInsets.all(32.0),
                    child: Center(child: Text('No bills found', style: AppStyles.bodyMedium)),
                  )
                else
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: DataTable(
                      headingTextStyle: AppStyles.labelMedium,
                      dataTextStyle: AppStyles.bodyMedium,
                      columns: const [
                        DataColumn(label: Text('Month')),
                        DataColumn(label: Text('Description')),
                        DataColumn(label: Text('Amount')),
                        DataColumn(label: Text('Due Date')),
                        DataColumn(label: Text('Status')),
                        DataColumn(label: Text('Action')),
                      ],
                      rows: _bills.map((bill) {
                        final isPaid = bill['status'] == 'paid';
                        final dueDate = DateTime.tryParse(bill['due_date']);
                        return DataRow(
                          cells: [
                            DataCell(Text(bill['billing_month'], style: const TextStyle(fontWeight: FontWeight.bold))),
                            DataCell(Text(bill['description'] ?? 'Maintenance')),
                            DataCell(Text('₹${NumberFormat('#,##0').format(bill['amount'])}')),
                            DataCell(Text(dueDate != null ? DateFormat('MMM d, yyyy').format(dueDate) : '')),
                            DataCell(StatusBadge.fromString(bill['status'])),
                            DataCell(
                              isPaid
                                  ? OutlinedButton.icon(
                                      onPressed: () {}, // Download receipt logic
                                      icon: const Icon(Icons.download, size: 16),
                                      label: const Text('Receipt'),
                                      style: OutlinedButton.styleFrom(
                                        padding: const EdgeInsets.symmetric(horizontal: 12),
                                        minimumSize: const Size(0, 36),
                                      ),
                                    )
                                  : ElevatedButton.icon(
                                      onPressed: () => _handlePayBill(bill),
                                      icon: const Icon(Icons.credit_card, size: 16),
                                      label: const Text('Pay Now'),
                                      style: ElevatedButton.styleFrom(
                                        padding: const EdgeInsets.symmetric(horizontal: 12),
                                        minimumSize: const Size(0, 36),
                                      ),
                                    ),
                            ),
                          ],
                        );
                      }).toList(),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTransactionsTab() {
    final isDesktop = MediaQuery.of(context).size.width >= 768;
    
    final totalPaid = _transactions
        .where((t) => t['transaction_type'] == 'credit' && t['status'] == 'completed')
        .fold<num>(0, (sum, t) => sum + (t['amount'] ?? 0));
        
    final lastPaymentDate = _transactions.isNotEmpty ? DateTime.tryParse(_transactions.first['created_at']) : null;

    return SingleChildScrollView(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          MonthlySpendingChart(transactions: _transactions),
          const SizedBox(height: 24),
          Wrap(
            spacing: 16,
            runSpacing: 16,
            children: [
              SizedBox(
                width: isDesktop ? 300 : double.infinity,
                child: MetricCard(
                  title: 'Total Paid',
                  value: '₹${NumberFormat('#,##0').format(totalPaid)}',
                  subtitle: '',
                  icon: Icons.check_circle_outline,
                  color: AppColors.success,
                ),
              ),
              SizedBox(
                width: isDesktop ? 300 : double.infinity,
                child: MetricCard(
                  title: 'Transactions',
                  value: _transactions.length.toString(),
                  subtitle: '',
                  icon: Icons.history,
                  color: AppColors.primary,
                ),
              ),
              SizedBox(
                width: isDesktop ? 300 : double.infinity,
                child: MetricCard(
                  title: 'Last Payment',
                  value: lastPaymentDate != null ? DateFormat('MMM d').format(lastPaymentDate) : '—',
                  subtitle: lastPaymentDate != null ? DateFormat('yyyy').format(lastPaymentDate) : '',
                  icon: Icons.receipt_long,
                  color: AppColors.accent,
                ),
              ),
            ],
          ),
          const SizedBox(height: 24),
          Card(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Padding(
                  padding: const EdgeInsets.all(24.0),
                  child: Row(
                    children: [
                      const Icon(Icons.history),
                      const SizedBox(width: 8),
                      Text('All Transactions', style: AppStyles.h3),
                    ],
                  ),
                ),
                const Divider(height: 1),
                if (_transactions.isEmpty)
                  const EmptyState(
                    icon: Icons.history,
                    message: 'No transactions yet',
                    subMessage: 'Your payment history will appear here',
                  )
                else
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: DataTable(
                      headingTextStyle: AppStyles.labelMedium,
                      dataTextStyle: AppStyles.bodyMedium,
                      columns: const [
                        DataColumn(label: Text('Date & Time')),
                        DataColumn(label: Text('Description')),
                        DataColumn(label: Text('Reference')),
                        DataColumn(label: Text('Method')),
                        DataColumn(label: Text('Amount')),
                        DataColumn(label: Text('Status')),
                      ],
                      rows: _transactions.map((tx) {
                        final isCredit = tx['transaction_type'] == 'credit';
                        final date = DateTime.tryParse(tx['created_at']);
                        return DataRow(
                          cells: [
                            DataCell(Column(
                              mainAxisAlignment: MainAxisAlignment.center,
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(date != null ? DateFormat('MMM d, yyyy').format(date) : '', style: const TextStyle(fontWeight: FontWeight.bold)),
                                Text(date != null ? DateFormat('hh:mm a').format(date) : '', style: AppStyles.bodySmall.copyWith(color: Colors.grey)),
                              ],
                            )),
                            DataCell(Text(tx['description'] ?? 'Payment')),
                            DataCell(Text(tx['payment_reference'] ?? '—', style: const TextStyle(fontFamily: 'monospace'))),
                            DataCell(Badge(label: Text((tx['payment_method'] ?? 'N/A').toString().replaceAll('_', ' ')), backgroundColor: Colors.transparent, textColor: Theme.of(context).colorScheme.onSurface)),
                            DataCell(Text(
                              '${isCredit ? '+' : '−'}₹${NumberFormat('#,##0').format(tx['amount'])}',
                              style: TextStyle(color: isCredit ? AppColors.success : AppColors.destructive, fontWeight: FontWeight.bold),
                            )),
                            DataCell(StatusBadge.fromString(tx['status'])),
                          ],
                        );
                      }).toList(),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
