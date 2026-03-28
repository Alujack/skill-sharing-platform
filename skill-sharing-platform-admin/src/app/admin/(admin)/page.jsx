'use client';
import { useEffect } from 'react';
import { useDashboardStore } from '@/store/dashboardStore';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Card from '@/components/ui/Card';
import { Users, GraduationCap, BookOpen, TrendingUp, DollarSign, Award, Star, Clock, ShieldCheck, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { data, loading, error, fetchCounts } = useDashboardStore();

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  const stats = [
    { label: 'Total Users', value: data?.totalUsers, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Total Students', value: data?.totalStudents, icon: GraduationCap, color: 'text-green-400', bg: 'bg-green-400/10' },
    { label: 'Total Instructors', value: data?.totalInstructors, icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Total Courses', value: data?.totalCourses, icon: TrendingUp, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
    { label: 'Total Enrollments', value: data?.totalEnrollments, icon: Award, color: 'text-pink-400', bg: 'bg-pink-400/10' },
    { label: 'Total Revenue', value: data?.totalRevenue ? `$${data.totalRevenue.toLocaleString()}` : '$0', icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Total Reviews', value: data?.totalReviews, icon: Star, color: 'text-orange-400', bg: 'bg-orange-400/10' },
    { label: 'Certificates Issued', value: data?.totalCertificates, icon: ShieldCheck, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  ];

  const monthlyData = (data?.monthlyEnrollments || []).map(item => ({
    month: new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    enrollments: item.count
  }));

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <div className="flex gap-3">
          {data?.pendingCourses > 0 && (
            <Link href="/admin/pending-courses" className="flex items-center gap-2 px-4 py-2 bg-yellow-600 rounded-lg text-sm hover:bg-yellow-700 transition">
              <AlertCircle className="w-4 h-4" />
              {data.pendingCourses} Pending Courses
            </Link>
          )}
          {data?.pendingInstructors > 0 && (
            <Link href="/admin/instructors" className="flex items-center gap-2 px-4 py-2 bg-orange-600 rounded-lg text-sm hover:bg-orange-700 transition">
              <Clock className="w-4 h-4" />
              {data.pendingInstructors} Pending Instructors
            </Link>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-4 bg-gray-800 rounded-lg shadow-lg">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm text-gray-400">{stat.label}</p>
                <p className="text-2xl font-bold">{loading ? '...' : (stat.value ?? 0)}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <Card className="p-6 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-lg font-bold mb-4">Monthly Enrollments</h2>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="enrollments" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">No enrollment data yet</div>
          )}
        </Card>

        {/* Top Courses */}
        <Card className="p-6 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-lg font-bold mb-4">Top Courses by Enrollment</h2>
          <div className="space-y-3">
            {(data?.topCourses || []).map((course, index) => (
              <div key={course.id} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                    index === 1 ? 'bg-gray-400/20 text-gray-300' :
                    index === 2 ? 'bg-amber-600/20 text-amber-500' :
                    'bg-gray-600/20 text-gray-400'
                  }`}>
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-sm">{course.title}</p>
                    <p className="text-xs text-gray-400">by {course.instructor?.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-400">{course._count?.enrollments || 0}</p>
                  <p className="text-xs text-gray-400">enrollments</p>
                </div>
              </div>
            ))}
            {(!data?.topCourses || data.topCourses.length === 0) && (
              <p className="text-gray-500 text-center py-8">No courses yet</p>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Enrollments */}
      <Card className="p-6 bg-gray-800 rounded-lg shadow-lg mt-6">
        <h2 className="text-lg font-bold mb-4">Recent Enrollments</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-3 px-4">Student</th>
                <th className="text-left py-3 px-4">Course</th>
                <th className="text-left py-3 px-4">Price</th>
                <th className="text-left py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentEnrollments || []).map((enrollment) => (
                <tr key={enrollment.id} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                  <td className="py-3 px-4">
                    <p className="font-medium">{enrollment.student?.name || 'Unknown'}</p>
                    <p className="text-xs text-gray-400">{enrollment.student?.user?.email}</p>
                  </td>
                  <td className="py-3 px-4">{enrollment.course?.title}</td>
                  <td className="py-3 px-4 text-green-400">${enrollment.course?.price || 0}</td>
                  <td className="py-3 px-4 text-gray-400">{new Date(enrollment.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(!data?.recentEnrollments || data.recentEnrollments.length === 0) && (
                <tr><td colSpan={4} className="text-center py-8 text-gray-500">No recent enrollments</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <Card className="p-4 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-lg font-bold mb-3">User Management</h2>
          <div className="space-y-2">
            <Link href="/admin/student" className="block p-2 rounded hover:bg-gray-700 transition text-sm text-gray-300">Student Management</Link>
            <Link href="/admin/instructors" className="block p-2 rounded hover:bg-gray-700 transition text-sm text-gray-300">Instructor Management</Link>
          </div>
        </Card>
        <Card className="p-4 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-lg font-bold mb-3">Course Management</h2>
          <div className="space-y-2">
            <Link href="/admin/course-management" className="block p-2 rounded hover:bg-gray-700 transition text-sm text-gray-300">All Courses</Link>
            <Link href="/admin/pending-courses" className="block p-2 rounded hover:bg-gray-700 transition text-sm text-gray-300">Pending Approvals</Link>
            <Link href="/admin/category" className="block p-2 rounded hover:bg-gray-700 transition text-sm text-gray-300">Categories</Link>
          </div>
        </Card>
        <Card className="p-4 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-lg font-bold mb-3">Business</h2>
          <div className="space-y-2">
            <Link href="/admin/coupons" className="block p-2 rounded hover:bg-gray-700 transition text-sm text-gray-300">Coupon Management</Link>
            <Link href="/admin/revenue" className="block p-2 rounded hover:bg-gray-700 transition text-sm text-gray-300">Revenue & Analytics</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
