import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';

enum BadgeVariant {
  defaultVariant,
  secondary,
  destructive,
  success,
  warning,
  outline,
}

class StatusBadge extends StatelessWidget {
  final String text;
  final BadgeVariant variant;
  final IconData? icon;

  const StatusBadge({
    super.key,
    required this.text,
    this.variant = BadgeVariant.defaultVariant,
    this.icon,
  });

  factory StatusBadge.fromString(String status) {
    final lower = status.toLowerCase().trim();
    BadgeVariant variant = BadgeVariant.secondary;
    
    if (lower == 'paid' || lower == 'approved' || lower == 'success' || lower == 'resolved') {
      variant = BadgeVariant.success;
    } else if (lower == 'unpaid' || lower == 'rejected' || lower == 'urgent' || lower == 'high' || lower == 'overdue') {
      variant = BadgeVariant.destructive;
    } else if (lower == 'pending' || lower == 'in_progress' || lower == 'warning') {
      variant = BadgeVariant.warning;
    } else if (lower == 'admin') {
      variant = BadgeVariant.defaultVariant;
    }

    return StatusBadge(text: status.replaceAll('_', ' '), variant: variant);
  }

  @override
  Widget build(BuildContext context) {
    Color bgColor;
    Color fgColor;
    Border? border;

    switch (variant) {
      case BadgeVariant.defaultVariant:
        bgColor = Theme.of(context).primaryColor;
        fgColor = Colors.white;
        break;
      case BadgeVariant.secondary:
        bgColor = AppColors.mutedLight;
        fgColor = AppColors.foregroundLight;
        if (Theme.of(context).brightness == Brightness.dark) {
          bgColor = AppColors.mutedDark;
          fgColor = AppColors.foregroundDark;
        }
        break;
      case BadgeVariant.destructive:
        bgColor = AppColors.destructive.withOpacity(0.1);
        fgColor = AppColors.destructive;
        break;
      case BadgeVariant.success:
        bgColor = AppColors.success.withOpacity(0.1);
        fgColor = AppColors.success;
        break;
      case BadgeVariant.warning:
        bgColor = AppColors.warning.withOpacity(0.1);
        fgColor = AppColors.warning;
        break;
      case BadgeVariant.outline:
        bgColor = Colors.transparent;
        fgColor = Theme.of(context).colorScheme.onSurface;
        border = Border.all(color: Theme.of(context).dividerColor);
        break;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(12),
        border: border,
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: 12, color: fgColor),
            const SizedBox(width: 4),
          ],
          Text(
            text.toUpperCase(),
            style: AppStyles.labelSmall.copyWith(
              color: fgColor,
              fontSize: 10,
              fontWeight: FontWeight.w600,
              letterSpacing: 0.5,
            )
          ),
        ],
      ),
    );
  }
}
