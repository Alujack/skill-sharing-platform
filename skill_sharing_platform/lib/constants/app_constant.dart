class AppConstants {
  // API Configuration
  static const String baseUrl = 'http://192.168.1.153:4000';
  static const String apiVersion = 'v1';
  static const String apiPrefix = '$baseUrl/$apiVersion';

  // API Endpoints
  static const String authEndpoint = '$apiPrefix/auth';
  static const String coursesEndpoint = '$apiPrefix/courses';
  static const String enrollmentsEndpoint = '$apiPrefix/enrollments';
  static const String instructorEndpoint = '$apiPrefix/instructor';
  static const String studentEndpoint = '$apiPrefix/student';
  static const String usersEndpoint = '$apiPrefix/users';
  static const String dashboardEndpoint = '$apiPrefix/dashboard';
  static const String categoriesEndpoint = '$apiPrefix/categories';
  static const String lessonEndpoint = '$apiPrefix/lesson';
  static const String wishlistEndpoint = '$apiPrefix/wishlist';

  // New Udemy-like feature endpoints
  static const String reviewsEndpoint = '$apiPrefix/reviews';
  static const String progressEndpoint = '$apiPrefix/progress';
  static const String sectionsEndpoint = '$apiPrefix/sections';
  static const String cartEndpoint = '$apiPrefix/cart';
  static const String couponsEndpoint = '$apiPrefix/coupons';
  static const String qaEndpoint = '$apiPrefix/qa';
  static const String notificationsEndpoint = '$apiPrefix/notifications';
  static const String certificatesEndpoint = '$apiPrefix/certificates';
  static const String notesEndpoint = '$apiPrefix/notes';
  static const String paymentsEndpoint = '$apiPrefix/payments';
  static const String earningsEndpoint = '$apiPrefix/earnings';
  static const String announcementsEndpoint = '$apiPrefix/announcements';

  // Auth Endpoints
  static String loginEndpoint = '$authEndpoint/login';
  static String registerEndpoint = '$authEndpoint/register';
  static String refreshTokenEndpoint = '$authEndpoint/refresh-token';
  static String forgotPasswordEndpoint = '$authEndpoint/forgot-password';
  static String resetPasswordEndpoint = '$authEndpoint/reset-password';
  static String getCurrentUser = '$authEndpoint/me';

  // Other constants
  static const String appName = 'SkillShare';
  static const String appVersion = '1.0.0';

  // API Headers
  static const Map<String, String> defaultHeaders = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  // Storage Keys
  static const String tokenKey = 'auth_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userKey = 'user_data';
}
