import 'package:flutter/material.dart';
import '../services/cart_service.dart';
import 'payment_screen.dart';

class CartPage extends StatefulWidget {
  const CartPage({super.key});

  @override
  State<CartPage> createState() => _CartPageState();
}

class _CartPageState extends State<CartPage> {
  Map<String, dynamic>? _cartData;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadCart();
  }

  Future<void> _loadCart() async {
    try {
      final data = await CartService.getCart();
      if (mounted) setState(() { _cartData = data; _isLoading = false; });
    } catch (e) {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _removeItem(int courseId) async {
    try {
      await CartService.removeFromCart(courseId);
      _loadCart();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error: $e')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final items = (_cartData?['items'] as List?) ?? [];
    final totalPrice = (_cartData?['totalPrice'] ?? 0).toDouble();

    return Scaffold(
      appBar: AppBar(
        title: Text('Shopping Cart (${items.length})'),
        actions: [
          if (items.isNotEmpty)
            TextButton(
              onPressed: () async {
                await CartService.clearCart();
                _loadCart();
              },
              child: const Text('Clear', style: TextStyle(color: Colors.red)),
            ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : items.isEmpty
              ? const Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.shopping_cart_outlined, size: 64, color: Colors.grey),
                      SizedBox(height: 16),
                      Text('Your cart is empty', style: TextStyle(color: Colors.grey, fontSize: 16)),
                      SizedBox(height: 8),
                      Text('Browse courses to add them here', style: TextStyle(color: Colors.grey, fontSize: 13)),
                    ],
                  ),
                )
              : Column(
                  children: [
                    Expanded(
                      child: RefreshIndicator(
                        onRefresh: _loadCart,
                        child: ListView.builder(
                          padding: const EdgeInsets.all(16),
                          itemCount: items.length,
                          itemBuilder: (context, index) {
                            final item = items[index];
                            final course = item['course'];
                            final price = (course['discountPrice'] ?? course['price'] ?? 0).toDouble();
                            final originalPrice = (course['price'] ?? 0).toDouble();

                            return Dismissible(
                              key: Key('${course['id']}'),
                              direction: DismissDirection.endToStart,
                              background: Container(
                                alignment: Alignment.centerRight,
                                padding: const EdgeInsets.only(right: 16),
                                color: Colors.red,
                                child: const Icon(Icons.delete, color: Colors.white),
                              ),
                              onDismissed: (_) => _removeItem(course['id']),
                              child: Card(
                                margin: const EdgeInsets.only(bottom: 12),
                                child: Padding(
                                  padding: const EdgeInsets.all(12),
                                  child: Row(
                                    children: [
                                      // Thumbnail
                                      Container(
                                        width: 80, height: 60,
                                        decoration: BoxDecoration(
                                          color: Colors.grey[200],
                                          borderRadius: BorderRadius.circular(8),
                                        ),
                                        child: course['thumbnail'] != null
                                            ? ClipRRect(
                                                borderRadius: BorderRadius.circular(8),
                                                child: Image.network(course['thumbnail'], fit: BoxFit.cover),
                                              )
                                            : const Icon(Icons.play_circle_outline, color: Colors.grey),
                                      ),
                                      const SizedBox(width: 12),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment: CrossAxisAlignment.start,
                                          children: [
                                            Text(course['title'] ?? '', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14), maxLines: 2, overflow: TextOverflow.ellipsis),
                                            const SizedBox(height: 4),
                                            Text(course['instructor']?['name'] ?? '', style: TextStyle(color: Colors.grey[600], fontSize: 12)),
                                            const SizedBox(height: 4),
                                            Row(children: [
                                              if (course['averageRating'] != null) ...[
                                                Text('${course['averageRating']}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
                                                const Icon(Icons.star, size: 12, color: Colors.amber),
                                                const SizedBox(width: 4),
                                              ],
                                              Text('\$${price.toStringAsFixed(2)}',
                                                  style: const TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF6C63FF))),
                                              if (price < originalPrice) ...[
                                                const SizedBox(width: 4),
                                                Text('\$${originalPrice.toStringAsFixed(2)}',
                                                    style: const TextStyle(fontSize: 11, color: Colors.grey, decoration: TextDecoration.lineThrough)),
                                              ],
                                            ]),
                                          ],
                                        ),
                                      ),
                                      IconButton(
                                        icon: const Icon(Icons.close, size: 18),
                                        onPressed: () => _removeItem(course['id']),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            );
                          },
                        ),
                      ),
                    ),
                    // Checkout bar
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.1), blurRadius: 8, offset: const Offset(0, -2))],
                      ),
                      child: Row(
                        children: [
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text('Total', style: TextStyle(color: Colors.grey, fontSize: 12)),
                              Text('\$${totalPrice.toStringAsFixed(2)}',
                                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                            ],
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: ElevatedButton(
                              onPressed: () {
                                // Navigate to checkout for all cart items
                                final courseIds = items.map<String>((i) => '${i['course']['id']}').join(',');
                                Navigator.push(context, MaterialPageRoute(
                                  builder: (_) => PaymentScreen(
                                    courseId: courseIds,
                                    courseTitle: '${items.length} courses',
                                    coursePrice: totalPrice,
                                  ),
                                ));
                              },
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFF6C63FF),
                                padding: const EdgeInsets.symmetric(vertical: 14),
                                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                              ),
                              child: const Text('Checkout', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
    );
  }
}
