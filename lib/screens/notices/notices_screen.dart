import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/empty_state.dart';
import '../../widgets/status_badge.dart';

class NoticesScreen extends StatefulWidget {
  const NoticesScreen({super.key});

  @override
  State<NoticesScreen> createState() => _NoticesScreenState();
}

class _NoticesScreenState extends State<NoticesScreen> {
  List<dynamic> _notices = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    Future.microtask(() => _fetchNotices());
  }

  Future<void> _fetchNotices() async {
    try {
      final data = await SupabaseService.client
          .from('notices')
          .select('*')
          .order('created_at', ascending: false);
      if (mounted) {
        setState(() {
          _notices = data;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching notices: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notice Board')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Important announcements and updates', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                  const SizedBox(height: 24),

                  if (_notices.isEmpty)
                    const EmptyState(
                      icon: Icons.notifications_none_rounded,
                      message: 'No notices available',
                    )
                  else
                    ListView.separated(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: _notices.length,
                      separatorBuilder: (context, index) => const SizedBox(height: 16),
                      itemBuilder: (context, index) {
                        final notice = _notices[index];
                        final date = DateTime.tryParse(notice['created_at']);
                        return Card(
                          child: Padding(
                            padding: const EdgeInsets.all(24.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Expanded(
                                      child: Text(notice['title'], style: AppStyles.h3),
                                    ),
                                    const SizedBox(width: 16),
                                    StatusBadge.fromString(notice['priority'] ?? 'normal'),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  date != null ? DateFormat('MMMM d, yyyy').format(date) : '',
                                  style: AppStyles.bodySmall.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.5)),
                                ),
                                const SizedBox(height: 16),
                                Text(notice['content'], style: AppStyles.bodyMedium),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                ],
              ),
            ),
    );
  }
}
