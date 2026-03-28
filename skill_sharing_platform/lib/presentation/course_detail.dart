import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:skill_sharing_platform/auth_provider.dart';
import 'package:skill_sharing_platform/constants/app_constant.dart';
import 'package:skill_sharing_platform/presentation/payment_screen.dart';
import 'package:skill_sharing_platform/widgets/video_player.dart';
import 'package:video_player/video_player.dart';
import 'package:skill_sharing_platform/services/course_service.dart';
import 'package:skill_sharing_platform/services/favourite_service.dart';
import 'package:skill_sharing_platform/services/cart_service.dart';
import 'package:skill_sharing_platform/services/review_service.dart';

class CourseDetailPage extends StatefulWidget {
  final int courseId;

  const CourseDetailPage({super.key, required this.courseId});

  @override
  State<CourseDetailPage> createState() => _CourseDetailPageState();
}

class _CourseDetailPageState extends State<CourseDetailPage>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;
  late VideoPlayerController _controller;
  Map<String, dynamic>? courseData;
  Map<String, dynamic>? reviewData;
  bool isLoading = true;
  String errorMessage = '';

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _fetchCourseDetails();
    _controller =
        VideoPlayerController.asset('assets/videos/NextJsOverview.mp4')
          ..initialize().then((_) {
            setState(() {});
          });
    _controller.setLooping(true);
  }

  Future<void> _fetchCourseDetails() async {
    try {
      final data = await CoursesService.getCourseById(widget.courseId);
      Map<String, dynamic>? reviews;
      try {
        reviews = await ReviewService.getCourseReviews(widget.courseId, limit: 5);
      } catch (_) {}

      if (mounted) {
        setState(() {
          courseData = data is Map<String, dynamic> ? data : (data as dynamic)['data'];
          reviewData = reviews;
          isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          isLoading = false;
          errorMessage = 'Failed to load course details';
        });
      }
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }
    if (errorMessage.isNotEmpty) {
      return Scaffold(
        appBar: AppBar(title: const Text('Error')),
        body: Center(child: Text(errorMessage)),
      );
    }
    if (courseData == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Not Found')),
        body: const Center(child: Text('Course not found')),
      );
    }

    final course = courseData!;
    final avgRating = (course['averageRating'] ?? 0).toDouble();
    final totalReviews = course['totalReviews'] ?? course['_count']?['reviews'] ?? 0;
    final totalStudents = course['_count']?['enrollments'] ?? 0;
    final lessons = course['lessons'] as List? ?? [];
    final sections = course['sections'] as List? ?? [];
    final objectives = course['objectives'] as List? ?? [];
    final requirements = course['requirements'] as List? ?? [];
    final price = (course['price'] ?? 0).toDouble();
    final discountPrice = course['discountPrice']?.toDouble();
    final level = course['level'] ?? 'Beginner';
    final language = course['language'] ?? 'English';

    return Scaffold(
      appBar: AppBar(
        title: Text(course['title'] ?? 'Course Details'),
        actions: [
          IconButton(icon: const Icon(Icons.shopping_cart_outlined), onPressed: () => _addToCart(context)),
          IconButton(icon: const Icon(Icons.share), onPressed: () {}),
        ],
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Video Preview
            if (lessons.isNotEmpty)
              VideoPlayerWidget(
                videoUrl: AppConstants.baseUrl + lessons[0]['videoUrl'],
              )
            else
              Container(
                height: 200,
                color: Colors.black87,
                child: const Center(
                  child: Icon(Icons.play_circle_outline, size: 64, color: Colors.white54),
                ),
              ),

            Padding(
              padding: const EdgeInsets.all(16.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Title
                  Text(
                    course['title'] ?? '',
                    style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                  ),
                  if (course['subtitle'] != null) ...[
                    const SizedBox(height: 4),
                    Text(course['subtitle'], style: TextStyle(fontSize: 14, color: Colors.grey[600])),
                  ],
                  const SizedBox(height: 8),
                  Text(
                    course['description'] ?? '',
                    style: TextStyle(color: Colors.grey[700], fontSize: 14),
                    maxLines: 3,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 12),

                  // Rating & Students
                  Row(
                    children: [
                      Text(avgRating.toStringAsFixed(1),
                          style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.amber, fontSize: 16)),
                      const SizedBox(width: 4),
                      ...List.generate(5, (i) => Icon(
                        i < avgRating.round() ? Icons.star : Icons.star_border,
                        color: Colors.amber,
                        size: 16,
                      )),
                      const SizedBox(width: 4),
                      Text('($totalReviews)', style: const TextStyle(color: Colors.blue, fontSize: 12)),
                      const SizedBox(width: 8),
                      Text('$totalStudents students', style: TextStyle(color: Colors.grey[600], fontSize: 12)),
                    ],
                  ),
                  const SizedBox(height: 8),

                  // Instructor
                  Row(children: [
                    const Text('Created by ', style: TextStyle(color: Colors.grey, fontSize: 13)),
                    Text(course['instructor']?['name'] ?? 'Unknown',
                        style: const TextStyle(color: Colors.blue, fontSize: 13)),
                  ]),
                  const SizedBox(height: 4),

                  // Meta info
                  Wrap(
                    spacing: 16,
                    children: [
                      _metaChip(Icons.signal_cellular_alt, level),
                      _metaChip(Icons.language, language),
                      _metaChip(Icons.video_library, '${lessons.length} lessons'),
                      if (course['updatedAt'] != null)
                        _metaChip(Icons.update, 'Updated ${_formatDate(course['updatedAt'])}'),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // Price
                  Row(
                    children: [
                      Text(
                        '\$${(discountPrice ?? price).toStringAsFixed(2)}',
                        style: const TextStyle(fontSize: 28, fontWeight: FontWeight.bold),
                      ),
                      if (discountPrice != null && discountPrice < price) ...[
                        const SizedBox(width: 8),
                        Text('\$${price.toStringAsFixed(2)}',
                            style: const TextStyle(fontSize: 16, color: Colors.grey, decoration: TextDecoration.lineThrough)),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(color: Colors.red, borderRadius: BorderRadius.circular(4)),
                          child: Text('${((1 - discountPrice / price) * 100).round()}% off',
                              style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                        ),
                      ],
                    ],
                  ),
                  const SizedBox(height: 12),

                  // Action Buttons
                  ElevatedButton(
                    onPressed: () => Navigator.push(context, MaterialPageRoute(
                      builder: (_) => PaymentScreen(
                        courseId: widget.courseId.toString(),
                        courseTitle: course['title'] ?? '',
                        coursePrice: discountPrice ?? price,
                      ),
                    )),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF6C63FF),
                      minimumSize: const Size(double.infinity, 50),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                    ),
                    child: const Text('Buy Now', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: () => _addToCart(context),
                          icon: const Icon(Icons.shopping_cart_outlined, size: 18),
                          label: const Text('Add to Cart'),
                          style: OutlinedButton.styleFrom(minimumSize: const Size(0, 44)),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: () => _addToFavorites(context),
                          icon: const Icon(Icons.favorite_border, size: 18, color: Colors.red),
                          label: const Text('Wishlist'),
                          style: OutlinedButton.styleFrom(minimumSize: const Size(0, 44)),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),

                  // Tabs: Overview | Curriculum | Reviews
                  TabBar(
                    controller: _tabController,
                    labelColor: Colors.black,
                    unselectedLabelColor: Colors.grey,
                    indicatorColor: const Color(0xFF6C63FF),
                    tabs: const [
                      Tab(text: 'Overview'),
                      Tab(text: 'Curriculum'),
                      Tab(text: 'Reviews'),
                    ],
                  ),
                  SizedBox(
                    height: 500,
                    child: TabBarView(
                      controller: _tabController,
                      children: [
                        // Overview Tab
                        _buildOverviewTab(objectives, requirements),
                        // Curriculum Tab
                        _buildCurriculumTab(sections, lessons),
                        // Reviews Tab
                        _buildReviewsTab(),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _metaChip(IconData icon, String text) {
    return Row(mainAxisSize: MainAxisSize.min, children: [
      Icon(icon, size: 14, color: Colors.grey),
      const SizedBox(width: 4),
      Text(text, style: const TextStyle(fontSize: 12, color: Colors.grey)),
    ]);
  }

  Widget _buildOverviewTab(List objectives, List requirements) {
    return SingleChildScrollView(
      padding: const EdgeInsets.only(top: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (objectives.isNotEmpty) ...[
            const Text("What you'll learn", style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            ...objectives.map((obj) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.check, color: Color(0xFF6C63FF), size: 20),
                  const SizedBox(width: 8),
                  Expanded(child: Text(obj['text'] ?? '', style: const TextStyle(fontSize: 14))),
                ],
              ),
            )),
            const SizedBox(height: 16),
          ],
          if (requirements.isNotEmpty) ...[
            const Text('Requirements', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            ...requirements.map((req) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(Icons.circle, size: 8, color: Colors.grey),
                  const SizedBox(width: 8),
                  Expanded(child: Text(req['text'] ?? '', style: const TextStyle(fontSize: 14))),
                ],
              ),
            )),
            const SizedBox(height: 16),
          ],
          // Instructor section
          const Text('Instructor', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 8),
          Row(children: [
            CircleAvatar(
              radius: 24,
              backgroundColor: Colors.blue.shade100,
              child: Text(
                (courseData?['instructor']?['name'] ?? 'U')[0].toUpperCase(),
                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 20),
              ),
            ),
            const SizedBox(width: 12),
            Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(courseData?['instructor']?['name'] ?? 'Unknown', style: const TextStyle(fontWeight: FontWeight.bold)),
              if (courseData?['instructor']?['bio'] != null)
                Text(courseData!['instructor']['bio'], style: TextStyle(color: Colors.grey[600], fontSize: 12)),
            ]),
          ]),
        ],
      ),
    );
  }

  Widget _buildCurriculumTab(List sections, List lessons) {
    return SingleChildScrollView(
      padding: const EdgeInsets.only(top: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('${lessons.length} lessons', style: TextStyle(color: Colors.grey[600])),
          const SizedBox(height: 12),
          if (sections.isNotEmpty)
            ...sections.map((section) => ExpansionTile(
              title: Text(section['title'] ?? 'Section', style: const TextStyle(fontWeight: FontWeight.bold)),
              subtitle: Text('${(section['lessons'] as List?)?.length ?? 0} lessons', style: const TextStyle(fontSize: 12)),
              initiallyExpanded: true,
              children: (section['lessons'] as List? ?? []).map<Widget>((lesson) => _lessonTile(lesson)).toList(),
            ))
          else
            ...lessons.map((lesson) => _lessonTile(lesson)),
        ],
      ),
    );
  }

  Widget _lessonTile(Map<String, dynamic> lesson) {
    final isFree = lesson['isFreePreview'] == true;
    final duration = lesson['duration'] ?? 0;
    return ListTile(
      leading: Icon(
        isFree ? Icons.play_circle_filled : Icons.lock_outline,
        color: isFree ? const Color(0xFF6C63FF) : Colors.grey,
      ),
      title: Text(lesson['title'] ?? 'Untitled', style: const TextStyle(fontSize: 14)),
      subtitle: Text(
        duration > 0 ? '${(duration / 60).floor()}:${(duration % 60).toString().padLeft(2, '0')}' : 'Video',
        style: const TextStyle(fontSize: 12),
      ),
      trailing: isFree
          ? const Text('Preview', style: TextStyle(color: Color(0xFF6C63FF), fontSize: 12, fontWeight: FontWeight.bold))
          : null,
      dense: true,
    );
  }

  Widget _buildReviewsTab() {
    final stats = reviewData?['stats'];
    final reviews = (reviewData?['reviews'] as List?) ?? [];

    return SingleChildScrollView(
      padding: const EdgeInsets.only(top: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (stats != null) ...[
            Row(
              children: [
                Column(children: [
                  Text(
                    '${stats['averageRating'] ?? 0}',
                    style: const TextStyle(fontSize: 48, fontWeight: FontWeight.bold, color: Colors.amber),
                  ),
                  Row(children: List.generate(5, (i) => Icon(
                    i < (stats['averageRating'] ?? 0).round() ? Icons.star : Icons.star_border,
                    color: Colors.amber, size: 16,
                  ))),
                  Text('${stats['totalReviews'] ?? 0} reviews', style: const TextStyle(color: Colors.grey)),
                ]),
                const SizedBox(width: 24),
                Expanded(child: _ratingDistribution(stats['ratingDistribution'] ?? {}, stats['totalReviews'] ?? 0)),
              ],
            ),
            const Divider(height: 32),
          ],
          if (reviews.isEmpty)
            const Center(child: Padding(padding: EdgeInsets.all(24), child: Text('No reviews yet', style: TextStyle(color: Colors.grey))))
          else
            ...reviews.map((review) => _reviewCard(review)),
        ],
      ),
    );
  }

  Widget _ratingDistribution(Map<String, dynamic> dist, int total) {
    return Column(
      children: [5, 4, 3, 2, 1].map((star) {
        final count = dist['$star'] ?? 0;
        final pct = total > 0 ? count / total : 0.0;
        return Padding(
          padding: const EdgeInsets.symmetric(vertical: 2),
          child: Row(children: [
            Text('$star', style: const TextStyle(fontSize: 12)),
            const SizedBox(width: 4),
            const Icon(Icons.star, size: 12, color: Colors.amber),
            const SizedBox(width: 8),
            Expanded(
              child: LinearProgressIndicator(
                value: pct,
                backgroundColor: Colors.grey[200],
                valueColor: const AlwaysStoppedAnimation(Colors.amber),
              ),
            ),
            const SizedBox(width: 8),
            Text('$count', style: const TextStyle(fontSize: 12, color: Colors.grey)),
          ]),
        );
      }).toList(),
    );
  }

  Widget _reviewCard(Map<String, dynamic> review) {
    final name = review['student']?['name'] ?? review['student']?['user']?['email'] ?? 'Student';
    final rating = (review['rating'] ?? 0).toDouble();
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            CircleAvatar(radius: 16, child: Text(name[0].toUpperCase(), style: const TextStyle(fontSize: 14))),
            const SizedBox(width: 8),
            Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(name, style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
              Row(children: List.generate(5, (i) => Icon(
                i < rating.round() ? Icons.star : Icons.star_border,
                color: Colors.amber, size: 14,
              ))),
            ]),
          ]),
          if (review['comment'] != null && review['comment'].isNotEmpty) ...[
            const SizedBox(height: 8),
            Text(review['comment'], style: const TextStyle(fontSize: 13)),
          ],
        ],
      ),
    );
  }

  Future<void> _addToCart(BuildContext ctx) async {
    try {
      await CartService.addToCart(widget.courseId);
      if (!mounted) return;
      ScaffoldMessenger.of(ctx).showSnackBar(
        const SnackBar(content: Text('Added to cart!'), backgroundColor: Colors.green),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(ctx).showSnackBar(
        SnackBar(content: Text('$e'), backgroundColor: Colors.red),
      );
    }
  }

  Future<void> _addToFavorites(BuildContext ctx) async {
    try {
      final authProvider = Provider.of<AuthProvider>(ctx, listen: false);
      final userId = authProvider.user?.id;
      if (userId == null) {
        ScaffoldMessenger.of(ctx).showSnackBar(const SnackBar(content: Text('Please login first')));
        return;
      }
      await FavouriteService.addtofavourite(widget.courseId.toString(), userId);
      if (!mounted) return;
      ScaffoldMessenger.of(ctx).showSnackBar(
        const SnackBar(content: Text('Added to wishlist!'), backgroundColor: Colors.green),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(ctx).showSnackBar(
        SnackBar(content: Text('Failed: $e'), backgroundColor: Colors.red),
      );
    }
  }

  String _formatDate(String date) {
    try {
      final d = DateTime.parse(date);
      return '${d.month}/${d.year}';
    } catch (_) {
      return date;
    }
  }
}
