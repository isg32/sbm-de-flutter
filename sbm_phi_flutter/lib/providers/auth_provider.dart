import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../core/supabase/supabase_client.dart';

enum UserRole { admin, user }

class AuthState {
  final User? user;
  final Session? session;
  final UserRole? userRole;
  final String? flatId;
  final Map<String, dynamic>? profile;
  final bool loading;

  AuthState({
    this.user,
    this.session,
    this.userRole,
    this.flatId,
    this.profile,
    this.loading = true,
  });

  AuthState copyWith({
    User? user,
    Session? session,
    UserRole? userRole,
    String? flatId,
    Map<String, dynamic>? profile,
    bool? loading,
  }) {
    return AuthState(
      user: user ?? this.user,
      session: session ?? this.session,
      userRole: userRole ?? this.userRole,
      flatId: flatId ?? this.flatId,
      profile: profile ?? this.profile,
      loading: loading ?? this.loading,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  AuthNotifier() : super(AuthState()) {
    _initialize();
  }

  final _supabase = SupabaseService.client;

  void _initialize() {
    // Fallback in case onAuthStateChange is delayed or doesn't fire on resume
    Future.delayed(const Duration(milliseconds: 1000), () {
      if (mounted && state.loading) {
        final session = _supabase.auth.currentSession;
        if (session?.user != null) {
          _fetchUserData(session!.user.id, session);
        } else {
          state = AuthState(loading: false);
        }
      }
    });

    _supabase.auth.onAuthStateChange.listen((data) {
      if (!mounted) return;
      final Session? session = data.session;
      final User? user = session?.user;

      if (user != null) {
        _fetchUserData(user.id, session);
      } else {
        state = AuthState(loading: false);
      }
    });
  }

  Future<void> _fetchUserData(String userId, Session? session) async {
    try {
      final profileFuture = _supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
      final roleFuture = _supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle();
      final flatFuture = _supabase.from('flats').select('id').eq('user_id', userId).maybeSingle();

      // Add a timeout to prevent hanging forever
      final results = await Future.wait([profileFuture, roleFuture, flatFuture])
          .timeout(const Duration(seconds: 10));

      final profileResult = results[0];
      final roleResult = results[1];
      final flatResult = results[2];

      UserRole? role;
      if (roleResult != null && roleResult['role'] != null) {
        role = roleResult['role'] == 'admin' ? UserRole.admin : UserRole.user;
      }

      if (mounted) {
        state = AuthState(
          user: _supabase.auth.currentUser,
          session: session,
          profile: profileResult,
          userRole: role,
          flatId: flatResult?['id'],
          loading: false,
        );
      }
    } catch (e) {
      print('Error fetching user data: $e');
      if (mounted) {
        state = AuthState(
          user: _supabase.auth.currentUser,
          session: session,
          loading: false,
        );
      }
    }
  }

  Future<void> signIn(String email, String password) async {
    await _supabase.auth.signInWithPassword(email: email, password: password);
  }

  Future<void> signUp(String email, String password, String fullName) async {
    await _supabase.auth.signUp(
      email: email,
      password: password,
      data: {'full_name': fullName},
    );
  }

  Future<void> signOut() async {
    await _supabase.auth.signOut();
  }
}

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier();
});
