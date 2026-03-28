import 'dart:convert';
import '../api_service.dart';
import '../constants/app_constant.dart';

class NoteService {
  static final _api = ApiService();

  static Future<List<dynamic>> getLessonNotes(int lessonId) async {
    final response = await _api.get('${AppConstants.notesEndpoint}/lesson/$lessonId');
    return jsonDecode(response.body)['data'];
  }

  static Future<List<dynamic>> getCourseNotes(int courseId) async {
    final response = await _api.get('${AppConstants.notesEndpoint}/course/$courseId');
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>> createNote(int lessonId, String content, {int timestamp = 0}) async {
    final response = await _api.post(
      AppConstants.notesEndpoint,
      body: {'lessonId': lessonId, 'content': content, 'timestamp': timestamp},
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<void> updateNote(int noteId, String content) async {
    await _api.put('${AppConstants.notesEndpoint}/$noteId', body: {'content': content});
  }

  static Future<void> deleteNote(int noteId) async {
    await _api.delete('${AppConstants.notesEndpoint}/$noteId');
  }
}
