const express = require('express');
const router = express.Router();
const {
    submitExam,
    getUserProgress,
    getExamProgress,
    getAnalytics,
    getAttemptDetails
} = require('../controllers/progressController');
const { protect } = require('../middleware/auth');

// All routes are protected
router.post('/submit', protect, submitExam);
router.get('/user/:userId', protect, getUserProgress);
router.get('/exam/:examId', protect, getExamProgress);
router.get('/attempt/:id', protect, getAttemptDetails);
router.get('/analytics', protect, getAnalytics);

module.exports = router;
