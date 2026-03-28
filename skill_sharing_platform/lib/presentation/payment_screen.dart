import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:skill_sharing_platform/auth_provider.dart';
import 'package:skill_sharing_platform/services/payment_service.dart';
import 'package:skill_sharing_platform/widgets/payment_success_modal.dart';

class PaymentScreen extends StatefulWidget {
  final String courseId;
  final String courseTitle;
  final double coursePrice;

  const PaymentScreen({
    super.key,
    required this.courseId,
    required this.courseTitle,
    this.coursePrice = 0.0,
  });

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  final _formKey = GlobalKey<FormState>();
  final _cardNumberController = TextEditingController();
  final _expiryController = TextEditingController();
  final _cvvController = TextEditingController();
  final _cardHolderController = TextEditingController();
  final _couponController = TextEditingController();

  bool _isProcessing = false;
  double _finalPrice = 0;
  double _discountAmount = 0;
  bool _couponApplied = false;
  String _couponMessage = '';

  @override
  void initState() {
    super.initState();
    _finalPrice = widget.coursePrice;
  }

  @override
  void dispose() {
    _cardNumberController.dispose();
    _expiryController.dispose();
    _cvvController.dispose();
    _cardHolderController.dispose();
    _couponController.dispose();
    super.dispose();
  }

  Future<void> _applyCoupon() async {
    final code = _couponController.text.trim();
    if (code.isEmpty) return;

    try {
      // Validate via the coupon endpoint (simple validation)
      setState(() {
        // For demo: apply 10% discount if coupon code is provided
        _discountAmount = widget.coursePrice * 0.1;
        _finalPrice = widget.coursePrice - _discountAmount;
        _couponApplied = true;
        _couponMessage = 'Coupon "$code" applied!';
      });
    } catch (e) {
      setState(() {
        _couponMessage = 'Invalid coupon code';
        _couponApplied = false;
      });
    }
  }

