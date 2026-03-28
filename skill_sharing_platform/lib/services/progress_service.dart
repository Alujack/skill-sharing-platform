import 'dart:convert';
import '../api_service.dart';
import '../constants/app_constant.dart';

class ProgressService {
  static final _api = ApiService();

  static Future<Map<String, dynamic>> markLessonComplete(int lessonId) async {
    final response = await _api.post(
      '${AppConstants.progressEndpoint}/lesson/$lessonId/complete',
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<void> markLessonIncomplete(int lessonId) async {
    await _api.post('${AppConstants.progressEndpoint}/lesson/$lessonId/incomplete');
  }

  static Future<void> updateWatchTime(int lessonId, int watchTime) async {
    await _api.put(
      '${AppConstants.progressEndpoint}/lesson/$lessonId/watch-time',
      body: {'watchTime': watchTime},
    );
  }

  static Future<Map<String, dynamic>> getCourseProgress(int courseId) async {
    final response = await _api.get(
      '${AppConstants.progressEndpoint}/course/$courseId',
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<List<dynamic>> getAllProgress() async {
    final response = await _api.get('${AppConstants.progressEndpoint}/my-progress');
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>?> getLastAccessed() async {
    final response = await _api.get('${AppConstants.progressEndpoint}/last-accessed');
    return jsonDecode(response.body)['data'];
  }
}
