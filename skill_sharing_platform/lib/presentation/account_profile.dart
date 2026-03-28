import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:skill_sharing_platform/auth_provider.dart';
import 'package:skill_sharing_platform/widgets/become_instructor.dart';
import 'package:skill_sharing_platform/presentation/notifications_page.dart';
import 'package:skill_sharing_platform/presentation/cart_page.dart';
import 'package:skill_sharing_platform/presentation/certificates_page.dart';

class AccountPage extends StatelessWidget {
  const AccountPage({super.key});

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.user;

    return Scaffold(
      backgroundColor: Colors.white,
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        title: const Text('Account', style: TextStyle(fontWeight: FontWeight.bold, color: Colors.black)),
        centerTitle: true,
        actions: [
          IconButton(
            icon: const Icon(Icons.shopping_cart_outlined, color: Colors.black),
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const CartPage())),
          ),
          IconButton(
            icon: const Icon(Icons.notifications_outlined, color: Colors.black),
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsPage())),
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(3),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            CircleAvatar(
              radius: 50,
              backgroundImage: user?.profileImage != null
                  ? NetworkImage(user!.profileImage!)
                  : const AssetImage('assets/images/profile.jpg') as ImageProvider,
            ),
            const SizedBox(height: 12),
            Text(
              user?.name ?? 'Guest',
              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 4),
            Text(
              user?.email ?? '',
              style: const TextStyle(color: Color(0xFF666666)),
            ),
            if (user?.role != null) ...[
              const SizedBox(height: 4),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                decoration: BoxDecoration(
                  color: const Color(0xFF6C63FF).withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(user!.role, style: const TextStyle(color: Color(0xFF6C63FF), fontSize: 12, fontWeight: FontWeight.w500)),
              ),
            ],
            const SizedBox(height: 8),
            if (authProvider.isAuthenticated &&
                user!.role != 'Instructor' &&
                user.role != 'Student')
              GestureDetector(
                onTap: () {
                  showDialog<bool>(
                    context: context,
                    builder: (ctx) => BecomeInstructorDialog(userId: user.id),
                  );
                },
                child: const Text(
                  'Become an instructor',
                  style: TextStyle(color: Color(0xFF6C63FF), fontWeight: FontWeight.bold),
                ),
              ),
            const Divider(height: 32),
            Expanded(
              child: ListView(
                children: [
                  _buildOptionItem(context, 'My Certificates', Icons.workspace_premium, () {
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const CertificatesPage()));
                  }),
                  _buildOptionItem(context, 'Shopping Cart', Icons.shopping_cart_outlined, () {
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const CartPage()));
                  }),
                  _buildOptionItem(context, 'Notifications', Icons.notifications_outlined, () {
                    Navigator.push(context, MaterialPageRoute(builder: (_) => const NotificationsPage()));
                  }),
                  _buildOptionItem(context, 'Payment History', Icons.receipt_long, () {}),
                  const Divider(),
                  _buildOptionItem(context, 'Download Options', Icons.download, () {}),
                  _buildOptionItem(context, 'Video Playback Options', Icons.play_circle_outline, () {}),
                  _buildOptionItem(context, 'Privacy Settings', Icons.lock_outline, () {}),
                  _buildOptionItem(context, 'Language Preferences', Icons.language, () {}),
                  _buildOptionItem(context, 'Help and Support', Icons.help_outline, () {}),
                ],
              ),
            ),
            if (authProvider.isAuthenticated)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 8),
                child: TextButton(
                  onPressed: () => authProvider.logout(),
                  child: const Text(
                    'Sign Out',
                    style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold, fontSize: 16),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildOptionItem(BuildContext context, String title, IconData icon, VoidCallback onTap) {
    return ListTile(
      leading: Icon(icon, color: Colors.grey[700], size: 22),
      title: Text(title, style: const TextStyle(fontSize: 15)),
      trailing: const Icon(Icons.arrow_forward_ios, size: 14),
      onTap: onTap,
    );
  }
}
