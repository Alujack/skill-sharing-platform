'use client';
import { useQuery } from '@tanstack/react-query';
import { getRevenueStats, getAdminPayments } from '@/services/paymentService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Card from '@/components/ui/Card';
import { DollarSign, TrendingUp, CreditCard, ArrowUpRight } from 'lucide-react';

export default function RevenuePage() {
  const { data: revenue } = useQuery({
    queryKey: ['revenue-stats'],
    queryFn: getRevenueStats
  });

  const { data: payments } = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => getAdminPayments(1, 20)
  });

  const monthlyData = (revenue?.monthlyRevenue || []).map(item => ({
    month: new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
    revenue: parseFloat(item.total) || 0,
    transactions: item.count
  }));

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <h1 className="text-2xl font-bold mb-6">Revenue & Analytics</h1>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-5 bg-gray-800 rounded-lg shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-400/10 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Revenue</p>
              <p className="text-2xl font-bold">${(revenue?.totalRevenue || 0).toLocaleString()}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5 bg-gray-800 rounded-lg shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-400/10 rounded-lg">
              <CreditCard className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Total Transactions</p>
              <p className="text-2xl font-bold">{revenue?.totalTransactions || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5 bg-gray-800 rounded-lg shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-400/10 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Avg. Transaction</p>
              <p className="text-2xl font-bold">
                ${revenue?.totalTransactions ? ((revenue.totalRevenue || 0) / revenue.totalTransactions).toFixed(2) : '0'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card className="p-6 bg-gray-800 rounded-lg shadow-lg mb-6">
        <h2 className="text-lg font-bold mb-4">Monthly Revenue</h2>
        {monthlyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} name="Revenue ($)" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[350px] flex items-center justify-center text-gray-500">No revenue data yet</div>
        )}
      </Card>

      {/* Recent Payments */}
      <Card className="p-6 bg-gray-800 rounded-lg shadow-lg">
        <h2 className="text-lg font-bold mb-4">Recent Payments</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-700">
                <th className="text-left py-3 px-4">Transaction ID</th>
                <th className="text-left py-3 px-4">Amount</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4">Method</th>
                <th className="text-left py-3 px-4">Coupon</th>
                <th className="text-left py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {(payments?.payments || []).map((payment) => (
                <tr key={payment.id} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                  <td className="py-3 px-4 font-mono text-xs">{payment.transactionId || '-'}</td>
                  <td className="py-3 px-4 font-bold text-green-400">${payment.amount}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      payment.status === 'Completed' ? 'bg-green-600/20 text-green-400' :
                      payment.status === 'Pending' ? 'bg-yellow-600/20 text-yellow-400' :
                      payment.status === 'Failed' ? 'bg-red-600/20 text-red-400' :
                      'bg-gray-600/20 text-gray-400'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-400">{payment.paymentMethod || '-'}</td>
                  <td className="py-3 px-4">{payment.couponCode || '-'}</td>
                  <td className="py-3 px-4 text-gray-400">{new Date(payment.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {(!payments?.payments || payments.payments.length === 0) && (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">No payments yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
