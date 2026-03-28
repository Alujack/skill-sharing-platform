import 'dart:convert';
import '../api_service.dart';
import '../constants/app_constant.dart';

class CertificateService {
  static final _api = ApiService();

  static Future<Map<String, dynamic>> generateCertificate(int courseId) async {
    final response = await _api.post('${AppConstants.certificatesEndpoint}/course/$courseId');
    return jsonDecode(response.body)['data'];
  }

  static Future<List<dynamic>> getMyCertificates() async {
    final response = await _api.get('${AppConstants.certificatesEndpoint}/my-certificates');
    return jsonDecode(response.body)['data'];
  }

  static Future<Map<String, dynamic>> verifyCertificate(String certificateId) async {
    final response = await _api.get('${AppConstants.certificatesEndpoint}/verify/$certificateId');
    return jsonDecode(response.body)['data'];
  }
}
