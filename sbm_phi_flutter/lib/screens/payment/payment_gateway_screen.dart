import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../core/theme/app_colors.dart';

class PaymentGatewayScreen extends ConsumerStatefulWidget {
  final String billId;
  final String amount;
  final String description;

  const PaymentGatewayScreen({
    super.key,
    required this.billId,
    required this.amount,
    required this.description,
  });

  @override
  ConsumerState<PaymentGatewayScreen> createState() => _PaymentGatewayScreenState();
}

class _PaymentGatewayScreenState extends ConsumerState<PaymentGatewayScreen> {
  final _nameController = TextEditingController();
  final _cardController = TextEditingController();
  final _expiryController = TextEditingController();
  final _cvvController = TextEditingController();

  bool _processing = false;
  bool _success = false;
  String _paymentRef = '';

  Future<void> _handlePayment() async {
    final user = ref.read(authProvider).user;
    final flatId = ref.read(authProvider).flatId;
    if (user == null || flatId == null) return;

    if (_nameController.text.isEmpty || _cardController.text.isEmpty || _expiryController.text.isEmpty || _cvvController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please fill all card details')));
      return;
    }

    setState(() => _processing = true);

    // Simulate delay
    await Future.delayed(const Duration(seconds: 2));

    try {
      final generatedPaymentRef = 'PAY-${DateTime.now().millisecondsSinceEpoch}-${DateTime.now().microsecond.toString()}';
      final payAmount = num.tryParse(widget.amount) ?? 0;

      // Update bill
      await SupabaseService.client.from('bills').update({
        'status': 'paid',
        'paid_at': DateTime.now().toIso8601String(),
        'payment_reference': generatedPaymentRef,
      }).eq('id', widget.billId);

      // Insert ledger
      await SupabaseService.client.from('ledger').insert({
        'bill_id': widget.billId,
        'flat_id': flatId,
        'user_id': user.id,
        'amount': payAmount,
        'transaction_type': 'credit',
        'description': widget.description,
        'payment_method': 'mock_gateway',
        'payment_reference': generatedPaymentRef,
        'status': 'completed',
      });

      if (mounted) {
        setState(() {
          _success = true;
          _paymentRef = generatedPaymentRef;
          _processing = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _processing = false);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Payment failed: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_success) {
      return Scaffold(
        body: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 400),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(32.0),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: AppColors.success.withOpacity(0.1),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.check_circle, color: AppColors.success, size: 48),
                    ),
                    const SizedBox(height: 24),
                    Text('Payment Successful!', style: AppStyles.h2),
                    const SizedBox(height: 8),
                    Text(
                      '₹${NumberFormat('#,##0').format(num.tryParse(widget.amount) ?? 0)} has been credited.',
                      style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6)),
                    ),
                    const SizedBox(height: 16),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        border: Border.all(color: Theme.of(context).dividerColor),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Text('Ref: $_paymentRef', style: AppStyles.labelSmall),
                    ),
                    const SizedBox(height: 32),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: () => context.go('/bills'),
                        child: const Text('Back to Bills'),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('SocietyPay™'),
        centerTitle: true,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 400),
            child: Column(
              children: [
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(24.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Order Summary', style: AppStyles.h4),
                        const SizedBox(height: 16),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text('Description', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                            Text(widget.description, style: AppStyles.labelMedium),
                          ],
                        ),
                        const SizedBox(height: 16),
                        const Divider(),
                        const SizedBox(height: 16),
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text('Total', style: AppStyles.labelLarge),
                            Text('₹${NumberFormat('#,##0').format(num.tryParse(widget.amount) ?? 0)}', style: AppStyles.h3.copyWith(color: Theme.of(context).primaryColor)),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 24),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(24.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const Icon(Icons.credit_card, size: 20),
                            const SizedBox(width: 8),
                            Text('Card Details', style: AppStyles.h4),
                          ],
                        ),
                        const SizedBox(height: 24),
                        Text('Cardholder Name', style: AppStyles.labelMedium),
                        const SizedBox(height: 8),
                        TextField(
                          controller: _nameController,
                          decoration: const InputDecoration(hintText: 'John Doe'),
                        ),
                        const SizedBox(height: 16),
                        Text('Card Number', style: AppStyles.labelMedium),
                        const SizedBox(height: 8),
                        TextField(
                          controller: _cardController,
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(hintText: '4242 4242 4242 4242'),
                        ),
                        const SizedBox(height: 16),
                        Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('Expiry', style: AppStyles.labelMedium),
                                  const SizedBox(height: 8),
                                  TextField(
                                    controller: _expiryController,
                                    decoration: const InputDecoration(hintText: 'MM/YY'),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('CVV', style: AppStyles.labelMedium),
                                  const SizedBox(height: 8),
                                  TextField(
                                    controller: _cvvController,
                                    obscureText: true,
                                    decoration: const InputDecoration(hintText: '•••'),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 32),
                        SizedBox(
                          width: double.infinity,
                          height: 50,
                          child: ElevatedButton(
                            onPressed: _processing ? null : _handlePayment,
                            child: _processing
                                ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                                : Text('Pay ₹${NumberFormat('#,##0').format(num.tryParse(widget.amount) ?? 0)}', style: const TextStyle(fontSize: 16)),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                TextButton.icon(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.close, size: 16),
                  label: const Text('Cancel Payment'),
                ),
                const SizedBox(height: 8),
                Text(
                  '🔒 This is a mock payment gateway. No real charges will be made.',
                  style: AppStyles.bodySmall.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.5)),
                )
              ],
            ),
          ),
        ),
      ),
    );
  }
}