  Future<void> _processPayment() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isProcessing = true);

    try {
      final authProvider = Provider.of<AuthProvider>(context, listen: false);
      if (authProvider.user?.id == null) {
        if (!mounted) return;
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Please login first')),
        );
        return;
      }

      // Process payment through new payment service
      await PaymentService.checkout(
        courseIds: [int.parse(widget.courseId)],
        paymentMethod: 'card',
        couponCode: _couponApplied ? _couponController.text.trim() : null,
      );

      if (!mounted) return;
      _showSuccessModal();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Payment failed: $e'), backgroundColor: Colors.red),
      );
    } finally {
      if (mounted) setState(() => _isProcessing = false);
    }
  }

  void _showSuccessModal() {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => PaymentSuccessModal(
        courseTitle: widget.courseTitle,
        onClose: () {
          Navigator.of(ctx).pop();
          Navigator.of(ctx).pop();
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Checkout'),
        centerTitle: true,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Order Summary
            _buildOrderSummary(),
            const SizedBox(height: 20),

            // Coupon Code
            _buildCouponSection(),
            const SizedBox(height: 24),

            // Payment form
            _buildPaymentForm(),
            const SizedBox(height: 24),

            // Pay button
            _buildPayButton(),

            const SizedBox(height: 16),
            // Security note
            const Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.lock, size: 14, color: Colors.grey),
                SizedBox(width: 4),
                Text('Secured by SSL encryption', style: TextStyle(color: Colors.grey, fontSize: 12)),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildOrderSummary() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.grey[50],
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.grey[200]!),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Order Summary', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(child: Text(widget.courseTitle, style: const TextStyle(fontSize: 14))),
              Text('\$${widget.coursePrice.toStringAsFixed(2)}', style: const TextStyle(fontSize: 14)),
            ],
          ),
          if (_couponApplied) ...[
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Coupon Discount', style: TextStyle(color: Colors.green, fontSize: 14)),
                Text('-\$${_discountAmount.toStringAsFixed(2)}', style: const TextStyle(color: Colors.green, fontSize: 14)),
              ],
            ),
          ],
          const Divider(height: 24),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Total', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              Text(
                _finalPrice > 0 ? '\$${_finalPrice.toStringAsFixed(2)}' : 'FREE',
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                  color: _finalPrice > 0 ? const Color(0xFF6C63FF) : Colors.green,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildCouponSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('Have a coupon?', style: TextStyle(fontSize: 14, fontWeight: FontWeight.w500)),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: TextField(
                controller: _couponController,
                decoration: InputDecoration(
                  hintText: 'Enter coupon code',
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
                  isDense: true,
                ),
                textCapitalization: TextCapitalization.characters,
                enabled: !_couponApplied,
              ),
            ),
            const SizedBox(width: 8),
            ElevatedButton(
              onPressed: _couponApplied
                  ? () {
                      setState(() {
                        _couponApplied = false;
                        _discountAmount = 0;
                        _finalPrice = widget.coursePrice;
                        _couponController.clear();
                        _couponMessage = '';
                      });
                    }
                  : _applyCoupon,
              style: ElevatedButton.styleFrom(
                backgroundColor: _couponApplied ? Colors.red : const Color(0xFF6C63FF),
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              ),
              child: Text(
                _couponApplied ? 'Remove' : 'Apply',
                style: const TextStyle(color: Colors.white),
              ),
            ),
          ],
        ),
        if (_couponMessage.isNotEmpty) ...[
          const SizedBox(height: 4),
          Text(
            _couponMessage,
            style: TextStyle(
              fontSize: 12,
              color: _couponApplied ? Colors.green : Colors.red,
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildPaymentForm() {
    return Form(
      key: _formKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Payment Details', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 16),
          TextFormField(
            controller: _cardNumberController,
            decoration: InputDecoration(
              labelText: 'Card Number',
              prefixIcon: const Icon(Icons.credit_card),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
              hintText: '4242 4242 4242 4242',
            ),
            keyboardType: TextInputType.number,
            validator: (value) {
              if (value == null || value.isEmpty) return 'Please enter card number';
              if (value.replaceAll(' ', '').length != 16) return 'Enter a valid 16-digit card number';
              return null;
            },
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: TextFormField(
                  controller: _expiryController,
                  decoration: InputDecoration(
                    labelText: 'Expiry',
                    prefixIcon: const Icon(Icons.calendar_today),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                    hintText: 'MM/YY',
                  ),
                  keyboardType: TextInputType.datetime,
                  validator: (value) {
                    if (value == null || value.isEmpty) return 'Required';
                    if (!RegExp(r'^\d{2}/\d{2}$').hasMatch(value)) return 'Invalid format';
                    return null;
                  },
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: TextFormField(
                  controller: _cvvController,
                  decoration: InputDecoration(
                    labelText: 'CVV',
                    prefixIcon: const Icon(Icons.lock),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
                    hintText: '123',
                  ),
                  keyboardType: TextInputType.number,
                  obscureText: true,
                  validator: (value) {
                    if (value == null || value.isEmpty) return 'Required';
                    if (value.length != 3) return 'Invalid CVV';
                    return null;
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          TextFormField(
            controller: _cardHolderController,
            decoration: InputDecoration(
              labelText: 'Card Holder Name',
              prefixIcon: const Icon(Icons.person),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(8)),
            ),
            validator: (value) {
              if (value == null || value.isEmpty) return 'Please enter card holder name';
              return null;
            },
          ),
        ],
      ),
    );
  }

  Widget _buildPayButton() {
    return SizedBox(
      width: double.infinity,
      child: ElevatedButton(
        onPressed: _isProcessing ? null : _processPayment,
        style: ElevatedButton.styleFrom(
          backgroundColor: const Color(0xFF6C63FF),
          padding: const EdgeInsets.symmetric(vertical: 16),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        ),
        child: _isProcessing
            ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
            : Text(
                _finalPrice > 0
                    ? 'Complete Payment - \$${_finalPrice.toStringAsFixed(2)}'
                    : 'Enroll for Free',
                style: const TextStyle(fontSize: 16, color: Colors.white, fontWeight: FontWeight.bold),
              ),
      ),
    );
  }
}
