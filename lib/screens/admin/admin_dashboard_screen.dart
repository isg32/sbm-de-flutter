import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:go_router/go_router.dart';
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
  int _unpaidBills = 0;
  int _pendingComplaints = 0;
  int _pendingBookings = 0;
  int _pendingParking = 0;
  num _societyBalance = 0;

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
      final billsFuture = supabase.from('bills').select('id').eq('status', 'unpaid');
      final complaintsFuture = supabase.from('complaints').select('id').inFilter('status', const ['pending', 'in_progress']);
      final bookingsFuture = supabase.from('bookings').select('id').eq('status', 'pending');
      final parkingFuture = supabase.from('parking_requests').select('id').eq('status', 'pending');
      final balanceFuture = supabase.from('society_account').select('balance').limit(1).maybeSingle();
      
      final List<Future<dynamic>> futures = [
        usersFuture, 
        flatsFuture, 
        billsFuture, 
        complaintsFuture, 
        bookingsFuture, 
        parkingFuture, 
        balanceFuture
      ];
      
      final results = await Future.wait(futures);
      
      if (mounted) {
        setState(() {
          _totalUsers = (results[0] as List).length;
          _totalFlats = (results[1] as List).length;
          _unpaidBills = (results[2] as List).length;
          _pendingComplaints = (results[3] as List).length;
          _pendingBookings = (results[4] as List).length;
          _pendingParking = (results[5] as List).length;
          
          final accountData = results[6] as Map<String, dynamic>?;
          _societyBalance = accountData?['balance'] ?? 0;
          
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
    final authState = ref.watch(authProvider);
    
    if (authState.loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (authState.userRole != UserRole.admin) {
      return Scaffold(
        appBar: AppBar(title: const Text('Access Denied')),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.lock_outline, size: 64, color: AppColors.destructive),
              const SizedBox(height: 16),
              Text('Access Denied', style: AppStyles.h2),
              const SizedBox(height: 8),
              const Text('You do not have permission to view this page.'),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () => context.go('/dashboard'),
                child: const Text('Go to User Dashboard'),
              ),
            ],
          ),
        ),
      );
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
                    title: 'Society Balance',
                    value: '₹${NumberFormat('#,##0').format(_societyBalance)}',
                    subtitle: 'Total Funds',
                    icon: Icons.account_balance_wallet_outlined,
                    color: AppColors.success,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 240 : double.infinity,
                  child: MetricCard(
                    title: 'Unpaid Bills',
                    value: _unpaidBills.toString(),
                    subtitle: 'Outstanding',
                    icon: Icons.receipt_outlined,
                    color: AppColors.destructive,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 240 : double.infinity,
                  child: MetricCard(
                    title: 'Open Complaints',
                    value: _pendingComplaints.toString(),
                    subtitle: 'Require attention',
                    icon: Icons.warning_amber_rounded,
                    color: AppColors.warning,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 240 : double.infinity,
                  child: MetricCard(
                    title: 'Total Users',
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
                    title: 'Pending Bookings',
                    value: _pendingBookings.toString(),
                    subtitle: 'Awaiting approval',
                    icon: Icons.calendar_today_outlined,
                    color: Theme.of(context).colorScheme.outline,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 240 : double.infinity,
                  child: MetricCard(
                    title: 'Parking Requests',
                    value: _pendingParking.toString(),
                    subtitle: 'New requests',
                    icon: Icons.directions_car_outlined,
                    color: Theme.of(context).colorScheme.outline,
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
