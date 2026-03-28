'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMyEarnings, getEarningsByCourse } from '@/services/earningService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Card from '@/components/ui/Card';
import { DollarSign, TrendingUp, BookOpen, ArrowUpRight } from 'lucide-react';

export default function EarningsPage() {
  const [period, setPeriod] = useState('all');

  const { data: earnings } = useQuery({
    queryKey: ['my-earnings', period],
    queryFn: () => getMyEarnings(period)
  });

  const { data: courseEarnings } = useQuery({
    queryKey: ['earnings-by-course'],
    queryFn: getEarningsByCourse
  });

  const monthlyData = (earnings?.monthlyData || []).map(item => ({
    month: new Date(item.month).toLocaleDateString('en-US', { month: 'short' }),
    revenue: parseFloat(item.total) || 0
  }));

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Earnings</h1>
        <div className="flex gap-2">
          {['week', 'month', 'year', 'all'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-sm transition ${
                period === p ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-5 bg-gray-800 rounded-lg shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-400/10 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Earnings</p>
              <p className="text-2xl font-bold text-green-400">${(earnings?.totalEarnings || 0).toFixed(2)}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5 bg-gray-800 rounded-lg shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-400/10 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Sales</p>
              <p className="text-2xl font-bold">{earnings?.totalTransactions || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5 bg-gray-800 rounded-lg shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-400/10 rounded-lg">
              <BookOpen className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Avg. Per Sale</p>
              <p className="text-2xl font-bold">
                ${earnings?.totalTransactions ? ((earnings.totalEarnings || 0) / earnings.totalTransactions).toFixed(2) : '0'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Chart */}
      <Card className="p-6 bg-gray-800 rounded-lg shadow-lg mb-6">
        <h2 className="text-lg font-bold mb-4">Monthly Revenue</h2>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} name="Revenue ($)" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[300px] flex items-center justify-center text-gray-500">No earnings data yet</div>
        )}
      </Card>

      {/* Earnings by Course */}
      <Card className="p-6 bg-gray-800 rounded-lg shadow-lg mb-6">
        <h2 className="text-lg font-bold mb-4">Earnings by Course</h2>
        <div className="space-y-3">
          {(courseEarnings || []).map((course) => (
            <div key={course.id} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
              <div>
                <p className="font-medium">{course.title}</p>
                <p className="text-sm text-gray-400">{course.enrollmentCount} students enrolled</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-green-400">${(course.totalEarnings || 0).toFixed(2)}</p>
                <p className="text-xs text-gray-400">Price: ${course.price}</p>
              </div>
            </div>
          ))}
          {(!courseEarnings || courseEarnings.length === 0) && (
            <p className="text-gray-500 text-center py-8">No course earnings yet</p>
          )}
        </div>
      </Card>

      {/* Recent Transactions */}
      <Card className="p-6 bg-gray-800 rounded-lg shadow-lg">
        <h2 className="text-lg font-bold mb-4">Recent Transactions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-3 px-4">Type</th>
                <th className="text-left py-3 px-4">Amount</th>
                <th className="text-left py-3 px-4">Description</th>
                <th className="text-left py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {(earnings?.earnings || []).map((earning) => (
                <tr key={earning.id} className="border-b border-gray-700/50">
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      earning.type === 'CourseSale' ? 'bg-green-600/20 text-green-400' :
                      earning.type === 'Refund' ? 'bg-red-600/20 text-red-400' :
                      'bg-blue-600/20 text-blue-400'
                    }`}>
                      {earning.type}
                    </span>
                  </td>
                  <td className={`py-3 px-4 font-bold ${earning.type === 'Refund' ? 'text-red-400' : 'text-green-400'}`}>
                    {earning.type === 'Refund' ? '-' : '+'}${earning.amount.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-gray-400">{earning.description || '-'}</td>
                  <td className="py-3 px-4 text-gray-400">{new Date(earning.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(!earnings?.earnings || earnings.earnings.length === 0) && (
                <tr><td colSpan={4} className="text-center py-8 text-gray-500">No transactions yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
