import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/empty_state.dart';
import '../../widgets/status_badge.dart';

class BookingsScreen extends ConsumerStatefulWidget {
  const BookingsScreen({super.key});

  @override
  ConsumerState<BookingsScreen> createState() => _BookingsScreenState();
}

class _BookingsScreenState extends ConsumerState<BookingsScreen> {
  List<dynamic> _bookings = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    Future.microtask(() => _fetchBookings());
  }

  Future<void> _fetchBookings() async {
    try {
      final data = await SupabaseService.client
          .from('bookings')
          .select('*, amenities(name)')
          .order('booking_date', ascending: false);
      if (mounted) {
        setState(() {
          _bookings = data;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching bookings: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showNewBookingDialog() {
    showDialog(
      context: context,
      builder: (context) => _NewBookingDialog(onSuccess: _fetchBookings),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Amenity Booking'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16.0),
            child: ElevatedButton.icon(
              onPressed: _showNewBookingDialog,
              icon: const Icon(Icons.add, size: 16),
              label: const Text('New Booking'),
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
                  Text('Book common areas and amenities', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                  const SizedBox(height: 24),

                  if (_bookings.isEmpty)
                    const EmptyState(
                      icon: Icons.calendar_month_outlined,
                      message: 'No bookings yet',
                    )
                  else
                    LayoutBuilder(
                      builder: (context, constraints) {
                        return GridView.builder(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: constraints.maxWidth >= 768 ? 2 : 1,
                            mainAxisSpacing: 16,
                            crossAxisSpacing: 16,
                            mainAxisExtent: 180,
                          ),
                          itemCount: _bookings.length,
                          itemBuilder: (context, index) {
                            final booking = _bookings[index];
                            final date = DateTime.tryParse(booking['booking_date']);
                            final amenityName = booking['amenities']?['name'] ?? 'Amenity';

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
                                        Expanded(child: Text(amenityName, style: AppStyles.h4, maxLines: 1, overflow: TextOverflow.ellipsis)),
                                        StatusBadge.fromString(booking['status']),
                                      ],
                                    ),
                                    const SizedBox(height: 16),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text('Date:', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                                        Text(date != null ? DateFormat('MMM d, yyyy').format(date) : '', style: AppStyles.bodyMedium),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text('Time:', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                                        Text('${booking['start_time']} - ${booking['end_time']}', style: AppStyles.bodyMedium),
                                      ],
                                    ),
                                    if (booking['notes'] != null && booking['notes'].toString().isNotEmpty) ...[
                                      const SizedBox(height: 12),
                                      Text(
                                        booking['notes'],
                                        style: AppStyles.bodySmall.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6)),
                                        maxLines: 2,
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ],
                                  ],
                                ),
                              ),
                            );
                          },
                        );
                      }
                    ),
                ],
              ),
            ),
    );
  }
}

class _NewBookingDialog extends ConsumerStatefulWidget {
  final VoidCallback onSuccess;
  const _NewBookingDialog({required this.onSuccess});

  @override
  ConsumerState<_NewBookingDialog> createState() => _NewBookingDialogState();
}

class _NewBookingDialogState extends ConsumerState<_NewBookingDialog> {
  final _notesController = TextEditingController();
  String? _amenityId;
  DateTime? _date;
  TimeOfDay? _startTime;
  TimeOfDay? _endTime;
  
  bool _submitting = false;
  List<dynamic> _amenities = [];

  @override
  void initState() {
    super.initState();
    _fetchAmenities();
  }

  Future<void> _fetchAmenities() async {
    try {
      final data = await SupabaseService.client.from('amenities').select('*').eq('booking_required', true);
      if (mounted) {
        setState(() {
          _amenities = data;
          if (_amenities.isNotEmpty) _amenityId = _amenities[0]['id'];
        });
      }
    } catch (e) {
      print('Error fetching amenities: $e');
    }
  }

  Future<void> _submit() async {
    final user = ref.read(authProvider).user;
    if (user == null || _amenityId == null || _date == null || _startTime == null || _endTime == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please fill all required fields')));
      return;
    }

    setState(() => _submitting = true);

    try {
      // Format times
      final startStr = '${_startTime!.hour.toString().padLeft(2, '0')}:${_startTime!.minute.toString().padLeft(2, '0')}:00';
      final endStr = '${_endTime!.hour.toString().padLeft(2, '0')}:${_endTime!.minute.toString().padLeft(2, '0')}:00';

      await SupabaseService.client.from('bookings').insert({
        'user_id': user.id,
        'amenity_id': _amenityId,
        'booking_date': DateFormat('yyyy-MM-dd').format(_date!),
        'start_time': startStr,
        'end_time': endStr,
        'notes': _notesController.text.trim().isEmpty ? null : _notesController.text.trim(),
      });

      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Booking request submitted')));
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
      title: const Text('Book an Amenity'),
      content: SingleChildScrollView(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 400),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Reserve a time slot for your preferred amenity', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
              const SizedBox(height: 24),
              Text('Amenity', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                value: _amenityId,
                decoration: const InputDecoration(),
                items: _amenities.map((a) => DropdownMenuItem<String>(
                  value: a['id'], 
                  child: Text('${a['name']} ${a['hourly_rate'] != null ? '(₹${a['hourly_rate']}/hr)' : '(Free)'}'),
                )).toList(),
                onChanged: (v) => setState(() => _amenityId = v),
              ),
              const SizedBox(height: 16),
              Text('Date', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              InkWell(
                onTap: () async {
                  final date = await showDatePicker(
                    context: context,
                    initialDate: DateTime.now(),
                    firstDate: DateTime.now(),
                    lastDate: DateTime.now().add(const Duration(days: 365)),
                  );
                  if (date != null) setState(() => _date = date);
                },
                child: InputDecorator(
                  decoration: const InputDecoration(suffixIcon: Icon(Icons.calendar_today)),
                  child: Text(_date != null ? DateFormat('yyyy-MM-dd').format(_date!) : 'Select Date'),
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Start Time', style: AppStyles.labelMedium),
                        const SizedBox(height: 8),
                        InkWell(
                          onTap: () async {
                            final time = await showTimePicker(context: context, initialTime: TimeOfDay.now());
                            if (time != null) setState(() => _startTime = time);
                          },
                          child: InputDecorator(
                            decoration: const InputDecoration(suffixIcon: Icon(Icons.access_time)),
                            child: Text(_startTime != null ? _startTime!.format(context) : 'Start'),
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
                        Text('End Time', style: AppStyles.labelMedium),
                        const SizedBox(height: 8),
                        InkWell(
                          onTap: () async {
                            final time = await showTimePicker(context: context, initialTime: TimeOfDay.now());
                            if (time != null) setState(() => _endTime = time);
                          },
                          child: InputDecorator(
                            decoration: const InputDecoration(suffixIcon: Icon(Icons.access_time)),
                            child: Text(_endTime != null ? _endTime!.format(context) : 'End'),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Text('Notes (optional)', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              TextField(
                controller: _notesController,
                maxLines: 3,
                decoration: const InputDecoration(hintText: 'Purpose of booking, number of guests, etc.'),
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _submitting ? null : _submit,
          child: _submitting ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Text('Request Booking'),
        ),
      ],
    );
  }
}
