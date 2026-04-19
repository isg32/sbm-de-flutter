import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';
import '../../widgets/status_badge.dart';

class AdminBillingScreen extends ConsumerStatefulWidget {
  const AdminBillingScreen({super.key});

  @override
  ConsumerState<AdminBillingScreen> createState() => _AdminBillingScreenState();
}

class _AdminBillingScreenState extends ConsumerState<AdminBillingScreen> {
  List<dynamic> _bills = [];
  List<dynamic> _flats = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _fetchData();
  }

  Future<void> _fetchData() async {
    final supabase = SupabaseService.client;
    try {
      final billsResponse = await supabase.from('bills').select('*, flats(flat_number, wings(name))').order('created_at', ascending: false).limit(100);
      final flatsResponse = await supabase.from('flats').select('*, wings(name)').order('flat_number', ascending: true);

      if (mounted) {
        setState(() {
          _bills = billsResponse;
          _flats = flatsResponse;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching billing data: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showSingleBillDialog() {
    showDialog(
      context: context,
      builder: (context) => _SingleBillDialog(
        flats: _flats,
        onSuccess: _fetchData,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    num totalCollected = 0;
    num totalPending = 0;
    for (var b in _bills) {
      if (b['status'] == 'paid') {
        totalCollected += b['amount'] ?? 0;
      } else {
        totalPending += b['amount'] ?? 0;
      }
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Billing Engine'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16.0),
            child: ElevatedButton.icon(
              onPressed: _showSingleBillDialog,
              icon: const Icon(Icons.add, size: 16),
              label: const Text('New Bill'),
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
                  Row(
                    children: [
                      _buildMiniStat('Collected', '₹${NumberFormat('#,##0').format(totalCollected)}', AppColors.success),
                      const SizedBox(width: 16),
                      _buildMiniStat('Pending', '₹${NumberFormat('#,##0').format(totalPending)}', AppColors.warning),
                    ],
                  ),
                  const SizedBox(height: 24),
                  Card(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const Padding(
                          padding: EdgeInsets.all(24.0),
                          child: Text('Recent Bills', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                        ),
                        const Divider(height: 1),
                        SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          child: DataTable(
                            columns: const [
                              DataColumn(label: Text('Flat')),
                              DataColumn(label: Text('Month')),
                              DataColumn(label: Text('Amount')),
                              DataColumn(label: Text('Due Date')),
                              DataColumn(label: Text('Status')),
                            ],
                            rows: _bills.map((bill) {
                              final date = bill['due_date'] != null ? DateTime.tryParse(bill['due_date']) : null;
                              return DataRow(cells: [
                                DataCell(Text('${bill['flats']?['wings']?['name'] ?? ''}-${bill['flats']?['flat_number'] ?? ''}')),
                                DataCell(Text(bill['billing_month'] ?? '')),
                                DataCell(Text('₹${NumberFormat('#,##0').format(bill['amount'] ?? 0)}')),
                                DataCell(Text(date != null ? DateFormat('MMM d, yyyy').format(date) : '')),
                                DataCell(StatusBadge.fromString(bill['status'])),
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
            Text(label, style: TextStyle(fontSize: 12, color: color)),
            const SizedBox(height: 4),
            Text(value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: color)),
          ],
        ),
      ),
    );
  }
}

class _SingleBillDialog extends StatefulWidget {
  final List<dynamic> flats;
  final VoidCallback onSuccess;

  const _SingleBillDialog({required this.flats, required this.onSuccess});

  @override
  State<_SingleBillDialog> createState() => _SingleBillDialogState();
}

class _SingleBillDialogState extends State<_SingleBillDialog> {
  final _formKey = GlobalKey<FormState>();
  String? _flatId;
  final _amountController = TextEditingController(text: '5000');
  final _monthController = TextEditingController(text: DateFormat('MMMM yyyy').format(DateTime.now()));
  DateTime _dueDate = DateTime.now().add(const Duration(days: 15));
  final _descController = TextEditingController(text: 'Monthly Maintenance');
  bool _saving = false;

  Future<void> _save() async {
    if (!_formKey.currentState!.validate() || _flatId == null) return;
    setState(() => _saving = true);
    final supabase = SupabaseService.client;

    try {
      await supabase.from('bills').insert({
        'flat_id': _flatId,
        'amount': double.parse(_amountController.text),
        'billing_month': _monthController.text,
        'due_date': _dueDate.toIso8601String(),
        'description': _descController.text,
        'status': 'unpaid',
      });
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
      title: const Text('Create Single Bill'),
      content: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              DropdownButtonFormField<String>(
                value: _flatId,
                decoration: const InputDecoration(labelText: 'Select Flat'),
                items: widget.flats.map((f) => DropdownMenuItem(value: f['id'].toString(), child: Text('${f['wings']?['name']}-${f['flat_number']}'))).toList(),
                onChanged: (v) => setState(() => _flatId = v),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _amountController,
                decoration: const InputDecoration(labelText: 'Amount (₹)'),
                keyboardType: TextInputType.number,
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _monthController,
                decoration: const InputDecoration(labelText: 'Billing Month'),
              ),
              const SizedBox(height: 16),
              InkWell(
                onTap: () async {
                  final date = await showDatePicker(
                    context: context,
                    initialDate: _dueDate,
                    firstDate: DateTime.now(),
                    lastDate: DateTime.now().add(const Duration(days: 365)),
                  );
                  if (date != null) setState(() => _dueDate = date);
                },
                child: InputDecorator(
                  decoration: const InputDecoration(labelText: 'Due Date'),
                  child: Text(DateFormat('MMM d, yyyy').format(_dueDate)),
                ),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _descController,
                decoration: const InputDecoration(labelText: 'Description'),
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
        ElevatedButton(
          onPressed: _saving ? null : _save,
          child: _saving ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2)) : const Text('Create Bill'),
        ),
      ],
    );
  }
}
