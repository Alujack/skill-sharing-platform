import 'dart:convert';
import '../api_service.dart';
import '../constants/app_constant.dart';

class NotificationService {
  static final _api = ApiService();

  static Future<Map<String, dynamic>> getNotifications({int page = 1, int limit = 20}) async {
    final response = await _api.get(
      '${AppConstants.notificationsEndpoint}?page=$page&limit=$limit',
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<int> getUnreadCount() async {
    final response = await _api.get('${AppConstants.notificationsEndpoint}/unread-count');
    return jsonDecode(response.body)['data']['unreadCount'];
  }

  static Future<void> markAsRead(int notificationId) async {
    await _api.put('${AppConstants.notificationsEndpoint}/$notificationId/read');
  }

  static Future<void> markAllAsRead() async {
    await _api.put('${AppConstants.notificationsEndpoint}/read-all');
  }

  static Future<void> deleteNotification(int notificationId) async {
    await _api.delete('${AppConstants.notificationsEndpoint}/$notificationId');
  }
}
