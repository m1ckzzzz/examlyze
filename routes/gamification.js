const express = require('express');
const router = express.Router();
const {
    getLeaderboard,
    getBadges,
    getUserAchievements,
    getUserRank,
    getStreakData,
    useStreakFreeze,
    getStreakCalendar
} = require('../controllers/gamificationController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/leaderboard', getLeaderboard);
router.get('/badges', getBadges);

// Protected routes
router.get('/user/:userId/achievements', protect, getUserAchievements);
router.get('/rank', protect, getUserRank);
router.get('/streak', protect, getStreakData);
router.post('/streak/freeze', protect, useStreakFreeze);
router.get('/streak/calendar', protect, getStreakCalendar);

module.exports = router;
