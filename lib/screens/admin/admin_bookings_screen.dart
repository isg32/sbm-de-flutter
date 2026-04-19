import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/status_badge.dart';

class AdminBookingsScreen extends ConsumerStatefulWidget {
  const AdminBookingsScreen({super.key});

  @override
  ConsumerState<AdminBookingsScreen> createState() => _AdminBookingsScreenState();
}

class _AdminBookingsScreenState extends ConsumerState<AdminBookingsScreen> {
  List<dynamic> _bookings = [];
  bool _loading = true;
  String _filter = 'pending';

  @override
  void initState() {
    super.initState();
    _fetchBookings();
  }

  Future<void> _fetchBookings() async {
    final supabase = SupabaseService.client;
    try {
      final response = await supabase.from('bookings').select('*, amenities(name)').order('booking_date', ascending: true);
      
      final userIds = response.map((b) => b['user_id']).toList();
      Map<String, dynamic> profilesMap = {};
      if (userIds.isNotEmpty) {
        final profiles = await supabase.from('profiles').select('id, full_name, email').inFilter('id', userIds);
        for (var p in profiles) {
          profilesMap[p['id']] = p;
        }
      }

      final enriched = response.map((b) => {
        ...b,
        'resident_name': profilesMap[b['user_id']]?['full_name'] ?? 'Unknown',
        'resident_email': profilesMap[b['user_id']]?['email'] ?? '',
      }).toList();

      if (mounted) {
        setState(() {
          _bookings = enriched;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching bookings: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _updateStatus(String id, String status) async {
    final supabase = SupabaseService.client;
    try {
      await supabase.from('bookings').update({'status': status}).eq('id', id);
      _fetchBookings();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Booking $status')));
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    }
  }

  void _showBookingDetails(Map<String, dynamic> booking) {
    showDialog(
      context: context,
      builder: (context) => _BookingDetailsDialog(
        booking: booking,
        onUpdate: (status) => _updateStatus(booking['id'], status),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _bookings.where((b) {
      if (_filter == 'all') return true;
      return b['status'] == _filter;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Approve Bookings')),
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
                        _FilterChip(label: 'All', count: _bookings.length, active: _filter == 'all', onTap: () => setState(() => _filter = 'all')),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'Pending', count: _bookings.where((b) => b['status'] == 'pending').length, active: _filter == 'pending', onTap: () => setState(() => _filter = 'pending'), color: AppColors.warning),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'Approved', count: _bookings.where((b) => b['status'] == 'approved').length, active: _filter == 'approved', onTap: () => setState(() => _filter = 'approved'), color: AppColors.success),
                        const SizedBox(width: 8),
                        _FilterChip(label: 'Rejected', count: _bookings.where((b) => b['status'] == 'rejected').length, active: _filter == 'rejected', onTap: () => setState(() => _filter = 'rejected'), color: AppColors.destructive),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                  Card(
                    child: SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: DataTable(
                        columns: const [
                          DataColumn(label: Text('Amenity')),
                          DataColumn(label: Text('Resident')),
                          DataColumn(label: Text('Date')),
                          DataColumn(label: Text('Time')),
                          DataColumn(label: Text('Status')),
                          DataColumn(label: Text('Actions')),
                        ],
                        rows: filtered.map((b) {
                          final date = DateTime.tryParse(b['booking_date']);
                          return DataRow(cells: [
                            DataCell(Text(b['amenities']?['name'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold))),
                            DataCell(Text(b['resident_name'] ?? '')),
                            DataCell(Text(date != null ? DateFormat('MMM d, yyyy').format(date) : '')),
                            DataCell(Text('${b['start_time']} - ${b['end_time']}')),
                            DataCell(StatusBadge.fromString(b['status'])),
                            DataCell(Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                IconButton(icon: const Icon(Icons.visibility_outlined, size: 20), onPressed: () => _showBookingDetails(b)),
                                if (b['status'] == 'pending') ...[
                                  IconButton(icon: const Icon(Icons.check, size: 20, color: AppColors.success), onPressed: () => _updateStatus(b['id'], 'approved')),
                                  IconButton(icon: const Icon(Icons.close, size: 20, color: AppColors.destructive), onPressed: () => _updateStatus(b['id'], 'rejected')),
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

class _BookingDetailsDialog extends StatelessWidget {
  final Map<String, dynamic> booking;
  final Function(String) onUpdate;

  const _BookingDetailsDialog({required this.booking, required this.onUpdate});

  @override
  Widget build(BuildContext context) {
    final date = DateTime.tryParse(booking['booking_date']);
    return AlertDialog(
      title: const Text('Booking Details'),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _infoRow('Amenity', booking['amenities']?['name'] ?? ''),
          _infoRow('Resident', booking['resident_name'] ?? ''),
          _infoRow('Email', booking['resident_email'] ?? ''),
          _infoRow('Date', date != null ? DateFormat('MMMM d, yyyy').format(date) : ''),
          _infoRow('Time', '${booking['start_time']} - ${booking['end_time']}'),
          if (booking['notes'] != null) _infoRow('Notes', booking['notes']),
          const SizedBox(height: 16),
          const Text('Status', style: TextStyle(fontWeight: FontWeight.bold)),
          const SizedBox(height: 4),
          StatusBadge.fromString(booking['status']),
        ],
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Close')),
        if (booking['status'] == 'pending') ...[
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              onUpdate('approved');
            },
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.success),
            child: const Text('Approve'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              onUpdate('rejected');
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
