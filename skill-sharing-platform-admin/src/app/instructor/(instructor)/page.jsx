'use client';
import { useEffect, useState } from 'react';
import { useInstructorDashboardQuery } from '@/entities/instructor/useInstructorDashboard.query';
import { useQuery } from '@tanstack/react-query';
import { getMyEarnings } from '@/services/earningService';
import Card from '@/components/ui/Card';
import { Users, GraduationCap, BookOpen, DollarSign, Star, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
  }, []);

  const { dashboard } = useInstructorDashboardQuery(user?.id);
  const { data: earnings } = useQuery({
    queryKey: ['my-earnings'],
    queryFn: () => getMyEarnings('all'),
    enabled: !!user
  });

  const stats = [
    { label: 'Total Students', value: dashboard?.studentsCount || 0, icon: GraduationCap, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Total Courses', value: dashboard?.coursesCount || 0, icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { label: 'Total Earnings', value: `$${(earnings?.totalEarnings || 0).toFixed(2)}`, icon: DollarSign, color: 'text-green-400', bg: 'bg-green-400/10' },
    { label: 'Total Sales', value: earnings?.totalTransactions || 0, icon: TrendingUp, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
  ];

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Instructor Dashboard</h1>
        <p className="text-gray-400 mt-1">Welcome back{user ? `, ${user.email}` : ''}!</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-4 bg-gray-800 rounded-lg shadow-lg">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm text-gray-400">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <Card className="p-6 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/instructor/course-management" className="block p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition">
              <div className="flex items-center gap-3">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <div>
                  <p className="font-medium">Manage Courses</p>
                  <p className="text-xs text-gray-400">Create, edit, and manage your courses</p>
                </div>
              </div>
            </Link>
            <Link href="/instructor/student" className="block p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="font-medium">View Students</p>
                  <p className="text-xs text-gray-400">See who&apos;s enrolled in your courses</p>
                </div>
              </div>
            </Link>
            <Link href="/instructor/earnings" className="block p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition">
              <div className="flex items-center gap-3">
                <DollarSign className="w-5 h-5 text-green-400" />
                <div>
                  <p className="font-medium">View Earnings</p>
                  <p className="text-xs text-gray-400">Track your revenue and payouts</p>
                </div>
              </div>
            </Link>
          </div>
        </Card>

        <Card className="p-6 bg-gray-800 rounded-lg shadow-lg">
          <h2 className="text-lg font-bold mb-4">Recent Earnings</h2>
          <div className="space-y-2">
            {(earnings?.earnings || []).slice(0, 5).map((earning) => (
              <div key={earning.id} className="flex items-center justify-between p-2 bg-gray-700/30 rounded">
                <span className="text-sm text-gray-300">{earning.description || earning.type}</span>
                <span className="text-green-400 font-bold text-sm">+${earning.amount.toFixed(2)}</span>
              </div>
            ))}
            {(!earnings?.earnings || earnings.earnings.length === 0) && (
              <p className="text-gray-500 text-center py-6">No earnings yet. Create a course to start!</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
