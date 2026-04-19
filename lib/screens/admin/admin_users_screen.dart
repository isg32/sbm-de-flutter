import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/status_badge.dart';

class AdminUsersScreen extends ConsumerStatefulWidget {
  const AdminUsersScreen({super.key});

  @override
  ConsumerState<AdminUsersScreen> createState() => _AdminUsersScreenState();
}

class _AdminUsersScreenState extends ConsumerState<AdminUsersScreen> {
  List<dynamic> _users = [];
  List<dynamic> _flats = [];
  bool _loading = true;
  String _searchQuery = '';

  @override
  void initState() {
    super.initState();
    _fetchData();
  }

  Future<void> _fetchData() async {
    final supabase = SupabaseService.client;
    try {
      final profilesResponse = await supabase.from('profiles').select('*').order('created_at', ascending: false);
      final rolesResponse = await supabase.from('user_roles').select('user_id, role');
      final flatsResponse = await supabase.from('flats').select('*, wings(name)').order('flat_number', ascending: true);

      final List<Map<String, dynamic>> profiles = List<Map<String, dynamic>>.from(profilesResponse);
      final List<Map<String, dynamic>> roles = List<Map<String, dynamic>>.from(rolesResponse);
      final List<Map<String, dynamic>> flatsData = List<Map<String, dynamic>>.from(flatsResponse);
      
      final enrichedUsers = profiles.map((profile) {
        final roleData = roles.where((r) => r['user_id'] == profile['id']).firstOrNull ?? {'role': 'user'};
        final flatData = flatsData.where((f) => f['user_id'] == profile['id']).firstOrNull;
        
        String? flatDisplay;
        if (flatData != null) {
          final wingName = (flatData['wings'] as Map<String, dynamic>?)?['name'] ?? '';
          final flatNum = flatData['flat_number'] ?? '';
          flatDisplay = wingName.isNotEmpty ? '$wingName-$flatNum' : flatNum.toString();
        }

        return {
          ...profile,
          'role': roleData['role'],
          'flat_number': flatDisplay,
          'flat_id': flatData?['id'],
        };
      }).toList();

      if (mounted) {
        setState(() {
          _users = enrichedUsers;
          _flats = flatsData;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching users: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showEditUserDialog(Map<String, dynamic> user) {
    showDialog(
      context: context,
      builder: (context) => _EditUserDialog(
        user: user,
        allFlats: _flats,
        onSuccess: _fetchData,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filteredUsers = _users.where((u) {
      final name = u['full_name']?.toString().toLowerCase() ?? '';
      final email = u['email']?.toString().toLowerCase() ?? '';
      return name.contains(_searchQuery.toLowerCase()) || email.contains(_searchQuery.toLowerCase());
    }).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Manage Users')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _users.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.people_outline, size: 48, color: Colors.grey),
                      const SizedBox(height: 16),
                      const Text('No users found in the system.'),
                      const SizedBox(height: 8),
                      TextButton(
                        onPressed: _fetchData,
                        child: const Text('Retry'),
                      ),
                    ],
                  ),
                )
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: TextField(
                              decoration: const InputDecoration(
                                hintText: 'Search users by name or email...',
                                prefixIcon: Icon(Icons.search),
                              ),
                              onChanged: (v) => setState(() => _searchQuery = v),
                            ),
                          ),
                          const SizedBox(width: 16),
                          StatusBadge(text: '${_users.length} Users', variant: BadgeVariant.secondary),
                        ],
                      ),
                      const SizedBox(height: 24),
                      filteredUsers.isEmpty && _searchQuery.isNotEmpty
                          ? const Center(
                              child: Padding(
                                padding: EdgeInsets.all(32.0),
                                child: Text('No users match your search.'),
                              ),
                            )
                          : Card(
                              child: SingleChildScrollView(
                                scrollDirection: Axis.horizontal,
                                child: DataTable(
                                  columns: const [
                                    DataColumn(label: Text('Name')),
                                    DataColumn(label: Text('Email')),
                                    DataColumn(label: Text('Flat')),
                                    DataColumn(label: Text('Role')),
                                    DataColumn(label: Text('Actions')),
                                  ],
                                  rows: filteredUsers.map((user) {
                                    return DataRow(cells: [
                                      DataCell(Text(user['full_name'] ?? '—', style: const TextStyle(fontWeight: FontWeight.bold))),
                                      DataCell(Text(user['email'] ?? '—')),
                                      DataCell(user['flat_number'] != null
                                          ? StatusBadge(text: user['flat_number'], variant: BadgeVariant.secondary)
                                          : const Text('Unassigned', style: TextStyle(color: Colors.grey))),
                                      DataCell(StatusBadge(
                                        text: user['role'].toString().toUpperCase(),
                                        variant: user['role'] == 'admin' ? BadgeVariant.success : BadgeVariant.defaultVariant,
                                      )),
                                      DataCell(IconButton(
                                        icon: const Icon(Icons.edit, size: 20),
                                        onPressed: () => _showEditUserDialog(user),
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

class _EditUserDialog extends ConsumerStatefulWidget {
  final Map<String, dynamic> user;
  final List<dynamic> allFlats;
  final VoidCallback onSuccess;

  const _EditUserDialog({
    required this.user,
    required this.allFlats,
    required this.onSuccess,
  });

  @override
  ConsumerState<_EditUserDialog> createState() => _EditUserDialogState();
}

class _EditUserDialogState extends ConsumerState<_EditUserDialog> {
  late String _role;
  String? _selectedFlatId;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _role = widget.user['role'] ?? 'user';
    _selectedFlatId = widget.user['flat_id'];
  }

  Future<void> _save() async {
    final currentUserId = ref.read(authProvider).user?.id;
    
    // Prevent self-demotion
    if (widget.user['id'] == currentUserId && _role != 'admin') {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('You cannot demote yourself from Admin role.')),
      );
      return;
    }

    setState(() => _saving = true);
    final supabase = SupabaseService.client;
    final userId = widget.user['id'];

    try {
      // 1. Update Role using upsert to avoid race conditions
      await supabase.from('user_roles').upsert({
        'user_id': userId,
        'role': _role,
      }, onConflict: 'user_id');

      // 2. Update Flat Assignment
      // First, clear any existing flat assignment for this user
      await supabase.from('flats').update({'user_id': null}).eq('user_id', userId);
      
      // Then, assign to the new flat if one is selected
      if (_selectedFlatId != null) {
        await supabase.from('flats').update({'user_id': userId}).eq('id', _selectedFlatId!);
      }

      if (mounted) {
        Navigator.pop(context);
        widget.onSuccess();
      }
    } catch (e) {
      print('Error saving user: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
        setState(() => _saving = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    // Filter out flats already assigned to other users, but keep the current user's flat
    final availableFlats = widget.allFlats.where((f) => f['user_id'] == null || f['user_id'] == widget.user['id']).toList();

    return AlertDialog(
      title: Text('Edit User: ${widget.user['full_name']}'),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Role', style: TextStyle(fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          DropdownButtonFormField<String>(
            value: _role,
            items: const [
              DropdownMenuItem(value: 'user', child: Text('Resident')),
              DropdownMenuItem(value: 'admin', child: Text('Admin')),
            ],
            onChanged: (v) => setState(() => _role = v!),
          ),
          const SizedBox(height: 16),
          const Text('Assign Flat', style: TextStyle(fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          DropdownButtonFormField<String?>(
            value: _selectedFlatId,
            hint: const Text('No Flat Assigned'),
            items: [
              const DropdownMenuItem<String?>(value: null, child: Text('Unassign Flat')),
              ...availableFlats.map((f) => DropdownMenuItem<String?>(
                value: f['id'],
                child: Text('${f['wings']['name']}-${f['flat_number']}'),
              )),
            ],
            onChanged: (v) => setState(() => _selectedFlatId = v),
          ),
        ],
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _saving ? null : _save,
          child: _saving ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)) : const Text('Save Changes'),
        ),
      ],
    );
  }
}
