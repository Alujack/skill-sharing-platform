const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require('morgan');
const httpStatus = require('http-status');
const { errorConverter, errorHandler } = require('./middlewares/error.middleware');
const ApiError = require('./utils/apiError');
const config = require('./config');
const path = require('path');

// Route imports
const authRoutes = require('./routes/auth.routes');
const courseRoutes = require('./routes/course.routes');
const enrollmentRoutes = require('./routes/enrollment.routes');
const instructorRoutes = require('./routes/instructor.routes');
const studentRoutes = require('./routes/student.routes');
const userRoutes = require('./routes/user.routes');
const adminDashboardRoutes = require('./routes/admin.dashboard.route');
const categoryRoutes = require('./routes/category.routes');
const lessonRoutes = require('./routes/lesson.route');
const wishlistRoutes = require('./routes/whishlist.router');
// New Udemy-like feature routes
const reviewRoutes = require('./routes/review.routes');
const progressRoutes = require('./routes/progress.routes');
const sectionRoutes = require('./routes/section.routes');
const cartRoutes = require('./routes/cart.routes');
const couponRoutes = require('./routes/coupon.routes');
const qaRoutes = require('./routes/qa.routes');
const notificationRoutes = require('./routes/notification.routes');
const certificateRoutes = require('./routes/certificate.routes');
const noteRoutes = require('./routes/note.routes');
const paymentRoutes = require('./routes/payment.routes');
const earningRoutes = require('./routes/earning.routes');
const announcementRoutes = require('./routes/announcement.routes');

const app = express();

// Middlewares
app.use(helmet());
app.use(cors({
  origin: '*'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// Existing routes
app.use('/v1/auth', authRoutes);
app.use('/v1/courses', courseRoutes);
app.use('/v1/enrollments', enrollmentRoutes);
app.use('/v1/instructor', instructorRoutes);
app.use('/v1/student', studentRoutes);
app.use('/v1/users', userRoutes);
app.use('/v1/dashboard', adminDashboardRoutes);
app.use('/v1/categories', categoryRoutes);
app.use('/v1/lesson', lessonRoutes);
app.use('/v1/wishlist', wishlistRoutes);

// New Udemy-like feature routes
app.use('/v1/reviews', reviewRoutes);
app.use('/v1/progress', progressRoutes);
app.use('/v1/sections', sectionRoutes);
app.use('/v1/cart', cartRoutes);
app.use('/v1/coupons', couponRoutes);
app.use('/v1/qa', qaRoutes);
app.use('/v1/notifications', notificationRoutes);
app.use('/v1/certificates', certificateRoutes);
app.use('/v1/notes', noteRoutes);
app.use('/v1/payments', paymentRoutes);
app.use('/v1/earnings', earningRoutes);
app.use('/v1/announcements', announcementRoutes);

// Static files
app.use('/videos', express.static(path.join(__dirname, 'videos')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// 404 handler
app.use((req, res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// Error handling
app.use(errorConverter);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});

module.exports = app;
