import 'dart:convert';
import '../api_service.dart';
import '../constants/app_constant.dart';

class CartService {
  static final _api = ApiService();

  static Future<Map<String, dynamic>> getCart() async {
    final response = await _api.get(AppConstants.cartEndpoint);
    return jsonDecode(response.body)['data'];
  }

  static Future<void> addToCart(int courseId) async {
    await _api.post(AppConstants.cartEndpoint, body: {'courseId': courseId});
  }

  static Future<void> removeFromCart(int courseId) async {
    await _api.delete('${AppConstants.cartEndpoint}/$courseId');
  }

  static Future<void> clearCart() async {
    await _api.delete('${AppConstants.cartEndpoint}/clear');
  }
}
