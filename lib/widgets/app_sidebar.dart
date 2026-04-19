import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/auth_provider.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';

class AppSidebar extends ConsumerWidget {
  final Widget child;
  
  const AppSidebar({super.key, required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authProvider);
    final isDesktop = MediaQuery.of(context).size.width >= 768;
    
    final currentPath = GoRouterState.of(context).uri.path;
    
    final userMenuItems = [
      _MenuItem('Dashboard', '/dashboard', Icons.dashboard_outlined),
      _MenuItem('Bills & Payments', '/bills', Icons.receipt_long_outlined),
      _MenuItem('Complaints', '/complaints', Icons.warning_amber_rounded),
      _MenuItem('Notice Board', '/notices', Icons.notifications_none_rounded),
      _MenuItem('Amenity Booking', '/bookings', Icons.calendar_today_outlined),
      _MenuItem('Parking Requests', '/parking', Icons.directions_car_outlined),
      _MenuItem('Visitor Log', '/visitors', Icons.people_outline),
      _MenuItem('Emergency Contacts', '/emergency', Icons.phone_outlined),
      _MenuItem('Documents', '/documents', Icons.description_outlined),
    ];
    
    final adminMenuItems = [
      _MenuItem('Admin Dashboard', '/admin', Icons.shield_outlined),
      _MenuItem('Manage Users', '/admin/users', Icons.manage_accounts_outlined),
      _MenuItem('Manage Flats', '/admin/flats', Icons.apartment_outlined),
      _MenuItem('Billing Engine', '/admin/billing', Icons.receipt_outlined),
      _MenuItem('Broadcast Notices', '/admin/notices', Icons.campaign_outlined),
      _MenuItem('Manage Complaints', '/admin/complaints', Icons.warning_outlined),
      _MenuItem('Approve Bookings', '/admin/bookings', Icons.event_available_outlined),
      _MenuItem('Parking Approvals', '/admin/parking', Icons.local_parking_outlined),
      _MenuItem('Finance & Ledger', '/admin/finance', Icons.account_balance_wallet_outlined),
      _MenuItem('Contact Messages', '/admin/messages', Icons.chat_bubble_outline),
    ];

    final allItems = [...userMenuItems];
    if (authState.userRole == UserRole.admin) {
      allItems.addAll(adminMenuItems);
    }
    
    int selectedIndex = allItems.indexWhere((item) => currentPath.startsWith(item.path));
    if (selectedIndex == -1) selectedIndex = 0;

    if (!isDesktop) {
      // Mobile Layout: Bottom Navigation or Drawer
      return PopScope(
        canPop: currentPath == '/dashboard',
        onPopInvokedWithResult: (didPop, result) {
          if (didPop) return;
          if (currentPath != '/dashboard') {
            context.go('/dashboard');
          }
        },
        child: Scaffold(
          appBar: AppBar(
            title: const Text('SBM-Phi'),
          ),
        drawer: Drawer(
          backgroundColor: Theme.of(context).navigationRailTheme.backgroundColor,
          child: SafeArea(
            child: Column(
              children: [
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          gradient: AppColors.secondaryGradient,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Icon(Icons.apartment, color: Colors.white),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('SBM-Phi', style: AppStyles.h4.copyWith(color: AppColors.sidebarForeground)),
                            Row(
                              children: [
                                Text(
                                  'Society Management', 
                                  style: AppStyles.bodySmall.copyWith(color: AppColors.sidebarForeground.withOpacity(0.6))
                                ),
                                if (authState.userRole != null) ...[
                                  const SizedBox(width: 4),
                                  Text(
                                    '• ${authState.userRole!.name.toUpperCase()}',
                                    style: AppStyles.labelSmall.copyWith(
                                      color: authState.userRole == UserRole.admin ? AppColors.success : AppColors.sidebarForeground.withOpacity(0.4),
                                      fontSize: 9,
                                    ),
                                  ),
                                ],
                              ],
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const Divider(color: Colors.white12),
                Expanded(
                  child: ListView(
                    padding: EdgeInsets.zero,
                    children: [
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        child: Text('MAIN MENU', style: AppStyles.labelSmall.copyWith(color: AppColors.sidebarForeground.withOpacity(0.5))),
                      ),
                      ...userMenuItems.map((item) => _buildDrawerItem(context, item, currentPath)),
                      if (authState.userRole == UserRole.admin) ...[
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8).copyWith(top: 16),
                          child: Text('ADMINISTRATION', style: AppStyles.labelSmall.copyWith(color: AppColors.sidebarForeground.withOpacity(0.5))),
                        ),
                        ...adminMenuItems.map((item) => _buildDrawerItem(context, item, currentPath)),
                      ],
                    ],
                  ),
                ),
                const Divider(color: Colors.white12),
                _buildDrawerItem(context, _MenuItem('Settings', '/settings', Icons.settings_outlined), currentPath),
                ListTile(
                  leading: const Icon(Icons.logout, color: AppColors.destructive),
                  title: const Text('Logout', style: TextStyle(color: AppColors.destructive)),
                  onTap: () => ref.read(authProvider.notifier).signOut(),
                ),
              ],
            ),
          ),
        ),
        body: child,
      ),
      );
    }

    return PopScope(
      canPop: currentPath == '/dashboard',
      onPopInvokedWithResult: (didPop, result) {
        if (didPop) return;
        if (currentPath != '/dashboard') {
          context.go('/dashboard');
        }
      },
      child: Scaffold(
        body: Row(
          children: [
          NavigationRail(
            extended: true,
            selectedIndex: selectedIndex,
            onDestinationSelected: (index) {
              context.go(allItems[index].path);
            },
            leading: Padding(
              padding: const EdgeInsets.all(16.0),
              child: Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      gradient: AppColors.secondaryGradient,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Icon(Icons.apartment, color: Colors.white),
                  ),
                  const SizedBox(width: 12),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('SBM-Phi', style: AppStyles.h4.copyWith(color: AppColors.sidebarForeground)),
                      Row(
                        children: [
                          Text(
                            'Society Management', 
                            style: AppStyles.bodySmall.copyWith(color: AppColors.sidebarForeground.withOpacity(0.6))
                          ),
                          if (authState.userRole != null) ...[
                            const SizedBox(width: 4),
                            Text(
                              '• ${authState.userRole!.name.toUpperCase()}',
                              style: AppStyles.labelSmall.copyWith(
                                color: authState.userRole == UserRole.admin ? AppColors.success : AppColors.sidebarForeground.withOpacity(0.4),
                                fontSize: 9,
                              ),
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ),
            trailing: Expanded(
              child: Align(
                alignment: Alignment.bottomLeft,
                child: Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Divider(color: Colors.white12),
                      ListTile(
                        leading: const Icon(Icons.settings_outlined, color: AppColors.sidebarForeground),
                        title: Text('Settings', style: AppStyles.labelMedium.copyWith(color: AppColors.sidebarForeground)),
                        onTap: () => context.go('/settings'),
                        contentPadding: EdgeInsets.zero,
                      ),
                      ListTile(
                        leading: const Icon(Icons.logout, color: AppColors.destructive),
                        title: Text('Logout', style: AppStyles.labelMedium.copyWith(color: AppColors.destructive)),
                        onTap: () => ref.read(authProvider.notifier).signOut(),
                        contentPadding: EdgeInsets.zero,
                      ),
                    ],
                  ),
                ),
              ),
            ),
            destinations: allItems.map((item) {
              return NavigationRailDestination(
                icon: Icon(item.icon),
                label: Text(item.title),
              );
            }).toList(),
          ),
          const VerticalDivider(thickness: 1, width: 1),
          Expanded(child: child),
        ],
      ),
      ),
    );
  }
  
  Widget _buildDrawerItem(BuildContext context, _MenuItem item, String currentPath) {
    final isSelected = currentPath.startsWith(item.path);
    return ListTile(
      selected: isSelected,
      selectedTileColor: AppColors.primary.withOpacity(0.1),
      leading: Icon(item.icon, color: isSelected ? AppColors.sidebarForeground : AppColors.sidebarForeground.withOpacity(0.7)),
      title: Text(item.title, style: AppStyles.labelMedium.copyWith(
        color: isSelected ? AppColors.sidebarForeground : AppColors.sidebarForeground.withOpacity(0.7)
      )),
      onTap: () {
        Navigator.pop(context); // close drawer
        context.go(item.path);
      },
    );
  }
}

class _MenuItem {
  final String title;
  final String path;
  final IconData icon;

  _MenuItem(this.title, this.path, this.icon);
}
