import 'dart:convert';
import '../api_service.dart';
import '../constants/app_constant.dart';

class ReviewService {
  static final _api = ApiService();

  static Future<Map<String, dynamic>> getCourseReviews(int courseId, {int page = 1, int limit = 10, String sortBy = 'recent'}) async {
    final response = await _api.get(
      '${AppConstants.reviewsEndpoint}/course/$courseId?page=$page&limit=$limit&sortBy=$sortBy',
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>> getCourseRating(int courseId) async {
    final response = await _api.get(
      '${AppConstants.reviewsEndpoint}/course/$courseId/rating',
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>> createReview(int courseId, double rating, String comment) async {
    final response = await _api.post(
      AppConstants.reviewsEndpoint,
      body: {'courseId': courseId, 'rating': rating, 'comment': comment},
    );
    return jsonDecode(response.body)['data'];
  }

  static Future<void> updateReview(int reviewId, double rating, String comment) async {
    await _api.put(
      '${AppConstants.reviewsEndpoint}/$reviewId',
      body: {'rating': rating, 'comment': comment},
    );
  }

  static Future<void> deleteReview(int reviewId) async {
    await _api.delete('${AppConstants.reviewsEndpoint}/$reviewId');
  }
}
