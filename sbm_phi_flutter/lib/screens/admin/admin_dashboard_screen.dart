import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/metric_card.dart';

class AdminDashboardScreen extends ConsumerStatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  ConsumerState<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends ConsumerState<AdminDashboardScreen> {
  bool _loading = true;
  
  int _totalUsers = 0;
  int _totalFlats = 0;
  num _totalCollected = 0;
  int _pendingComplaints = 0;

  @override
  void initState() {
    super.initState();
    Future.microtask(() => _fetchAdminData());
  }

  Future<void> _fetchAdminData() async {
    final supabase = SupabaseService.client;
    
    try {
      final usersFuture = supabase.from('profiles').select('id');
      final flatsFuture = supabase.from('flats').select('id');
      final ledgerFuture = supabase.from('ledger').select('amount').eq('transaction_type', 'credit').eq('status', 'completed');
      final complaintsFuture = supabase.from('complaints').select('id').inFilter('status', const ['pending', 'in_progress']);
      
      final results = await Future.wait<dynamic>([usersFuture, flatsFuture, ledgerFuture, complaintsFuture]);
      
      final usersResponse = results[0] as List<dynamic>;
      final flatsResponse = results[1] as List<dynamic>;
      final ledgerResponse = results[2] as List<dynamic>;
      final complaintsResponse = results[3] as List<dynamic>;

      num totalCollected = 0;
      for (var tx in ledgerResponse) {
        totalCollected += tx['amount'] ?? 0;
      }

      if (mounted) {
        setState(() {
          _totalUsers = usersResponse.length;
          _totalFlats = flatsResponse.length;
          _totalCollected = totalCollected;
          _pendingComplaints = complaintsResponse.length;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching admin dashboard: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }

    final isDesktop = MediaQuery.of(context).size.width >= 768;

    return Scaffold(
      appBar: AppBar(title: const Text('Admin Dashboard')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Society Overview', style: AppStyles.h2),
            const SizedBox(height: 4),
            Text('Key metrics and status at a glance', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
            const SizedBox(height: 24),

            Wrap(
              spacing: 16,
              runSpacing: 16,
              children: [
                SizedBox(
                  width: isDesktop ? 240 : double.infinity,
                  child: MetricCard(
                    title: 'Total Collections',
                    value: '₹${NumberFormat('#,##0').format(_totalCollected)}',
                    subtitle: 'Lifetime',
                    icon: Icons.account_balance_wallet_outlined,
                    color: AppColors.success,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 240 : double.infinity,
                  child: MetricCard(
                    title: 'Registered Users',
                    value: _totalUsers.toString(),
                    subtitle: 'Active accounts',
                    icon: Icons.people_outline,
                    color: AppColors.primary,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 240 : double.infinity,
                  child: MetricCard(
                    title: 'Total Flats',
                    value: _totalFlats.toString(),
                    subtitle: 'In society',
                    icon: Icons.apartment_outlined,
                    color: AppColors.secondary,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 240 : double.infinity,
                  child: MetricCard(
                    title: 'Pending Complaints',
                    value: _pendingComplaints.toString(),
                    subtitle: 'Require attention',
                    icon: Icons.warning_amber_rounded,
                    color: AppColors.warning,
                  ),
                ),
              ],
            ),
            
            const SizedBox(height: 32),
            
            // Placeholder for quick admin actions or charts
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Quick Actions', style: AppStyles.h3),
                    const SizedBox(height: 16),
                    Text('Use the sidebar to navigate to specific admin modules like Billing Engine, Flat Management, and more.', style: AppStyles.bodyMedium),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
