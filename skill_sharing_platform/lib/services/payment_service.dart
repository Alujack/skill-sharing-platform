import 'dart:convert';
import '../api_service.dart';
import '../constants/app_constant.dart';

class PaymentService {
  static final _api = ApiService();

  static Future<Map<String, dynamic>> checkout({
    required List<int> courseIds,
    String? paymentMethod,
    String? couponCode,
  }) async {
    final response = await _api.post(
      '${AppConstants.paymentsEndpoint}/checkout',
      body: {
        'courseIds': courseIds,
        'paymentMethod': paymentMethod ?? 'card',
        if (couponCode != null) 'couponCode': couponCode,
      },
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>> getPaymentHistory({int page = 1, int limit = 10}) async {
    final response = await _api.get('${AppConstants.paymentsEndpoint}/history?page=$page&limit=$limit');
    return jsonDecode(response.body)['data'];
  }
}
