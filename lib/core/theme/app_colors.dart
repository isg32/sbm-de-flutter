import 'package:flutter/material.dart';

class AppColors {
  // SBM-Phi Design System - Professional Navy Theme
  static const Color primary = Color(0xFF2B5CC8); // 220 70% 45% (navy blue)
  static const Color primaryLight = Color(0xFF4A7CEB);
  static const Color primaryDark = Color(0xFF1E4399);
  
  static const Color secondary = Color(0xFF3AA8A0); // 180 45% 45% (teal)
  static const Color accent = Color(0xFFF59E0B); // 38 92% 50% (amber)
  
  static const Color destructive = Color(0xFFEF4444); // 0 84% 60%
  static const Color success = Color(0xFF16A34A); // 142 76% 36%
  static const Color warning = Color(0xFFF59E0B); // 38 92% 50%

  // Light Theme Colors
  static const Color backgroundLight = Color(0xFFF8FAFC); // 220 25% 97%
  static const Color foregroundLight = Color(0xFF0F172A); // 222 47% 11%
  static const Color cardLight = Colors.white;
  static const Color borderLight = Color(0xFFE2E8F0); // 220 20% 88%
  static const Color mutedLight = Color(0xFFF1F5F9); // 220 20% 92%
  static const Color mutedForegroundLight = Color(0xFF64748B); // 220 15% 45%

  // Dark Theme Colors
  static const Color backgroundDark = Color(0xFF0B1120); // 222 47% 8%
  static const Color foregroundDark = Color(0xFFF1F5F9); // 220 20% 95%
  static const Color cardDark = Color(0xFF0F172A); // 222 47% 11%
  static const Color borderDark = Color(0xFF1E293B); // 220 30% 20%
  static const Color mutedDark = Color(0xFF1E293B); // 220 30% 18%
  static const Color mutedForegroundDark = Color(0xFF94A3B8); // 220 15% 55%

  // Sidebar colors
  static const Color sidebarBackgroundDark = Color(0xFF080D18);
  static const Color sidebarBackgroundLight = Color(0xFF0F172A);
  static const Color sidebarForeground = Color(0xFFE2E8F0);
  
  // Custom Gradients
  static const LinearGradient primaryGradient = LinearGradient(
    colors: [Color(0xFF2B5CC8), Color(0xFF1A3B84)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );
  
  static const LinearGradient secondaryGradient = LinearGradient(
    colors: [Color(0xFF3AA8A0), Color(0xFF26736D)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );
}
