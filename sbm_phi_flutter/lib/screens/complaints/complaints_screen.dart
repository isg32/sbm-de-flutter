import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/empty_state.dart';
import '../../widgets/status_badge.dart';

class ComplaintsScreen extends ConsumerStatefulWidget {
  const ComplaintsScreen({super.key});

  @override
  ConsumerState<ComplaintsScreen> createState() => _ComplaintsScreenState();
}

class _ComplaintsScreenState extends ConsumerState<ComplaintsScreen> {
  List<dynamic> _complaints = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    Future.microtask(() => _fetchComplaints());
  }

  Future<void> _fetchComplaints() async {
    try {
      final data = await SupabaseService.client
          .from('complaints')
          .select('*')
          .order('created_at', ascending: false);
      if (mounted) {
        setState(() {
          _complaints = data;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching complaints: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showRaiseComplaintDialog() {
    showDialog(
      context: context,
      builder: (context) => _RaiseComplaintDialog(onSuccess: _fetchComplaints),
    );
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Complaints'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16.0),
            child: ElevatedButton.icon(
              onPressed: authState.flatId != null ? _showRaiseComplaintDialog : null,
              icon: const Icon(Icons.add, size: 16),
              label: const Text('Raise Complaint'),
            ),
          )
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Track and manage your complaints', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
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
                            const Icon(Icons.access_time_rounded, color: AppColors.warning),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Text(
                                'Contact your admin to get a flat assigned before raising complaints.',
                                style: AppStyles.bodyMedium,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),
                  ],

                  if (_complaints.isEmpty)
                    const EmptyState(
                      icon: Icons.warning_amber_rounded,
                      message: 'No complaints yet',
                    )
                  else
                    ListView.separated(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: _complaints.length,
                      separatorBuilder: (context, index) => const SizedBox(height: 16),
                      itemBuilder: (context, index) {
                        final complaint = _complaints[index];
                        final date = DateTime.tryParse(complaint['created_at']);
                        return Card(
                          child: Padding(
                            padding: const EdgeInsets.all(24.0),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(complaint['subject'], style: AppStyles.h4),
                                          const SizedBox(height: 4),
                                          Text(
                                            date != null ? DateFormat('MMM d, yyyy \'at\' h:mm a').format(date) : '',
                                            style: AppStyles.bodySmall.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6)),
                                          ),
                                        ],
                                      ),
                                    ),
                                    Wrap(
                                      spacing: 8,
                                      runSpacing: 8,
                                      alignment: WrapAlignment.end,
                                      children: [
                                        StatusBadge(text: complaint['category'], variant: BadgeVariant.secondary),
                                        StatusBadge.fromString(complaint['status']),
                                      ],
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 16),
                                Text(complaint['description'], style: AppStyles.bodyMedium),
                                if (complaint['admin_response'] != null) ...[
                                  const SizedBox(height: 16),
                                  Container(
                                    padding: const EdgeInsets.all(16),
                                    decoration: BoxDecoration(
                                      color: Theme.of(context).colorScheme.onSurface.withOpacity(0.05),
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text('Admin Response:', style: AppStyles.labelMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                                        const SizedBox(height: 4),
                                        Text(complaint['admin_response'], style: AppStyles.bodyMedium),
                                      ],
                                    ),
                                  ),
                                ]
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

class _RaiseComplaintDialog extends ConsumerStatefulWidget {
  final VoidCallback onSuccess;
  const _RaiseComplaintDialog({required this.onSuccess});

  @override
  ConsumerState<_RaiseComplaintDialog> createState() => _RaiseComplaintDialogState();
}

class _RaiseComplaintDialogState extends ConsumerState<_RaiseComplaintDialog> {
  final _subjectController = TextEditingController();
  final _descController = TextEditingController();
  String _category = 'general';
  bool _submitting = false;

  final categories = [
    {'value': 'maintenance', 'label': 'Maintenance'},
    {'value': 'security', 'label': 'Security'},
    {'value': 'cleanliness', 'label': 'Cleanliness'},
    {'value': 'noise', 'label': 'Noise'},
    {'value': 'parking', 'label': 'Parking'},
    {'value': 'general', 'label': 'General'},
  ];

  Future<void> _submit() async {
    final authState = ref.read(authProvider);
    if (authState.user == null || authState.flatId == null) return;

    if (_subjectController.text.trim().isEmpty || _descController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please fill all fields')));
      return;
    }

    setState(() => _submitting = true);

    try {
      await SupabaseService.client.from('complaints').insert({
        'user_id': authState.user!.id,
        'flat_id': authState.flatId,
        'subject': _subjectController.text.trim(),
        'description': _descController.text.trim(),
        'category': _category,
      });

      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Complaint submitted successfully')));
        widget.onSuccess();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
        setState(() => _submitting = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Raise a New Complaint'),
      content: SingleChildScrollView(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 400),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Submit your complaint and we\'ll address it promptly', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
              const SizedBox(height: 24),
              Text('Category', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                value: _category,
                decoration: const InputDecoration(),
                items: categories.map((c) => DropdownMenuItem(value: c['value'], child: Text(c['label']!))).toList(),
                onChanged: (v) => setState(() => _category = v!),
              ),
              const SizedBox(height: 16),
              Text('Subject', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              TextField(
                controller: _subjectController,
                decoration: const InputDecoration(hintText: 'Brief description of the issue'),
              ),
              const SizedBox(height: 16),
              Text('Description', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              TextField(
                controller: _descController,
                maxLines: 4,
                decoration: const InputDecoration(hintText: 'Provide detailed information...'),
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _submitting ? null : _submit,
          child: _submitting ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Text('Submit Complaint'),
        ),
      ],
    );
  }
}
