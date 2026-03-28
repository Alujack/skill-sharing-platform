const prisma = require('../prisma');

exports.getDashboardCounts = async (req, res) => {
    try {
        const [
            totalUsers, totalStudents, totalInstructors, totalApprovedInstructors,
            totalCourses, totalApprovedCourses, pendingCourses, totalEnrollments,
            totalReviews, totalRevenue, totalCertificates, recentEnrollments
        ] = await Promise.all([
            prisma.user.count(),
            prisma.student.count(),
            prisma.instructor.count(),
            prisma.instructor.count({ where: { isApproved: true } }),
            prisma.course.count(),
            prisma.course.count({ where: { isApproved: true } }),
            prisma.course.count({ where: { isApproved: false } }),
            prisma.enrollment.count(),
            prisma.review.count(),
            prisma.payment.aggregate({ _sum: { amount: true } }),
            prisma.certificate.count(),
            prisma.enrollment.findMany({
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: {
                    student: { select: { name: true, user: { select: { email: true } } } },
                    course: { select: { title: true, price: true } }
                }
            })
        ]);

        // Monthly enrollment trends (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyEnrollments = await prisma.$queryRaw`
            SELECT
                DATE_TRUNC('month', "createdAt") as month,
                COUNT(id)::int as count
            FROM "Enrollment"
            WHERE "createdAt" >= ${sixMonthsAgo}
            GROUP BY DATE_TRUNC('month', "createdAt")
            ORDER BY month ASC
        `;

        // Top courses by enrollment
        const topCourses = await prisma.course.findMany({
            take: 5,
            orderBy: { enrollments: { _count: 'desc' } },
            include: {
                instructor: { select: { name: true } },
                _count: { select: { enrollments: true, reviews: true } }
            }
        });

        // Pending instructor applications
        const pendingInstructors = await prisma.instructor.count({ where: { isApproved: false } });

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalStudents,
                totalInstructors,
                totalApprovedInstructors,
                pendingInstructors,
                totalCourses,
                totalApprovedCourses,
                pendingCourses,
                totalEnrollments,
                totalReviews,
                totalRevenue: totalRevenue._sum.amount || 0,
                totalCertificates,
                recentEnrollments,
                monthlyEnrollments,
                topCourses
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard counts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard data',
            error: error.message
        });
    }
};

exports.getPendingCourses = async (req, res) => {
    try {
        const courses = await prisma.course.findMany({
            where: { isApproved: false },
            include: {
                instructor: { select: { name: true, user: { select: { email: true } } } },
                category: true,
                _count: { select: { lessons: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ success: true, data: courses });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getAllPayments = async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [payments, total] = await Promise.all([
            prisma.payment.findMany({
                orderBy: { createdAt: 'desc' },
                skip,
                take: parseInt(limit)
            }),
            prisma.payment.count()
        ]);

        res.json({
            success: true,
            data: {
                payments,
                pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getRevenueStats = async (req, res) => {
    try {
        const [totalRevenue, monthlyRevenue] = await Promise.all([
            prisma.payment.aggregate({
                where: { status: 'Completed' },
                _sum: { amount: true },
                _count: { id: true }
            }),
            prisma.$queryRaw`
                SELECT
                    DATE_TRUNC('month', "createdAt") as month,
                    SUM(amount) as total,
                    COUNT(id)::int as count
                FROM "Payment"
                WHERE status = 'Completed'
                GROUP BY DATE_TRUNC('month', "createdAt")
                ORDER BY month DESC
                LIMIT 12
            `
        ]);

        res.json({
            success: true,
            data: {
                totalRevenue: totalRevenue._sum.amount || 0,
                totalTransactions: totalRevenue._count.id,
                monthlyRevenue
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
