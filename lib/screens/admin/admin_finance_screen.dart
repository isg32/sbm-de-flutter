import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/status_badge.dart';

class AdminFinanceScreen extends ConsumerStatefulWidget {
  const AdminFinanceScreen({super.key});

  @override
  ConsumerState<AdminFinanceScreen> createState() => _AdminFinanceScreenState();
}

class _AdminFinanceScreenState extends ConsumerState<AdminFinanceScreen> {
  num _balance = 0;
  List<dynamic> _ledger = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _fetchData();
  }

  Future<void> _fetchData() async {
    final supabase = SupabaseService.client;
    try {
      final accountRes = await supabase.from('society_account').select('*').limit(1).maybeSingle();
      final ledgerRes = await supabase.from('ledger').select('*').order('created_at', ascending: false).limit(100);
      final profilesRes = await supabase.from('profiles').select('id, full_name');
      final flatsRes = await supabase.from('flats').select('id, flat_number, wings(name)');

      Map<String, String> profileMap = {};
      for (var p in profilesRes) {
        profileMap[p['id']] = p['full_name'];
      }

      Map<String, String> flatMap = {};
      for (var f in flatsRes) {
        flatMap[f['id']] = '${f['wings']?['name'] ?? ''}-${f['flat_number']}';
      }

      final enriched = ledgerRes.map((entry) => {
        ...entry,
        'resident_name': profileMap[entry['user_id']] ?? 'Unknown',
        'flat_label': entry['flat_id'] != null ? flatMap[entry['flat_id']] ?? 'N/A' : 'N/A',
      }).toList();

      if (mounted) {
        setState(() {
          _balance = accountRes?['balance'] ?? 0;
          _ledger = enriched;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching finance: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showAdjustDialog() {
    showDialog(
      context: context,
      builder: (context) => _AdjustDialog(onSuccess: _fetchData),
    );
  }

  @override
  Widget build(BuildContext context) {
    num totalCredits = 0;
    num totalDebits = 0;
    for (var e in _ledger) {
      if (e['status'] == 'completed') {
        if (e['transaction_type'] == 'credit') totalCredits += e['amount'];
        else totalDebits += e['amount'];
      }
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Finance & Ledger')),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      _buildMiniStat('Society Balance', '₹${NumberFormat('#,##0').format(_balance)}', AppColors.primary),
                      const SizedBox(width: 16),
                      _buildMiniStat('Credits', '₹${NumberFormat('#,##0').format(totalCredits)}', AppColors.success),
                      const SizedBox(width: 16),
                      _buildMiniStat('Debits', '₹${NumberFormat('#,##0').format(totalDebits)}', AppColors.destructive),
                    ],
                  ),
                  const SizedBox(height: 24),
                  Row(
                    children: [
                      ElevatedButton.icon(
                        onPressed: _showAdjustDialog,
                        icon: const Icon(Icons.add, size: 16),
                        label: const Text('Manual Adjustment'),
                      ),
                      const SizedBox(width: 16),
                      OutlinedButton.icon(
                        onPressed: _fetchData,
                        icon: const Icon(Icons.refresh, size: 16),
                        label: const Text('Refresh'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  Card(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const Padding(
                          padding: EdgeInsets.all(24.0),
                          child: Text('Transaction Ledger', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                        ),
                        const Divider(height: 1),
                        SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          child: DataTable(
                            columns: const [
                              DataColumn(label: Text('Date')),
                              DataColumn(label: Text('Type')),
                              DataColumn(label: Text('Resident')),
                              DataColumn(label: Text('Flat')),
                              DataColumn(label: Text('Description')),
                              DataColumn(label: Text('Amount')),
                            ],
                            rows: _ledger.map((entry) {
                              final date = DateTime.tryParse(entry['created_at']);
                              final isCredit = entry['transaction_type'] == 'credit';
                              return DataRow(cells: [
                                DataCell(Text(date != null ? DateFormat('MMM d, yyyy').format(date) : '')),
                                DataCell(StatusBadge(
                                  text: entry['transaction_type'].toString().toUpperCase(),
                                  variant: isCredit ? BadgeVariant.success : BadgeVariant.destructive,
                                )),
                                DataCell(Text(entry['resident_name'] ?? '')),
                                DataCell(Text(entry['flat_label'] ?? '')),
                                DataCell(SizedBox(width: 150, child: Text(entry['description'] ?? '', overflow: TextOverflow.ellipsis))),
                                DataCell(Text(
                                  '${isCredit ? "+" : "−"}₹${NumberFormat('#,##0').format(entry['amount'])}',
                                  style: TextStyle(fontWeight: FontWeight.bold, color: isCredit ? AppColors.success : AppColors.destructive),
                                )),
                              ]);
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

  Widget _buildMiniStat(String label, String value, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: color.withOpacity(0.2)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: TextStyle(fontSize: 10, color: color, fontWeight: FontWeight.bold)),
            const SizedBox(height: 4),
            Text(value, style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: color)),
          ],
        ),
      ),
    );
  }
}

class _AdjustDialog extends StatefulWidget {
  final VoidCallback onSuccess;
  const _AdjustDialog({required this.onSuccess});

  @override
  State<_AdjustDialog> createState() => _AdjustDialogState();
}

class _AdjustDialogState extends State<_AdjustDialog> {
  final _formKey = GlobalKey<FormState>();
  String _type = 'credit';
  final _amountController = TextEditingController();
  final _descController = TextEditingController();
  bool _saving = false;

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _saving = true);
    final supabase = SupabaseService.client;
    final user = supabase.auth.currentUser;
    if (user == null) return;

    final amount = double.parse(_amountController.text);

    try {
      // 1. Insert Ledger
      await supabase.from('ledger').insert({
        'user_id': user.id,
        'amount': amount,
        'transaction_type': _type,
        'description': _descController.text,
        'payment_method': 'manual_adjustment',
        'payment_reference': 'ADJ-${DateTime.now().millisecondsSinceEpoch}',
        'status': 'completed',
      });

      // 2. Update Balance
      final account = await supabase.from('society_account').select('*').limit(1).maybeSingle();
      if (account != null) {
        final newBalance = _type == 'credit' ? (account['balance'] + amount) : (account['balance'] - amount);
        await supabase.from('society_account').update({'balance': newBalance}).eq('id', account['id']);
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
      title: const Text('Manual Adjustment'),
      content: Form(
        key: _formKey,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            DropdownButtonFormField<String>(
              value: _type,
              items: const [
                DropdownMenuItem(value: 'credit', child: Text('Credit (In)')),
                DropdownMenuItem(value: 'debit', child: Text('Debit (Out)')),
              ],
              onChanged: (v) => setState(() => _type = v!),
              decoration: const InputDecoration(labelText: 'Type'),
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _amountController,
              decoration: const InputDecoration(labelText: 'Amount (₹)'),
              keyboardType: TextInputType.number,
              validator: (v) => v!.isEmpty ? 'Required' : null,
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _descController,
              decoration: const InputDecoration(labelText: 'Description'),
              validator: (v) => v!.isEmpty ? 'Required' : null,
            ),
          ],
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _saving ? null : _save,
          child: _saving ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)) : const Text('Record'),
        ),
      ],
    );
  }
}
