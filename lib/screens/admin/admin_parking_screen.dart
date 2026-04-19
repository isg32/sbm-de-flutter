import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/status_badge.dart';

class AdminParkingScreen extends ConsumerStatefulWidget {
  const AdminParkingScreen({super.key});

  @override
  ConsumerState<AdminParkingScreen> createState() => _AdminParkingScreenState();
}

class _AdminParkingScreenState extends ConsumerState<AdminParkingScreen> {
  List<dynamic> _requests = [];
  bool _loading = true;
  String _filter = 'pending';

  @override
  void initState() {
    super.initState();
    _fetchRequests();
  }

  Future<void> _fetchRequests() async {
    final supabase = SupabaseService.client;
    try {
      final response = await supabase.from('parking_requests').select('*, flats(flat_number, wings(name))').order('created_at', ascending: false);
      
      final userIds = response.map((r) => r['user_id']).toList();
      Map<String, String> profilesMap = {};
      if (userIds.isNotEmpty) {
        final profiles = await supabase.from('profiles').select('id, full_name').inFilter('id', userIds);
        for (var p in profiles) {
          profilesMap[p['id']] = p['full_name'];
        }
      }

      final enriched = response.map((r) => {
        ...r,
        'resident_name': profilesMap[r['user_id']] ?? 'Unknown',
      }).toList();

      if (mounted) {
        setState(() {
          _requests = enriched;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching parking requests: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _updateStatus(String id, String status, [String? notes]) async {
    final supabase = SupabaseService.client;
    try {
      await supabase.from('parking_requests').update({
        'status': status,
        if (notes != null) 'admin_notes': notes,
      }).eq('id', id);
      _fetchRequests();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    }
  }

  void _showRequestDetails(Map<String, dynamic> request) {
    showDialog(
      context: context,
      builder: (context) => _ParkingDetailsDialog(
        request: request,
        onUpdate: (status, notes) => _updateStatus(request['id'], status, notes),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _requests.where((r) {
      if (_filter == 'all') return true;
      return r['status'] == _filter;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Parking Approvals')),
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
                        _FilterChip(label: 'All', count: _requests.length, active: _filter == 'all', onTap: () => setState(() => _filter = 'all')),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'Pending', count: _requests.where((r) => r['status'] == 'pending').length, active: _filter == 'pending', onTap: () => setState(() => _filter = 'pending'), color: AppColors.warning),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'Approved', count: _requests.where((r) => r['status'] == 'approved').length, active: _filter == 'approved', onTap: () => setState(() => _filter = 'approved'), color: AppColors.success),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'Rejected', count: _requests.where((r) => r['status'] == 'rejected').length, active: _filter == 'rejected', onTap: () => setState(() => _filter = 'rejected'), color: AppColors.destructive),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  Card(
                    child: SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: DataTable(
                        columns: const [
                          DataColumn(label: Text('Vehicle')),
                          DataColumn(label: Text('Resident')),
                          DataColumn(label: Text('Flat')),
                          DataColumn(label: Text('Type')),
                          DataColumn(label: Text('Status')),
                          DataColumn(label: Text('Actions')),
                        ],
                        rows: filtered.map((r) {
                          return DataRow(cells: [
                            DataCell(Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Text(r['vehicle_number'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold)),
                                Text(r['vehicle_type']?.toString().toUpperCase() ?? '', style: const TextStyle(fontSize: 10, color: Colors.grey)),
                              ],
                            )),
                            DataCell(Text(r['resident_name'] ?? '')),
                            DataCell(Text('${r['flats']?['wings']?['name'] ?? ''}-${r['flats']?['flat_number'] ?? ''}')),
                            DataCell(StatusBadge(text: r['request_type']?.toString().toUpperCase() ?? '', variant: BadgeVariant.secondary)),
                            DataCell(StatusBadge.fromString(r['status'])),
                            DataCell(Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                IconButton(icon: const Icon(Icons.visibility_outlined, size: 20), onPressed: () => _showRequestDetails(r)),
                                if (r['status'] == 'pending') ...[
                                  IconButton(icon: const Icon(Icons.check, size: 20, color: AppColors.success), onPressed: () => _updateStatus(r['id'], 'approved')),
                                  IconButton(icon: const Icon(Icons.close, size: 20, color: AppColors.destructive), onPressed: () => _updateStatus(r['id'], 'rejected')),
                                ],
                              ],
                            )),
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

class _ParkingDetailsDialog extends StatefulWidget {
  final Map<String, dynamic> request;
  final Function(String, String?) onUpdate;

  const _ParkingDetailsDialog({required this.request, required this.onUpdate});

  @override
  State<_ParkingDetailsDialog> createState() => _ParkingDetailsDialogState();
}

class _ParkingDetailsDialogState extends State<_ParkingDetailsDialog> {
  final _notesController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _notesController.text = widget.request['admin_notes'] ?? '';
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Parking Request Details'),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _infoRow('Vehicle Number', widget.request['vehicle_number'] ?? ''),
          _infoRow('Vehicle Type', widget.request['vehicle_type']?.toString().toUpperCase() ?? ''),
          _infoRow('Resident', widget.request['resident_name'] ?? ''),
          _infoRow('Flat', '${widget.request['flats']?['wings']?['name'] ?? ''}-${widget.request['flats']?['flat_number'] ?? ''}'),
          _infoRow('Request Type', widget.request['request_type']?.toString().toUpperCase() ?? ''),
          const SizedBox(height: 16),
          if (widget.request['status'] == 'pending') ...[
            const Text('Admin Notes (Optional)', style: TextStyle(fontWeight: FontWeight.bold)),
            TextField(
              controller: _notesController,
              decoration: const InputDecoration(hintText: 'Add notes for resident...'),
              maxLines: 2,
            ),
          ] else ...[
            _infoRow('Status', widget.request['status']),
            if (widget.request['admin_notes'] != null) _infoRow('Admin Notes', widget.request['admin_notes']),
          ],
        ],
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Close')),
        if (widget.request['status'] == 'pending') ...[
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              widget.onUpdate('approved', _notesController.text);
            },
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.success),
            child: const Text('Approve'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              widget.onUpdate('rejected', _notesController.text);
            },
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.destructive),
            child: const Text('Reject'),
          ),
        ],
      ],
    );
  }

  Widget _infoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: const TextStyle(fontSize: 12, color: Colors.grey)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}
