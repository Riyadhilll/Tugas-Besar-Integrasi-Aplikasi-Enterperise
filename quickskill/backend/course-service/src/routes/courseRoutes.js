const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourseById);

// Protected routes
router.post('/', authMiddleware, courseController.createCourse);
router.put('/:id', authMiddleware, courseController.updateCourse);
router.delete('/:id', authMiddleware, courseController.deleteCourse);

router.post('/videos', authMiddleware, courseController.addVideo);
router.post('/enroll', authMiddleware, courseController.enrollCourse);
router.get('/enrolled/my', authMiddleware, courseController.getEnrolledCourses);
router.post('/progress', authMiddleware, courseController.markVideoCompleted);
router.get('/progress/:course_id', authMiddleware, courseController.getCourseProgress);

module.exports = router;