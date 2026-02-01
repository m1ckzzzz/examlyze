const express = require('express');
const router = express.Router();
const {
    getExams,
    searchExams,
    getExamById,
    getExamQuestions,
    createExam,
    updateExam,
    deleteExam,
    getFeaturedExams,
    createQuestions
} = require('../controllers/examController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getExams);
router.get('/search', searchExams);
router.get('/featured', getFeaturedExams);
router.get('/:id', getExamById);

// Protected routes (authenticated users)
router.get('/:id/questions', protect, getExamQuestions);
router.post('/', protect, createExam); // Allow any authenticated user to create exams
router.post('/questions', protect, createQuestions); // Bulk create questions

// Admin routes
router.put('/:id', protect, updateExam);
router.delete('/:id', protect, deleteExam);

module.exports = router;
