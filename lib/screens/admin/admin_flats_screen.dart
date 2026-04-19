import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/status_badge.dart';

class AdminFlatsScreen extends ConsumerStatefulWidget {
  const AdminFlatsScreen({super.key});

  @override
  ConsumerState<AdminFlatsScreen> createState() => _AdminFlatsScreenState();
}

class _AdminFlatsScreenState extends ConsumerState<AdminFlatsScreen> {
  List<dynamic> _flats = [];
  List<dynamic> _wings = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _fetchData();
  }

  Future<void> _fetchData() async {
    final supabase = SupabaseService.client;
    try {
      final flatsResponse = await supabase.from('flats').select('*, wings(name)').order('flat_number', ascending: true);
      final wingsResponse = await supabase.from('wings').select('*').order('name', ascending: true);

      final List<dynamic> flatsData = flatsResponse;
      final List<dynamic> wingsData = wingsResponse;

      // Fetch profiles for residents
      final userIds = flatsData.where((f) => f['user_id'] != null).map((f) => f['user_id']).toList();
      Map<String, dynamic> profilesMap = {};
      if (userIds.isNotEmpty) {
        final profilesResponse = await supabase.from('profiles').select('id, full_name, email').inFilter('id', userIds);
        for (var p in profilesResponse) {
          profilesMap[p['id']] = p;
        }
      }

      final enrichedFlats = flatsData.map((flat) {
        final profile = flat['user_id'] != null ? profilesMap[flat['user_id']] : null;
        return {
          ...flat,
          'resident_name': profile?['full_name'],
          'resident_email': profile?['email'],
        };
      }).toList();

      if (mounted) {
        setState(() {
          _flats = enrichedFlats;
          _wings = wingsData;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching flats: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showFlatDialog([Map<String, dynamic>? flat]) {
    showDialog(
      context: context,
      builder: (context) => _FlatDialog(
        flat: flat,
        wings: _wings,
        onSuccess: _fetchData,
      ),
    );
  }

  Future<void> _deleteFlat(String id) async {
    final supabase = SupabaseService.client;
    try {
      await supabase.from('flats').delete().eq('id', id);
      _fetchData();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Manage Flats'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16.0),
            child: ElevatedButton.icon(
              onPressed: () => _showFlatDialog(),
              icon: const Icon(Icons.add, size: 16),
              label: const Text('Add Flat'),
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
                  StatusBadge(text: '${_flats.length} Flats', variant: BadgeVariant.secondary),
                  const SizedBox(height: 24),
                  Card(
                    child: SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: DataTable(
                        columns: const [
                          DataColumn(label: Text('Flat No.')),
                          DataColumn(label: Text('Wing')),
                          DataColumn(label: Text('Floor')),
                          DataColumn(label: Text('Size')),
                          DataColumn(label: Text('Bedrooms')),
                          DataColumn(label: Text('Resident')),
                          DataColumn(label: Text('Actions')),
                        ],
                        rows: _flats.map((flat) {
                          return DataRow(cells: [
                            DataCell(Text(flat['flat_number'] ?? '—', style: const TextStyle(fontWeight: FontWeight.bold))),
                            DataCell(Text(flat['wings']?['name'] ?? '—')),
                            DataCell(Text(flat['floor_number']?.toString() ?? '—')),
                            DataCell(Text('${flat['square_footage']} sq.ft')),
                            DataCell(Text('${flat['bedrooms']} BHK')),
                            DataCell(flat['resident_name'] != null
                                ? Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(flat['resident_name'], style: const TextStyle(fontWeight: FontWeight.bold)),
                                      Text(flat['resident_email'] ?? '', style: const TextStyle(fontSize: 12, color: Colors.grey)),
                                    ],
                                  )
                                : const Text('Vacant', style: TextStyle(color: Colors.grey))),
                            DataCell(Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                IconButton(
                                  icon: const Icon(Icons.edit, size: 18),
                                  onPressed: () => _showFlatDialog(flat),
                                ),
                                IconButton(
                                  icon: const Icon(Icons.delete_outline, size: 18, color: AppColors.destructive),
                                  onPressed: () {
                                    showDialog(
                                      context: context,
                                      builder: (context) => AlertDialog(
                                        title: const Text('Delete Flat?'),
                                        content: const Text('This action cannot be undone.'),
                                        actions: [
                                          TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
                                          TextButton(
                                            onPressed: () {
                                              Navigator.pop(context);
                                              _deleteFlat(flat['id']);
                                            },
                                            child: const Text('Delete', style: TextStyle(color: AppColors.destructive)),
                                          ),
                                        ],
                                      ),
                                    );
                                  },
                                ),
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

class _FlatDialog extends StatefulWidget {
  final Map<String, dynamic>? flat;
  final List<dynamic> wings;
  final VoidCallback onSuccess;

  const _FlatDialog({this.flat, required this.wings, required this.onSuccess});

  @override
  State<_FlatDialog> createState() => _FlatDialogState();
}

class _FlatDialogState extends State<_FlatDialog> {
  final _formKey = GlobalKey<FormState>();
  late TextEditingController _numberController;
  late TextEditingController _floorController;
  late TextEditingController _sizeController;
  late TextEditingController _bedroomsController;
  String? _wingId;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _numberController = TextEditingController(text: widget.flat?['flat_number'] ?? '');
    _floorController = TextEditingController(text: widget.flat?['floor_number']?.toString() ?? '1');
    _sizeController = TextEditingController(text: widget.flat?['square_footage']?.toString() ?? '1000');
    _bedroomsController = TextEditingController(text: widget.flat?['bedrooms']?.toString() ?? '2');
    _wingId = widget.flat?['wing_id'] ?? (widget.wings.isNotEmpty ? widget.wings[0]['id'] : null);
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _saving = true);
    final supabase = SupabaseService.client;

    final data = {
      'flat_number': _numberController.text,
      'floor_number': int.parse(_floorController.text),
      'square_footage': int.parse(_sizeController.text),
      'bedrooms': int.parse(_bedroomsController.text),
      'wing_id': _wingId,
    };

    try {
      if (widget.flat != null) {
        await supabase.from('flats').update(data).eq('id', widget.flat!['id']);
      } else {
        await supabase.from('flats').insert(data);
      }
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
      title: Text(widget.flat == null ? 'Add Flat' : 'Edit Flat'),
      content: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextFormField(
                controller: _numberController,
                decoration: const InputDecoration(labelText: 'Flat Number'),
                validator: (v) => v!.isEmpty ? 'Required' : null,
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                value: _wingId,
                decoration: const InputDecoration(labelText: 'Wing'),
                items: widget.wings.map((w) => DropdownMenuItem(value: w['id'].toString(), child: Text(w['name']))).toList(),
                onChanged: (v) => setState(() => _wingId = v),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _floorController,
                decoration: const InputDecoration(labelText: 'Floor'),
                keyboardType: TextInputType.number,
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _sizeController,
                decoration: const InputDecoration(labelText: 'Size (sq.ft)'),
                keyboardType: TextInputType.number,
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _bedroomsController,
                decoration: const InputDecoration(labelText: 'Bedrooms (BHK)'),
                keyboardType: TextInputType.number,
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _saving ? null : _save,
          child: _saving ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)) : const Text('Save'),
        ),
      ],
    );
  }
}
