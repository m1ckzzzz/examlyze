const User = require('../models/User');
const UserProgress = require('../models/UserProgress');

// @desc    Get comprehensive admin dashboard stats
// @route   GET /api/admin/stats/dashboard
// @access  Private/Admin
exports.getUserPersistenceStats = async (req, res, next) => {
    try {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const fiveDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 4);
        fiveDaysAgo.setHours(0, 0, 0, 0);

        // 1. Persistence Metrics (3+ days in 5 days)
        const activityByDay = await UserProgress.aggregate([
            { $match: { completedAt: { $gte: fiveDaysAgo } } },
            { $project: { userId: 1, day: { $dateToString: { format: "%Y-%m-%d", date: "$completedAt" } } } },
            { $group: { _id: { userId: "$userId", day: "$day" } } },
            { $group: { _id: "$_id.userId", activeDaysCount: { $sum: 1 } } }
        ]);

        const continuousCount = activityByDay.filter(u => u.activeDaysCount >= 3).length;

        // 2. Global Performance & Activity
        const globalStats = await UserProgress.aggregate([
            {
                $group: {
                    _id: null,
                    avgScore: { $avg: "$percentage" },
                    totalExams: { $sum: 1 }
                }
            }
        ]);

        // 3. Daily Active Users (DAU - last 24h)
        const dauIds = await UserProgress.distinct('userId', {
            completedAt: { $gte: startOfToday }
        });

        // 4. Popular Subjects (Top 5)
        const popularSubjects = await UserProgress.aggregate([
            {
                $lookup: {
                    from: 'exams',
                    localField: 'examId',
                    foreignField: '_id',
                    as: 'exam'
                }
            },
            { $unwind: "$exam" },
            { $group: { _id: "$exam.subject", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        // 5. Activity Trend (Last 7 Days)
        const sevenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
        sevenDaysAgo.setHours(0, 0, 0, 0);

        const activityTrend = await UserProgress.aggregate([
            { $match: { completedAt: { $gte: sevenDaysAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$completedAt" } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        // 6. Score Distribution (0-20, 21-40, ...)
        const scoreDistribution = await UserProgress.aggregate([
            {
                $bucket: {
                    groupBy: "$percentage",
                    boundaries: [0, 20, 40, 60, 80, 101],
                    default: "Other",
                    output: {
                        count: { $sum: 1 }
                    }
                }
            }
        ]);

        // 7. Total Users
        const totalUsersCount = await User.countDocuments();

        const stats = {
            totalUsers: totalUsersCount,
            continuousUsers: continuousCount,
            lessActiveUsers: totalUsersCount - continuousCount,
            lessActivePercentage: totalUsersCount > 0 ? (((totalUsersCount - continuousCount) / totalUsersCount) * 100).toFixed(1) : 0,
            avgScore: globalStats[0]?.avgScore?.toFixed(1) || 0,
            totalExams: globalStats[0]?.totalExams || 0,
            dau: dauIds.length,
            popularSubjects: popularSubjects.map(s => ({ subject: s._id, count: s.count })),
            activityTrend: activityTrend.map(a => ({ date: a._id, count: a.count })),
            scoreDistribution: scoreDistribution.map(s => ({ range: s._id, count: s.count }))
        };

        res.status(200).json({
            success: true,
            stats
        });
    } catch (error) {
        next(error);
    }
};
