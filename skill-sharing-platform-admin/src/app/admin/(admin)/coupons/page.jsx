'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAllCoupons, createCoupon, deleteCoupon, updateCoupon } from '@/services/couponService';
import Card from '@/components/ui/Card';
import { Tag, Plus, Trash2, Edit, ToggleLeft, ToggleRight } from 'lucide-react';

export default function CouponsPage() {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);
  const [form, setForm] = useState({ code: '', discount: '', discountType: 'Percentage', maxUses: 100, expiresAt: '' });

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['coupons'],
    queryFn: getAllCoupons
  });

  const createMutation = useMutation({
    mutationFn: createCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      setShowCreateModal(false);
      setForm({ code: '', discount: '', discountType: 'Percentage', maxUses: 100, expiresAt: '' });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCoupon,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coupons'] })
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => updateCoupon(id, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['coupons'] })
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...form,
      discount: parseFloat(form.discount),
      maxUses: parseInt(form.maxUses)
    });
  };

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Coupon Management</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800 text-gray-400">
                <th className="text-left py-3 px-4 rounded-tl-lg">Code</th>
                <th className="text-left py-3 px-4">Discount</th>
                <th className="text-left py-3 px-4">Type</th>
                <th className="text-left py-3 px-4">Usage</th>
                <th className="text-left py-3 px-4">Course</th>
                <th className="text-left py-3 px-4">Expires</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-left py-3 px-4 rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="border-b border-gray-700/50 hover:bg-gray-800/50">
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-indigo-600/20 text-indigo-400 rounded font-mono font-bold">{coupon.code}</span>
                  </td>
                  <td className="py-3 px-4">
                    {coupon.discountType === 'Percentage' ? `${coupon.discount}%` : `$${coupon.discount}`}
                  </td>
                  <td className="py-3 px-4">{coupon.discountType}</td>
                  <td className="py-3 px-4">{coupon.usedCount} / {coupon.maxUses}</td>
                  <td className="py-3 px-4 text-gray-400">{coupon.course?.title || 'All courses'}</td>
                  <td className="py-3 px-4 text-gray-400">
                    {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => toggleMutation.mutate({ id: coupon.id, isActive: !coupon.isActive })}
                      className="flex items-center gap-1"
                    >
                      {coupon.isActive ? (
                        <><ToggleRight className="w-5 h-5 text-green-400" /> <span className="text-green-400 text-xs">Active</span></>
                      ) : (
                        <><ToggleLeft className="w-5 h-5 text-gray-500" /> <span className="text-gray-500 text-xs">Inactive</span></>
                      )}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => deleteMutation.mutate(coupon.id)}
                      className="p-2 text-red-400 hover:bg-red-400/10 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-gray-500">No coupons created yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Create Coupon</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Coupon Code</label>
                <input
                  type="text" required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:border-indigo-500 outline-none font-mono"
                  placeholder="SAVE20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Discount</label>
                  <input
                    type="number" required min="0" step="0.01"
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:border-indigo-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Type</label>
                  <select
                    value={form.discountType}
                    onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                    className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:border-indigo-500 outline-none"
                  >
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed">Fixed ($)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Max Uses</label>
                <input
                  type="number" min="1"
                  value={form.maxUses}
                  onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                  className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Expires At (optional)</label>
                <input
                  type="date"
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                  className="w-full p-2 bg-gray-700 rounded border border-gray-600 focus:border-indigo-500 outline-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="flex-1 py-2 bg-indigo-600 rounded-lg hover:bg-indigo-700 transition font-medium">
                  {createMutation.isPending ? 'Creating...' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
