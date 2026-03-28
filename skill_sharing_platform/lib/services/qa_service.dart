import 'dart:convert';
import '../api_service.dart';
import '../constants/app_constant.dart';

class QAService {
  static final _api = ApiService();

  static Future<Map<String, dynamic>> getQuestionsByCourse(int courseId, {int page = 1, int limit = 10, String filter = 'recent'}) async {
    final response = await _api.get(
      '${AppConstants.qaEndpoint}/course/$courseId?page=$page&limit=$limit&filter=$filter',
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>> getQuestionById(int questionId) async {
    final response = await _api.get('${AppConstants.qaEndpoint}/$questionId');
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>> createQuestion(int courseId, String title, String body) async {
    final response = await _api.post(
      AppConstants.qaEndpoint,
      body: {'courseId': courseId, 'title': title, 'body': body},
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>> createAnswer(int questionId, String body) async {
    final response = await _api.post(
      '${AppConstants.qaEndpoint}/$questionId/answers',
      body: {'body': body},
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<void> upvoteQuestion(int questionId) async {
    await _api.put('${AppConstants.qaEndpoint}/$questionId/upvote');
  }

  static Future<void> markResolved(int questionId) async {
    await _api.put('${AppConstants.qaEndpoint}/$questionId/resolve');
  }
}
