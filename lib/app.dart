import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'core/theme/app_theme.dart';
import 'providers/auth_provider.dart';
import 'screens/auth/auth_screen.dart';
import 'widgets/app_sidebar.dart';
import 'screens/dashboard/dashboard_screen.dart';
import 'screens/bills/bills_screen.dart';
import 'screens/complaints/complaints_screen.dart';
import 'screens/bookings/bookings_screen.dart';
import 'screens/notices/notices_screen.dart';
import 'screens/parking/parking_screen.dart';
import 'screens/visitors/visitors_screen.dart';
import 'screens/emergency/emergency_screen.dart';
import 'screens/documents/documents_screen.dart';
import 'screens/settings/settings_screen.dart';
import 'screens/payment/payment_gateway_screen.dart';
import 'screens/admin/admin_dashboard_screen.dart';
import 'screens/admin/admin_users_screen.dart';
import 'screens/admin/admin_flats_screen.dart';
import 'screens/admin/admin_billing_screen.dart';
import 'screens/admin/admin_notices_screen.dart';
import 'screens/admin/admin_complaints_screen.dart';
import 'screens/admin/admin_bookings_screen.dart';
import 'screens/admin/admin_parking_screen.dart';
import 'screens/admin/admin_finance_screen.dart';
import 'screens/admin/admin_messages_screen.dart';

// Placeholder screens until we create them
class PlaceholderScreen extends StatelessWidget {
  final String title;
  const PlaceholderScreen({super.key, required this.title});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      body: Center(child: Text(title)),
    );
  }
}

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authProvider);

  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      if (authState.loading) return null;

      final isAuthRoute = state.uri.path == '/auth';
      final isRootRoute = state.uri.path == '/';
      final isLoggedIn = authState.user != null;

      if (!isLoggedIn && !isAuthRoute) {
        return '/auth';
      }

      if (isLoggedIn && (isAuthRoute || isRootRoute)) {
        if (authState.userRole == UserRole.admin) {
          return '/admin';
        }
        return '/dashboard';
      }

      return null;
    },
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => const Scaffold(
          body: Center(child: CircularProgressIndicator()),
        ),
      ),
      GoRoute(
        path: '/auth',
        builder: (context, state) => const AuthScreen(),
      ),
      GoRoute(
        path: '/pay',
        builder: (context, state) {
          final billId = state.uri.queryParameters['billId'] ?? '';
          final amount = state.uri.queryParameters['amount'] ?? '0';
          final description = state.uri.queryParameters['description'] ?? '';
          return PaymentGatewayScreen(
            billId: billId,
            amount: amount,
            description: description,
          );
        },
      ),
      ShellRoute(
        builder: (context, state, child) {
          return AppSidebar(child: child);
        },
        routes: [
          GoRoute(
            path: '/dashboard',
            builder: (context, state) => const DashboardScreen(),
          ),
          GoRoute(
            path: '/bills',
            builder: (context, state) => const BillsScreen(),
          ),
          GoRoute(
            path: '/complaints',
            builder: (context, state) => const ComplaintsScreen(),
          ),
          GoRoute(
            path: '/notices',
            builder: (context, state) => const NoticesScreen(),
          ),
          GoRoute(
            path: '/bookings',
            builder: (context, state) => const BookingsScreen(),
          ),
          GoRoute(
            path: '/parking',
            builder: (context, state) => const ParkingScreen(),
          ),
          GoRoute(
            path: '/visitors',
            builder: (context, state) => const VisitorsScreen(),
          ),
          GoRoute(
            path: '/emergency',
            builder: (context, state) => const EmergencyScreen(),
          ),
          GoRoute(
            path: '/documents',
            builder: (context, state) => const DocumentsScreen(),
          ),
          GoRoute(
            path: '/settings',
            builder: (context, state) => const SettingsScreen(),
          ),
          // Admin routes
          GoRoute(
            path: '/admin',
            builder: (context, state) => const AdminDashboardScreen(),
          ),
          GoRoute(
            path: '/admin/users',
            builder: (context, state) => const AdminUsersScreen(),
          ),
          GoRoute(
            path: '/admin/flats',
            builder: (context, state) => const AdminFlatsScreen(),
          ),
          GoRoute(
            path: '/admin/billing',
            builder: (context, state) => const AdminBillingScreen(),
          ),
          GoRoute(
            path: '/admin/notices',
            builder: (context, state) => const AdminNoticesScreen(),
          ),
          GoRoute(
            path: '/admin/complaints',
            builder: (context, state) => const AdminComplaintsScreen(),
          ),
          GoRoute(
            path: '/admin/bookings',
            builder: (context, state) => const AdminBookingsScreen(),
          ),
          GoRoute(
            path: '/admin/parking',
            builder: (context, state) => const AdminParkingScreen(),
          ),
          GoRoute(
            path: '/admin/finance',
            builder: (context, state) => const AdminFinanceScreen(),
          ),
          GoRoute(
            path: '/admin/messages',
            builder: (context, state) => const AdminMessagesScreen(),
          ),
        ],
      ),
    ],
  );
});

class App extends ConsumerWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    
    return MaterialApp.router(
      title: 'SBM-Phi Society Management',
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.system,
      routerConfig: router,
    );
  }
}
