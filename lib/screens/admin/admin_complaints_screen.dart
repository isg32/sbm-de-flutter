import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/status_badge.dart';

class AdminComplaintsScreen extends ConsumerStatefulWidget {
  const AdminComplaintsScreen({super.key});

  @override
  ConsumerState<AdminComplaintsScreen> createState() => _AdminComplaintsScreenState();
}

class _AdminComplaintsScreenState extends ConsumerState<AdminComplaintsScreen> {
  List<dynamic> _complaints = [];
  bool _loading = true;
  String _filter = 'all';

  @override
  void initState() {
    super.initState();
    _fetchComplaints();
  }

  Future<void> _fetchComplaints() async {
    final supabase = SupabaseService.client;
    try {
      final response = await supabase.from('complaints').select('*, flats(flat_number, wings(name))').order('created_at', ascending: false);
      
      final userIds = response.map((c) => c['user_id']).toList();
      Map<String, String> profilesMap = {};
      if (userIds.isNotEmpty) {
        final profiles = await supabase.from('profiles').select('id, full_name').inFilter('id', userIds);
        for (var p in profiles) {
          profilesMap[p['id']] = p['full_name'];
        }
      }

      final enriched = response.map((c) => {
        ...c,
        'resident_name': profilesMap[c['user_id']] ?? 'Unknown',
      }).toList();

      if (mounted) {
        setState(() {
          _complaints = enriched;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching complaints: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showComplaintDetails(Map<String, dynamic> complaint) {
    showDialog(
      context: context,
      builder: (context) => _ComplaintDetailsDialog(
        complaint: complaint,
        onSuccess: _fetchComplaints,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _complaints.where((c) {
      if (_filter == 'all') return true;
      if (_filter == 'resolved') return c['status'] == 'resolved' || c['status'] == 'closed';
      return c['status'] == _filter;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Manage Complaints')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        _FilterChip(label: 'All', count: _complaints.length, active: _filter == 'all', onTap: () => setState(() => _filter = 'all')),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'Pending', count: _complaints.where((c) => c['status'] == 'pending').length, active: _filter == 'pending', onTap: () => setState(() => _filter = 'pending'), color: AppColors.warning),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'In Progress', count: _complaints.where((c) => c['status'] == 'in_progress').length, active: _filter == 'in_progress', onTap: () => setState(() => _filter = 'in_progress'), color: AppColors.secondary),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'Resolved', count: _complaints.where((c) => c['status'] == 'resolved' || c['status'] == 'closed').length, active: _filter == 'resolved', onTap: () => setState(() => _filter = 'resolved'), color: AppColors.success),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  Card(
                    child: SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: DataTable(
                        columns: const [
                          DataColumn(label: Text('Subject')),
                          DataColumn(label: Text('Resident')),
                          DataColumn(label: Text('Flat')),
                          DataColumn(label: Text('Status')),
                          DataColumn(label: Text('Date')),
                          DataColumn(label: Text('Action')),
                        ],
                        rows: filtered.map((c) {
                          final date = DateTime.tryParse(c['created_at']);
                          return DataRow(cells: [
                            DataCell(SizedBox(width: 200, child: Text(c['subject'] ?? '', overflow: TextOverflow.ellipsis))),
                            DataCell(Text(c['resident_name'] ?? '')),
                            DataCell(Text('${c['flats']?['wings']?['name'] ?? ''}-${c['flats']?['flat_number'] ?? ''}')),
                            DataCell(StatusBadge.fromString(c['status'])),
                            DataCell(Text(date != null ? DateFormat('MMM d').format(date) : '')),
                            DataCell(IconButton(icon: const Icon(Icons.visibility_outlined, size: 20), onPressed: () => _showComplaintDetails(c))),
                          ]);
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

class _FilterChip extends StatelessWidget {
  final String label;
  final int count;
  final bool active;
  final VoidCallback onTap;
  final Color? color;

  const _FilterChip({required this.label, required this.count, required this.active, required this.onTap, this.color});

  @override
  Widget build(BuildContext context) {
    final themeColor = color ?? AppColors.primary;
    return ActionChip(
      label: Text('$label ($count)', style: TextStyle(color: active ? Colors.white : themeColor)),
      backgroundColor: active ? themeColor : themeColor.withOpacity(0.05),
      onPressed: onTap,
      side: BorderSide(color: themeColor.withOpacity(0.2)),
    );
  }
}

class _ComplaintDetailsDialog extends StatefulWidget {
  final Map<String, dynamic> complaint;
  final VoidCallback onSuccess;

  const _ComplaintDetailsDialog({required this.complaint, required this.onSuccess});

  @override
  State<_ComplaintDetailsDialog> createState() => _ComplaintDetailsDialogState();
}

class _ComplaintDetailsDialogState extends State<_ComplaintDetailsDialog> {
  late String _status;
  late TextEditingController _responseController;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _status = widget.complaint['status'] ?? 'pending';
    _responseController = TextEditingController(text: widget.complaint['admin_response'] ?? '');
  }

  Future<void> _update() async {
    setState(() => _saving = true);
    final supabase = SupabaseService.client;
    try {
      await supabase.from('complaints').update({
        'status': _status,
        'admin_response': _responseController.text.isEmpty ? null : _responseController.text,
        if (_status == 'resolved' || _status == 'closed') 'resolved_at': DateTime.now().toIso8601String(),
      }).eq('id', widget.complaint['id']);
      if (mounted) {
        Navigator.pop(context);
        widget.onSuccess();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
        setState(() => _saving = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Complaint Details'),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(widget.complaint['subject'] ?? '', style: AppStyles.h4),
            const SizedBox(height: 8),
            Text(widget.complaint['description'] ?? '', style: AppStyles.bodyMedium),
            const Divider(height: 32),
            const Text('Status', style: TextStyle(fontWeight: FontWeight.bold)),
            DropdownButtonFormField<String>(
              value: _status,
              items: const [
                DropdownMenuItem(value: 'pending', child: Text('Pending')),
                DropdownMenuItem(value: 'in_progress', child: Text('In Progress')),
                DropdownMenuItem(value: 'resolved', child: Text('Resolved')),
                DropdownMenuItem(value: 'closed', child: Text('Closed')),
              ],
              onChanged: (v) => setState(() => _status = v!),
            ),
            const SizedBox(height: 16),
            const Text('Admin Response', style: TextStyle(fontWeight: FontWeight.bold)),
            TextField(
              controller: _responseController,
              decoration: const InputDecoration(hintText: 'Add a response...'),
              maxLines: 3,
            ),
          ],
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _saving ? null : _update,
          child: _saving ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)) : const Text('Update'),
        ),
      ],
    );
  }
}
