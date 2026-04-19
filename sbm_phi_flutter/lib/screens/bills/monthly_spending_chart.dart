import 'package:flutter/material.dart';
import 'package:fl_chart/fl_chart.dart';
import 'package:intl/intl.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_theme.dart';
import '../../models/models.dart';

class MonthlySpendingChart extends StatelessWidget {
  final List<dynamic> transactions; // Simple dynamic map list from supabase

  const MonthlySpendingChart({super.key, required this.transactions});

  @override
  Widget build(BuildContext context) {
    if (transactions.isEmpty) return const SizedBox.shrink();

    // Group by month
    final Map<String, double> monthlyData = {};
    for (var i = 5; i >= 0; i--) {
      final date = DateTime.now().subtract(Duration(days: i * 30));
      monthlyData[DateFormat('MMM').format(date)] = 0;
    }

    for (var tx in transactions) {
      if (tx['transaction_type'] == 'credit' && tx['status'] == 'completed') {
        final date = DateTime.tryParse(tx['created_at']);
        if (date != null) {
          final monthStr = DateFormat('MMM').format(date);
          if (monthlyData.containsKey(monthStr)) {
            monthlyData[monthStr] = (monthlyData[monthStr] ?? 0) + (tx['amount'] as num).toDouble();
          }
        }
      }
    }

    final maxVal = monthlyData.values.isEmpty ? 100.0 : monthlyData.values.reduce((a, b) => a > b ? a : b);
    final maxY = maxVal == 0 ? 100.0 : maxVal * 1.2;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Monthly Spending', style: AppStyles.h3),
            const SizedBox(height: 24),
            SizedBox(
              height: 200,
              child: BarChart(
                BarChartData(
                  alignment: BarChartAlignment.spaceAround,
                  maxY: maxY,
                  barTouchData: BarTouchData(enabled: false),
                  titlesData: FlTitlesData(
                    show: true,
                    bottomTitles: AxisTitles(
                      sideTitles: SideTitles(
                        showTitles: true,
                        getTitlesWidget: (value, meta) {
                          if (value < 0 || value >= monthlyData.length) return const SizedBox.shrink();
                          return Padding(
                            padding: const EdgeInsets.only(top: 8.0),
                            child: Text(
                              monthlyData.keys.elementAt(value.toInt()),
                              style: AppStyles.labelSmall.copyWith(
                                color: Theme.of(context).colorScheme.onSurface.withOpacity(0.5),
                              ),
                            ),
                          );
                        },
                      ),
                    ),
                    leftTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                    topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                    rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  ),
                  gridData: const FlGridData(show: false),
                  borderData: FlBorderData(show: false),
                  barGroups: monthlyData.entries.map((e) {
                    final index = monthlyData.keys.toList().indexOf(e.key);
                    return BarChartGroupData(
                      x: index,
                      barRods: [
                        BarChartRodData(
                          toY: e.value,
                          color: AppColors.primary,
                          width: 24,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ],
                    );
                  }).toList(),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
