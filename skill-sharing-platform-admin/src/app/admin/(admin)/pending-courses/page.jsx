'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from '@/lib/axios';
import Card from '@/components/ui/Card';
import { CheckCircle, XCircle, Eye, Clock } from 'lucide-react';

export default function PendingCoursesPage() {
  const queryClient = useQueryClient();
  const [selectedCourse, setSelectedCourse] = useState(null);

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['pending-courses'],
    queryFn: async () => {
      const res = await axios.get('/dashboard/pending-courses');
      return res.data.data;
    }
  });

  const approveMutation = useMutation({
    mutationFn: async ({ courseId, approved }) => {
      const res = await axios.put(`/courses/${courseId}/approve`, { approved });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-courses'] });
      setSelectedCourse(null);
    }
  });

  return (
    <div className="p-6 bg-gray-900 min-h-screen text-white">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Pending Course Approvals</h1>
        <span className="px-3 py-1 bg-yellow-600/20 text-yellow-400 rounded-full text-sm">
          {courses.length} pending
        </span>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : courses.length === 0 ? (
        <Card className="p-12 bg-gray-800 rounded-lg text-center">
          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
          <h3 className="text-xl font-bold">All caught up!</h3>
          <p className="text-gray-400 mt-2">No courses pending approval.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id} className="p-6 bg-gray-800 rounded-lg shadow-lg">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Clock className="w-5 h-5 text-yellow-400" />
                    <h3 className="text-lg font-bold">{course.title}</h3>
                    {course.level && (
                      <span className="px-2 py-0.5 bg-blue-600/20 text-blue-400 rounded text-xs">{course.level}</span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">{course.description}</p>
                  <div className="flex gap-4 text-sm text-gray-400">
                    <span>Instructor: <strong className="text-white">{course.instructor?.name}</strong></span>
                    <span>Category: <strong className="text-white">{course.category?.name}</strong></span>
                    <span>Price: <strong className="text-green-400">${course.price}</strong></span>
                    <span>Lessons: <strong className="text-white">{course._count?.lessons || 0}</strong></span>
                    <span>Submitted: {new Date(course.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => setSelectedCourse(course)}
                    className="px-3 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => approveMutation.mutate({ courseId: course.id, approved: true })}
                    className="px-4 py-2 bg-green-600 rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                    disabled={approveMutation.isPending}
                  >
                    <CheckCircle className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => approveMutation.mutate({ courseId: course.id, approved: false })}
                    className="px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition flex items-center gap-2"
                    disabled={approveMutation.isPending}
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Course Preview Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{selectedCourse.title}</h2>
              <button onClick={() => setSelectedCourse(null)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
            </div>
            {selectedCourse.subtitle && <p className="text-gray-400 mb-2">{selectedCourse.subtitle}</p>}
            <div className="mb-4">
              <h3 className="font-semibold mb-1">Description</h3>
              <p className="text-gray-300 text-sm">{selectedCourse.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-400">Instructor:</span> {selectedCourse.instructor?.name}</div>
              <div><span className="text-gray-400">Email:</span> {selectedCourse.instructor?.user?.email}</div>
              <div><span className="text-gray-400">Category:</span> {selectedCourse.category?.name}</div>
              <div><span className="text-gray-400">Price:</span> ${selectedCourse.price}</div>
              <div><span className="text-gray-400">Level:</span> {selectedCourse.level || 'Not set'}</div>
              <div><span className="text-gray-400">Language:</span> {selectedCourse.language || 'English'}</div>
              <div><span className="text-gray-400">Lessons:</span> {selectedCourse._count?.lessons || 0}</div>
              <div><span className="text-gray-400">Submitted:</span> {new Date(selectedCourse.createdAt).toLocaleDateString()}</div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { approveMutation.mutate({ courseId: selectedCourse.id, approved: true }); }}
                className="flex-1 py-2 bg-green-600 rounded-lg hover:bg-green-700 transition font-medium"
              >
                Approve Course
              </button>
              <button
                onClick={() => { approveMutation.mutate({ courseId: selectedCourse.id, approved: false }); }}
                className="flex-1 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition font-medium"
              >
                Reject Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
