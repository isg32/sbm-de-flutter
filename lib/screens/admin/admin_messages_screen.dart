import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/status_badge.dart';

class AdminMessagesScreen extends ConsumerStatefulWidget {
  const AdminMessagesScreen({super.key});

  @override
  ConsumerState<AdminMessagesScreen> createState() => _AdminMessagesScreenState();
}

class _AdminMessagesScreenState extends ConsumerState<AdminMessagesScreen> {
  List<dynamic> _messages = [];
  bool _loading = true;
  String _filter = 'all';

  @override
  void initState() {
    super.initState();
    _fetchMessages();
  }

  Future<void> _fetchMessages() async {
    final supabase = SupabaseService.client;
    try {
      final response = await supabase.from('contact_messages').select('*').order('created_at', ascending: false);
      if (mounted) {
        setState(() {
          _messages = response;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching messages: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _markAsRead(String id) async {
    final supabase = SupabaseService.client;
    try {
      await supabase.from('contact_messages').update({'status': 'read'}).eq('id', id);
      _fetchMessages();
    } catch (e) {
      print('Error updating message: $e');
    }
  }

  Future<void> _deleteMessage(String id) async {
    final supabase = SupabaseService.client;
    try {
      await supabase.from('contact_messages').delete().eq('id', id);
      _fetchMessages();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
      }
    }
  }

  void _showMessageDetails(Map<String, dynamic> msg) {
    if (msg['status'] == 'unread') {
      _markAsRead(msg['id']);
    }
    showDialog(
      context: context,
      builder: (context) => _MessageDetailsDialog(
        message: msg,
        onDelete: () => _deleteMessage(msg['id']),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _messages.where((m) {
      if (_filter == 'all') return true;
      return m['status'] == _filter;
    }).toList();

    return Scaffold(
      appBar: AppBar(title: const Text('Contact Messages')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      _buildMiniStat('Total', _messages.length, AppColors.primary, _filter == 'all', () => setState(() => _filter = 'all')),
                      const SizedBox(width: 16),
                      _buildMiniStat('Unread', _messages.where((m) => m['status'] == 'unread').length, AppColors.warning, _filter == 'unread', () => setState(() => _filter = 'unread')),
                      const SizedBox(width: 16),
                      _buildMiniStat('Read', _messages.where((m) => m['status'] == 'read').length, AppColors.success, _filter == 'read', () => setState(() => _filter = 'read')),
                    ],
                  ),
                  const SizedBox(height: 24),
                  Card(
                    child: SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: DataTable(
                        columns: const [
                          DataColumn(label: Text('Status')),
                          DataColumn(label: Text('Name')),
                          DataColumn(label: Text('Subject')),
                          DataColumn(label: Text('Date')),
                          DataColumn(label: Text('Action')),
                        ],
                        rows: filtered.map((m) {
                          final date = DateTime.tryParse(m['created_at']);
                          final isUnread = m['status'] == 'unread';
                          return DataRow(
                            color: isUnread ? MaterialStateProperty.all(AppColors.primary.withOpacity(0.05)) : null,
                            cells: [
                              DataCell(StatusBadge.fromString(m['status'])),
                              DataCell(Text(m['name'] ?? '', style: TextStyle(fontWeight: isUnread ? FontWeight.bold : FontWeight.normal))),
                              DataCell(SizedBox(width: 200, child: Text(m['subject'] ?? '', overflow: TextOverflow.ellipsis, style: TextStyle(fontWeight: isUnread ? FontWeight.bold : FontWeight.normal)))),
                              DataCell(Text(date != null ? DateFormat('MMM d, HH:mm').format(date) : '')),
                              DataCell(Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  IconButton(icon: const Icon(Icons.visibility_outlined, size: 20), onPressed: () => _showMessageDetails(m)),
                                  IconButton(icon: const Icon(Icons.delete_outline, size: 20, color: AppColors.destructive), onPressed: () => _deleteMessage(m['id'])),
                                ],
                              )),
                            ],
                          );
                        }).toList(),
                      ),
                    ),
                  ),
                ],
              ),
            ),
    );
  }

  Widget _buildMiniStat(String label, int value, Color color, bool active, VoidCallback onTap) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: active ? color.withOpacity(0.1) : Colors.transparent,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: active ? color : Colors.grey.withOpacity(0.2)),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: TextStyle(fontSize: 10, color: active ? color : Colors.grey, fontWeight: FontWeight.bold)),
              const SizedBox(height: 4),
              Text(value.toString(), style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: active ? color : Colors.black)),
            ],
          ),
        ),
      ),
    );
  }
}

class _MessageDetailsDialog extends StatelessWidget {
  final Map<String, dynamic> message;
  final VoidCallback onDelete;

  const _MessageDetailsDialog({required this.message, required this.onDelete});

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Text(message['subject'] ?? 'Message Details'),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _infoRow('From', message['name'] ?? ''),
            _infoRow('Email', message['email'] ?? ''),
            const Divider(height: 32),
            const Text('Message', style: TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey.withOpacity(0.05),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(message['message'] ?? '', style: const TextStyle(fontSize: 14)),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Close')),
        ElevatedButton(
          onPressed: () {
            final Uri emailLaunchUri = Uri(
              scheme: 'mailto',
              path: message['email'],
              query: 'subject=Re: ${message['subject']}',
            );
            launchUrl(emailLaunchUri);
          },
          child: const Text('Reply via Email'),
        ),
        TextButton(
          onPressed: () {
            Navigator.pop(context);
            onDelete();
          },
          child: const Text('Delete', style: TextStyle(color: AppColors.destructive)),
        ),
      ],
    );
  }

  Widget _infoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4.0),
      child: Row(
        children: [
          Text('$label: ', style: const TextStyle(fontSize: 12, color: Colors.grey)),
          Text(value, style: const TextStyle(fontWeight: FontWeight.bold)),
        ],
      ),
    );
  }
}
