const User = require('../models/User');

// @desc    Get leaderboard
// @route   GET /api/gamification/leaderboard
// @access  Public
exports.getLeaderboard = async (req, res, next) => {
    try {
        const { limit = 10 } = req.query;

        const topUsers = await User.find()
            .select('fullName gamification.points gamification.level gamification.badges')
            .sort({ 'gamification.points': -1 })
            .limit(parseInt(limit));

        const leaderboard = topUsers.map((user, index) => ({
            rank: index + 1,
            userId: user._id,
            fullName: user.fullName,
            points: user.gamification.points,
            level: user.gamification.level,
            badgeCount: user.gamification.badges.length
        }));

        res.status(200).json({
            success: true,
            count: leaderboard.length,
            leaderboard
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get available badges
// @route   GET /api/gamification/badges
// @access  Public
exports.getBadges = async (req, res, next) => {
    try {
        const badges = [
            {
                name: 'First Steps',
                description: 'Complete your first exam',
                icon: '🎯',
                requirement: 'Complete 1 exam'
            },
            {
                name: 'High Achiever',
                description: 'Score 90% or higher on an exam',
                icon: '⭐',
                requirement: 'Score ≥ 90%'
            },
            {
                name: 'Perfect Score',
                description: 'Achieve 100% on an exam',
                icon: '🏆',
                requirement: 'Score 100%'
            },
            {
                name: 'Dedicated Learner',
                description: 'Complete 10 exams',
                icon: '📚',
                requirement: 'Complete 10 exams'
            },
            {
                name: 'Practice Master',
                description: 'Complete 50 exams',
                icon: '🎓',
                requirement: 'Complete 50 exams'
            },
            {
                name: 'Speed Demon',
                description: 'Complete an exam in record time',
                icon: '⚡',
                requirement: 'Complete exam 20% faster than average'
            },
            {
                name: 'Consistency King',
                description: 'Complete exams for 7 days in a row',
                icon: '👑',
                requirement: '7-day streak'
            },
            {
                name: 'Subject Expert',
                description: 'Maintain 85%+ average in a subject',
                icon: '🔬',
                requirement: 'Average ≥ 85% in one subject'
            }
        ];

        res.status(200).json({
            success: true,
            count: badges.length,
            badges
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user achievements
// @route   GET /api/gamification/user/:userId/achievements
// @access  Private
exports.getUserAchievements = async (req, res, next) => {
    try {
        const userId = req.params.userId || req.user.id;

        // Make sure user can only access their own achievements (unless admin)
        if (userId !== req.user.id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this data'
            });
        }

        const user = await User.findById(userId)
            .select('fullName gamification');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            achievements: {
                points: user.gamification.points,
                level: user.gamification.level,
                badges: user.gamification.badges,
                badgeCount: user.gamification.badges.length,
                achievements: user.gamification.achievements
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user rank
// @route   GET /api/gamification/rank
// @access  Private
exports.getUserRank = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Count users with more points
        const rank = await User.countDocuments({
            'gamification.points': { $gt: user.gamification.points }
        }) + 1;

        // Get total users
        const totalUsers = await User.countDocuments();

        // Calculate percentile
        const percentile = ((totalUsers - rank + 1) / totalUsers * 100).toFixed(1);

        res.status(200).json({
            success: true,
            rank: {
                position: rank,
                totalUsers,
                percentile,
                points: user.gamification.points,
                level: user.gamification.level
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's streak data
// @route   GET /api/gamification/streak
// @access  Private
exports.getStreakData = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Get calendar data for last 30 days
        const calendarData = await user.getStreakCalendar();

        // Calculate days practiced this month
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const daysThisMonth = Object.keys(calendarData).filter(dateKey => {
            const date = new Date(dateKey);
            return date >= firstDayOfMonth;
        }).length;

        res.status(200).json({
            success: true,
            streak: {
                currentStreak: user.streak.currentStreak,
                longestStreak: user.streak.longestStreak,
                lastActivityDate: user.streak.lastActivityDate,
                streakFreezes: user.streak.streakFreezes,
                milestones: user.streak.milestones,
                daysThisMonth,
                calendarData
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Use a streak freeze
// @route   POST /api/gamification/streak/freeze
// @access  Private
exports.useStreakFreeze = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const result = user.useStreakFreeze();

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.message
            });
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Streak freeze activated',
            freezesRemaining: result.freezesRemaining
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get streak calendar data
// @route   GET /api/gamification/streak/calendar
// @access  Private
exports.getStreakCalendar = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const calendarData = await user.getStreakCalendar();

        res.status(200).json({
            success: true,
            calendarData,
            streak: {
                currentStreak: user.streak.currentStreak,
                longestStreak: user.streak.longestStreak
            }
        });
    } catch (error) {
        next(error);
    }
};

