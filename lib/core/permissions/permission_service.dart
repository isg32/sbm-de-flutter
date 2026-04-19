import 'package:permission_handler/permission_handler.dart';
import 'package:flutter/foundation.dart';

class PermissionService {
  static Future<void> requestInitialPermissions() async {
    // List of permissions to request on startup
    final permissions = [
      Permission.camera,
      Permission.storage,
    ];

    // For Android 13+ (API 33+), we should also request media permissions
    // Note: permission_handler handles the mapping internally for some of these,
    // but being explicit is often better.
    
    Map<Permission, PermissionStatus> statuses = await permissions.request();
    
    if (kDebugMode) {
      statuses.forEach((permission, status) {
        print('${permission.toString()}: ${status.toString()}');
      });
    }
  }
}
