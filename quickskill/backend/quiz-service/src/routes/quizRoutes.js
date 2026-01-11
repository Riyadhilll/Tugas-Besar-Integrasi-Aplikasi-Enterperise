const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes require authentication
router.post('/', authMiddleware, quizController.createQuiz);
router.get('/video/:video_id', authMiddleware, quizController.getQuizzesByVideo);
router.post('/submit', authMiddleware, quizController.submitQuiz);
router.get('/results', authMiddleware, quizController.getUserQuizResults);
router.put('/:id', authMiddleware, quizController.updateQuiz);
router.delete('/:id', authMiddleware, quizController.deleteQuiz);

module.exports = router;