import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/empty_state.dart';
import '../../widgets/status_badge.dart';

class ParkingScreen extends ConsumerStatefulWidget {
  const ParkingScreen({super.key});

  @override
  ConsumerState<ParkingScreen> createState() => _ParkingScreenState();
}

class _ParkingScreenState extends ConsumerState<ParkingScreen> {
  List<dynamic> _requests = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    Future.microtask(() => _fetchRequests());
  }

  Future<void> _fetchRequests() async {
    final flatId = ref.read(authProvider).flatId;
    if (flatId == null) {
      if (mounted) setState(() => _loading = false);
      return;
    }
    
    try {
      final data = await SupabaseService.client
          .from('parking_requests')
          .select('*')
          .eq('flat_id', flatId)
          .order('created_at', ascending: false);
      if (mounted) {
        setState(() {
          _requests = data;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching parking requests: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showNewRequestDialog() {
    showDialog(
      context: context,
      builder: (context) => _NewParkingDialog(onSuccess: _fetchRequests),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Parking Requests'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16.0),
            child: ElevatedButton.icon(
              onPressed: _showNewRequestDialog,
              icon: const Icon(Icons.add, size: 16),
              label: const Text('New Request'),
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
                  Text('Manage your vehicle parking requests', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                  const SizedBox(height: 24),

                  if (_requests.isEmpty)
                    const EmptyState(
                      icon: Icons.directions_car_outlined,
                      message: 'No parking requests yet',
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
                          itemCount: _requests.length,
                          itemBuilder: (context, index) {
                            final request = _requests[index];
                            final date = DateTime.tryParse(request['created_at']);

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
                                        Expanded(child: Text(request['vehicle_number'], style: AppStyles.h4, maxLines: 1, overflow: TextOverflow.ellipsis)),
                                        StatusBadge.fromString(request['status']),
                                      ],
                                    ),
                                    const SizedBox(height: 16),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text('Type:', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                                        Text(request['vehicle_type'].toString().toUpperCase(), style: AppStyles.bodyMedium),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    Row(
                                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text('Date:', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                                        Text(date != null ? DateFormat('MMM d, yyyy').format(date) : '', style: AppStyles.bodyMedium),
                                      ],
                                    ),
                                    if (request['parking_spot'] != null) ...[
                                      const SizedBox(height: 12),
                                      Row(
                                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                        children: [
                                          Text('Spot:', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                                          Text(request['parking_spot'], style: AppStyles.labelMedium.copyWith(color: Theme.of(context).primaryColor)),
                                        ],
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

class _NewParkingDialog extends ConsumerStatefulWidget {
  final VoidCallback onSuccess;
  const _NewParkingDialog({required this.onSuccess});

  @override
  ConsumerState<_NewParkingDialog> createState() => _NewParkingDialogState();
}

class _NewParkingDialogState extends ConsumerState<_NewParkingDialog> {
  final _vehicleNumberController = TextEditingController();
  String _vehicleType = 'car';
  bool _submitting = false;

  final types = [
    {'value': 'car', 'label': 'Car (4-Wheeler)'},
    {'value': 'bike', 'label': 'Bike (2-Wheeler)'},
  ];

  Future<void> _submit() async {
    final user = ref.read(authProvider).user;
    final flatId = ref.read(authProvider).flatId;
    if (user == null || flatId == null) return;

    if (_vehicleNumberController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please enter vehicle number')));
      return;
    }

    setState(() => _submitting = true);

    try {
      await SupabaseService.client.from('parking_requests').insert({
        'user_id': user.id,
        'flat_id': flatId,
        'vehicle_type': _vehicleType,
        'vehicle_number': _vehicleNumberController.text.trim(),
        'status': 'pending',
      });

      if (mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Parking request submitted')));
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
      title: const Text('New Parking Request'),
      content: SingleChildScrollView(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 400),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Request a new parking spot for your vehicle', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
              const SizedBox(height: 24),
              Text('Vehicle Type', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              DropdownButtonFormField<String>(
                value: _vehicleType,
                decoration: const InputDecoration(),
                items: types.map((c) => DropdownMenuItem(value: c['value'], child: Text(c['label']!))).toList(),
                onChanged: (v) => setState(() => _vehicleType = v!),
              ),
              const SizedBox(height: 16),
              Text('Vehicle Number', style: AppStyles.labelMedium),
              const SizedBox(height: 8),
              TextField(
                controller: _vehicleNumberController,
                decoration: const InputDecoration(hintText: 'e.g. MH 01 AB 1234'),
                textCapitalization: TextCapitalization.characters,
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _submitting ? null : _submit,
          child: _submitting ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Text('Submit Request'),
        ),
      ],
    );
  }
}
