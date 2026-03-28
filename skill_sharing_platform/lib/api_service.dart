import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:connectivity_plus/connectivity_plus.dart';

class ApiService {
  final http.Client client;
  final Connectivity connectivity;

  /// Static token holder — set by AuthProvider/AuthService after login
  static String? authToken;

  ApiService({
    http.Client? client,
    Connectivity? connectivity,
  })  : client = client ?? http.Client(),
        connectivity = connectivity ?? Connectivity();

  static const Map<String, String> _defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  Map<String, String> _buildHeaders({Map<String, String>? headers}) {
    final Map<String, String> mergedHeaders = {..._defaultHeaders};
    if (authToken != null && authToken!.isNotEmpty) {
      mergedHeaders['Authorization'] = 'Bearer $authToken';
    }
    if (headers != null) {
      mergedHeaders.addAll(headers);
    }
    return mergedHeaders;
  }

  Future<http.Response> get(String endpoint, {Map<String, String>? headers}) {
    final h = _buildHeaders(headers: headers);
    return _makeRequest(
      () => client.get(Uri.parse(endpoint), headers: h),
    );
  }

  Future<http.Response> post(String endpoint, {dynamic body, Map<String, String>? headers}) {
    final h = _buildHeaders(headers: headers);
    return _makeRequest(
      () => client.post(
        Uri.parse(endpoint),
        headers: h,
        body: body is String ? body : jsonEncode(body),
      ),
    );
  }

  Future<http.Response> put(String endpoint, {dynamic body, Map<String, String>? headers}) {
    final h = _buildHeaders(headers: headers);
    return _makeRequest(
      () => client.put(
        Uri.parse(endpoint),
        headers: h,
        body: body is String ? body : jsonEncode(body),
      ),
    );
  }

  Future<http.Response> patch(String endpoint, {dynamic body, Map<String, String>? headers}) {
    final h = _buildHeaders(headers: headers);
    return _makeRequest(
      () => client.patch(
        Uri.parse(endpoint),
        headers: h,
        body: body is String ? body : jsonEncode(body),
      ),
    );
  }

  Future<http.Response> delete(String endpoint, {Map<String, String>? headers}) {
    final h = _buildHeaders(headers: headers);
    return _makeRequest(
      () => client.delete(Uri.parse(endpoint), headers: h),
    );
  }

  Future<http.Response> _makeRequest(Future<http.Response> Function() request) async {
    final connectivityResult = await connectivity.checkConnectivity();
    if (connectivityResult == ConnectivityResult.none) {
      throw ApiException('No internet connection', 0);
    }

    try {
      final response = await request().timeout(const Duration(seconds: 30));
      return response;
    } on TimeoutException {
      throw ApiException('Request timed out', 408);
    } on http.ClientException catch (e) {
      throw ApiException(e.message, 0);
    }
  }

  void dispose() {
    client.close();
  }
}

class ApiException implements Exception {
  final String message;
  final int statusCode;
  var responseData;

  ApiException(this.message, this.statusCode, [response]);

  @override
  String toString() => 'ApiException: $message (Status $statusCode)';
}
