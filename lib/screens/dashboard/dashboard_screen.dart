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

class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  int _pendingBillsCount = 0;
  num _totalDue = 0;
  int _activeComplaintsCount = 0;
  int _upcomingBookingsCount = 0;
  List<dynamic> _recentNotices = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    Future.microtask(() => _fetchDashboardData());
  }

  Future<void> _fetchDashboardData() async {
    final flatId = ref.read(authProvider).flatId;
    final supabase = SupabaseService.client;

    try {
      final billsFuture = flatId != null
          ? supabase.from('bills').select('amount, status').eq('flat_id', flatId).neq('status', 'paid')
          : Future.value(List<dynamic>.empty());
      
      final complaintsFuture = supabase.from('complaints').select('id').inFilter('status', const ['pending', 'in_progress']);
      
      final today = DateTime.now().toIso8601String().split('T')[0];
      final bookingsFuture = supabase.from('bookings').select('id').eq('status', 'approved').gte('booking_date', today);
      
      final noticesFuture = supabase.from('notices').select('id, title, priority, created_at').order('created_at', ascending: false).limit(5);

      final results = await Future.wait([billsFuture, complaintsFuture, bookingsFuture, noticesFuture]);

      final bills = results[0] as List<dynamic>;
      final complaints = results[1] as List<dynamic>;
      final bookings = results[2] as List<dynamic>;
      final notices = results[3] as List<dynamic>;

      num totalDue = 0;
      for (var b in bills) {
        totalDue += b['amount'] ?? 0;
      }

      if (mounted) {
        setState(() {
          _pendingBillsCount = bills.length;
          _totalDue = totalDue;
          _activeComplaintsCount = complaints.length;
          _upcomingBookingsCount = bookings.length;
          _recentNotices = notices;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching dashboard: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);
    final userName = authState.profile?['full_name']?.split(' ').first ?? 'User';

    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }

    final isDesktop = MediaQuery.of(context).size.width >= 768;

    return Scaffold(
      appBar: !isDesktop ? null : AppBar(
        title: const Text('Dashboard'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Welcome back, $userName!',
              style: AppStyles.h2,
            ),
            const SizedBox(height: 4),
            Text(
              "Here's what's happening in your society",
              style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6)),
            ),
            const SizedBox(height: 24),

            if (authState.flatId == null) ...[
              Card(
                color: AppColors.warning.withOpacity(0.1),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10),
                  side: const BorderSide(color: AppColors.warning),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Row(
                    children: [
                      const Icon(Icons.access_time_rounded, color: AppColors.warning, size: 32),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('No flat assigned', style: AppStyles.labelLarge),
                            Text(
                              'Contact your society admin to get your flat assigned.',
                              style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7)),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),
            ],
            
            if (authState.userRole == UserRole.admin) ...[
              Card(
                color: AppColors.primary.withOpacity(0.1),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10),
                  side: const BorderSide(color: AppColors.primary),
                ),
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Row(
                    children: [
                      const Icon(Icons.shield_outlined, color: AppColors.primary, size: 32),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('Admin Access', style: AppStyles.labelLarge),
                            Text(
                              'You have administrative privileges. Access the management tools below.',
                              style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.7)),
                            ),
                          ],
                        ),
                      ),
                      ElevatedButton(
                        onPressed: () => context.go('/admin'),
                        child: const Text('Admin Portal'),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),
            ],

            // Metrics
            Wrap(
              spacing: 16,
              runSpacing: 16,
              children: [
                SizedBox(
                  width: isDesktop ? 300 : double.infinity,
                  child: MetricCard(
                    title: 'Pending Bills',
                    value: _pendingBillsCount.toString(),
                    subtitle: '₹${NumberFormat('#,##0').format(_totalDue)} due',
                    icon: Icons.receipt_long,
                    color: AppColors.destructive,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 300 : double.infinity,
                  child: MetricCard(
                    title: 'Active Complaints',
                    value: _activeComplaintsCount.toString(),
                    subtitle: 'In progress',
                    icon: Icons.warning_amber_rounded,
                    color: AppColors.warning,
                  ),
                ),
                SizedBox(
                  width: isDesktop ? 300 : double.infinity,
                  child: MetricCard(
                    title: 'Upcoming Bookings',
                    value: _upcomingBookingsCount.toString(),
                    subtitle: 'Approved',
                    icon: Icons.calendar_month_outlined,
                    color: AppColors.secondary,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Two columns layout for desktop, single for mobile
            LayoutBuilder(builder: (context, constraints) {
              if (constraints.maxWidth >= 800) {
                return Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(child: _buildRecentNotices()),
                    const SizedBox(width: 24),
                    Expanded(child: _buildQuickActions()),
                  ],
                );
              }
              return Column(
                children: [
                  _buildRecentNotices(),
                  const SizedBox(height: 24),
                  _buildQuickActions(),
                ],
              );
            }),
          ],
        ),
      ),
    );
  }

  Widget _buildRecentNotices() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Recent Notices', style: AppStyles.h3),
                TextButton(
                  onPressed: () => context.go('/notices'),
                  child: const Text('View All'),
                ),
              ],
            ),
            const SizedBox(height: 16),
            if (_recentNotices.isEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 32),
                child: Center(
                  child: Text(
                    'No notices yet',
                    style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.5)),
                  ),
                ),
              )
            else
              ListView.separated(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: _recentNotices.length,
                separatorBuilder: (context, index) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final notice = _recentNotices[index];
                  final date = DateTime.tryParse(notice['created_at']);
                  return Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.onSurface.withOpacity(0.05),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Padding(
                          padding: EdgeInsets.only(top: 2),
                          child: Icon(Icons.notifications, color: AppColors.primary, size: 16),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(notice['title'], style: AppStyles.labelMedium, maxLines: 1, overflow: TextOverflow.ellipsis),
                              if (date != null)
                                Text(
                                  DateFormat('MMM d, yyyy').format(date),
                                  style: AppStyles.bodySmall.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6)),
                                ),
                            ],
                          ),
                        ),
                        StatusBadge.fromString(notice['priority'] ?? 'normal'),
                      ],
                    ),
                  );
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickActions() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Quick Actions', style: AppStyles.h3),
            const SizedBox(height: 16),
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              childAspectRatio: 2.5,
              children: [
                _QuickActionButton(
                  icon: Icons.receipt_long,
                  label: 'Pay Bills',
                  onTap: () => context.go('/bills'),
                ),
                _QuickActionButton(
                  icon: Icons.warning_amber_rounded,
                  label: 'Raise Complaint',
                  onTap: () => context.go('/complaints'),
                ),
                _QuickActionButton(
                  icon: Icons.calendar_month_outlined,
                  label: 'Book Amenity',
                  onTap: () => context.go('/bookings'),
                ),
                _QuickActionButton(
                  icon: Icons.directions_car_outlined,
                  label: 'Parking Request',
                  onTap: () => context.go('/parking'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _QuickActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _QuickActionButton({required this.icon, required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: onTap,
      style: OutlinedButton.styleFrom(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, size: 20),
          const SizedBox(width: 8),
          Expanded(child: Text(label, textAlign: TextAlign.center, maxLines: 1, overflow: TextOverflow.ellipsis)),
        ],
      ),
    );
  }
}
