import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/empty_state.dart';
import '../../widgets/status_badge.dart';

class VisitorsScreen extends ConsumerStatefulWidget {
  const VisitorsScreen({super.key});

  @override
  ConsumerState<VisitorsScreen> createState() => _VisitorsScreenState();
}

class _VisitorsScreenState extends ConsumerState<VisitorsScreen> {
  List<dynamic> _visitors = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    Future.microtask(() => _fetchVisitors());
  }

  Future<void> _fetchVisitors() async {
    final flatId = ref.read(authProvider).flatId;
    if (flatId == null) {
      if (mounted) setState(() => _loading = false);
      return;
    }
    try {
      final data = await SupabaseService.client
          .from('visitor_logs')
          .select('*')
          .eq('flat_id', flatId)
          .order('expected_arrival', ascending: false);
      if (mounted) {
        setState(() {
          _visitors = data;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching visitors: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showPreApproveDialog() {
    showDialog(
      context: context,
      builder: (context) => _PreApproveVisitorDialog(onSuccess: _fetchVisitors),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Visitor Log'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16.0),
            child: ElevatedButton.icon(
              onPressed: _showPreApproveDialog,
              icon: const Icon(Icons.person_add_alt_1, size: 16),
              label: const Text('Pre-approve Visitor'),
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
                  Text('Manage your visitors and guests', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                  const SizedBox(height: 24),

                  Card(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Padding(
                          padding: const EdgeInsets.all(24.0),
                          child: Text('Recent Visitors', style: AppStyles.h3),
                        ),
                        const Divider(height: 1),
                        if (_visitors.isEmpty)
                          const EmptyState(
                            icon: Icons.people_outline,
                            message: 'No visitors yet',
                          )
                        else
                          SingleChildScrollView(
                            scrollDirection: Axis.horizontal,
                            child: DataTable(
                              headingTextStyle: AppStyles.labelMedium,
                              dataTextStyle: AppStyles.bodyMedium,
                              columns: const [
                                DataColumn(label: Text('Name')),
                                DataColumn(label: Text('Purpose')),
                                DataColumn(label: Text('Expected Arrival')),
                                DataColumn(label: Text('Status')),
                                DataColumn(label: Text('Entry Time')),
                                DataColumn(label: Text('Exit Time')),
                              ],
                              rows: _visitors.map((v) {
                                final expected = DateTime.tryParse(v['expected_arrival']);
                                final entry = v['entry_time'] != null ? DateTime.tryParse(v['entry_time']) : null;
                                final exit = v['exit_time'] != null ? DateTime.tryParse(v['exit_time']) : null;

                                return DataRow(
                                  cells: [
                                    DataCell(Text(v['visitor_name'], style: const TextStyle(fontWeight: FontWeight.bold))),
                                    DataCell(Text(v['purpose'] ?? '—')),
                                    DataCell(Text(expected != null ? DateFormat('MMM d, yyyy h:mm a').format(expected) : '—')),
                                    DataCell(StatusBadge.fromString(v['status'])),
                                    DataCell(Text(entry != null ? DateFormat('h:mm a').format(entry) : '—')),
                                    DataCell(Text(exit != null ? DateFormat('h:mm a').format(exit) : '—')),
                                  ],
                                );
                              }).toList(),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
    );
  }
}

class _PreApproveVisitorDialog extends ConsumerStatefulWidget {
  final VoidCallback onSuccess;
  const _PreApproveVisitorDialog({required this.onSuccess});

  @override
  ConsumerState<_PreApproveVisitorDialog> createState() => _PreApproveVisitorDialogState();
}

class _PreApproveVisitorDialogState extends ConsumerState<_PreApproveVisitorDialog> {
  final _nameController = TextEditingController();
  final _purposeController = TextEditingController();
  DateTime? _date;
  TimeOfDay? _time;
  bool _submitting = false;

  Future<void> _submit() async {
    final flatId = ref.read(authProvider).flatId;
    if (flatId == null || _date == null || _time == null || _nameController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please fill all required fields')));
      return;
    }

    setState(() => _submitting = true);

    try {
      final dateTime = DateTime(_date!.year, _date!.month, _date!.day, _time!.hour, _time!.minute);

      await SupabaseService.client.from('visitor_logs').insert({
        'flat_id': flatId,
        'visitor_name': _nameController.text.trim(),
        'purpose': _purposeController.text.trim().isEmpty ? null : _purposeController.text.trim(),
        'expected_arrival': dateTime.toIso8601String(),
        'status': 'expected',
      });

      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Visitor pre-approved')));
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
      title: const Text('Pre-approve Visitor'),
      content: SingleChildScrollView(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 400),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Visitor Name', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              TextField(
                controller: _nameController,
                decoration: const InputDecoration(hintText: 'e.g. John Doe'),
              ),
              const SizedBox(height: 16),
              Text('Purpose', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              TextField(
                controller: _purposeController,
                decoration: const InputDecoration(hintText: 'e.g. Delivery, Guest'),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Date', style: AppStyles.labelMedium),
                        const SizedBox(height: 8),
                        InkWell(
                          onTap: () async {
                            final date = await showDatePicker(
                              context: context,
                              initialDate: DateTime.now(),
                              firstDate: DateTime.now(),
                              lastDate: DateTime.now().add(const Duration(days: 30)),
                            );
                            if (date != null) setState(() => _date = date);
                          },
                          child: InputDecorator(
                            decoration: const InputDecoration(suffixIcon: Icon(Icons.calendar_today, size: 16)),
                            child: Text(_date != null ? DateFormat('MMM d, yyyy').format(_date!) : 'Select Date', style: AppStyles.bodyMedium),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Time', style: AppStyles.labelMedium),
                        const SizedBox(height: 8),
                        InkWell(
                          onTap: () async {
                            final time = await showTimePicker(context: context, initialTime: TimeOfDay.now());
                            if (time != null) setState(() => _time = time);
                          },
                          child: InputDecorator(
                            decoration: const InputDecoration(suffixIcon: Icon(Icons.access_time, size: 16)),
                            child: Text(_time != null ? _time!.format(context) : 'Select Time', style: AppStyles.bodyMedium),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _submitting ? null : _submit,
          child: _submitting ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Text('Pre-approve'),
        ),
      ],
    );
  }
}
