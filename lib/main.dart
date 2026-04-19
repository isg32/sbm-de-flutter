import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/supabase/supabase_client.dart';
import 'core/permissions/permission_service.dart';
import 'app.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  await SupabaseService.initialize();
  await PermissionService.requestInitialPermissions();
  
  runApp(
    const ProviderScope(
      child: App(),
    ),
  );
}
