const UserProgress = require('../models/UserProgress');
const Question = require('../models/Question');
const Exam = require('../models/Exam');
const User = require('../models/User');

// @desc    Submit exam answers
// @route   POST /api/progress/submit
// @access  Private
exports.submitExam = async (req, res, next) => {
    try {
        const { examId, answers, timeSpent, flaggedQuestions } = req.body;
        const userId = req.user.id;

        // Validate input
        if (!examId || !answers || !Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide exam ID and answers array'
            });
        }

        // Get exam and questions
        const exam = await Exam.findById(examId);
        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        const questions = await Question.find({ examId });

        // Calculate score and analyze answers
        let correctCount = 0;
        const processedAnswers = [];
        const topicStats = {};

        for (const answer of answers) {
            const question = questions.find(q => q._id.toString() === answer.questionId);

            if (question) {
                let isCorrect = false;
                if (question.type === 'Numeric') {
                    // Numeric comparison
                    const userVal = parseFloat(answer.selectedAnswer || answer.selectedAnswers?.[0]);
                    const correctVal = question.numericAnswer;

                    if (!isNaN(userVal) && !isNaN(correctVal)) {
                        isCorrect = Math.abs(userVal - correctVal) < 0.00001;
                    }

                    if (isCorrect) correctCount++;

                    processedAnswers.push({
                        questionId: question._id,
                        questionNumber: question.questionNumber,
                        selectedAnswers: [userVal.toString()],
                        correctAnswers: [correctVal.toString()],
                        isCorrect,
                        topic: question.topic
                    });
                } else {
                    // Standard multiple choice - Scoring Logic: At least one correct, no incorrects
                    const selected = Array.isArray(answer.selectedAnswers) ? answer.selectedAnswers : [answer.selectedAnswer].filter(Boolean);
                    const correct = question.correctAnswers;

                    if (selected.length > 0) {
                        const hasIncorrect = selected.some(ans => !correct.includes(ans));
                        const hasAtLeastOneCorrect = selected.some(ans => correct.includes(ans));
                        isCorrect = !hasIncorrect && hasAtLeastOneCorrect;
                    }

                    if (isCorrect) correctCount++;

                    processedAnswers.push({
                        questionId: question._id,
                        questionNumber: question.questionNumber,
                        selectedAnswers: selected,
                        correctAnswers: correct,
                        isCorrect,
                        topic: question.topic
                    });
                }

                // Track topic statistics
                if (!topicStats[question.topic]) {
                    topicStats[question.topic] = { correct: 0, total: 0 };
                }
                topicStats[question.topic].total++;
                if (isCorrect) topicStats[question.topic].correct++;
            }
        }

        const totalQuestions = questions.length;
        const percentage = (correctCount / totalQuestions) * 100;

        // Calculate strengths and weaknesses
        const strengthsWeaknesses = Object.keys(topicStats).map(topic => ({
            topic,
            correct: topicStats[topic].correct,
            total: topicStats[topic].total,
            percentage: (topicStats[topic].correct / topicStats[topic].total) * 100
        }));

        // Calculate points earned (base: 10 points per correct answer, bonus for high scores)
        let pointsEarned = correctCount * 10;
        if (percentage >= 90) pointsEarned += 100; // Bonus for excellence
        else if (percentage >= 80) pointsEarned += 50;
        else if (percentage >= 70) pointsEarned += 25;

        // Save progress
        const progress = await UserProgress.create({
            userId,
            examId,
            answers: processedAnswers,
            score: correctCount,
            totalQuestions,
            percentage,
            timeSpent,
            strengthsWeaknesses,
            flaggedQuestions: flaggedQuestions || [],
            pointsEarned
        });

        // Update user points and check for level up
        const user = await User.findById(userId);
        const levelUpResult = user.addPoints(pointsEarned);

        // Award badges based on performance
        if (percentage === 100) {
            user.awardBadge('Perfect Score', 'Achieved 100% on an exam', '🏆');
        }
        if (percentage >= 90) {
            user.awardBadge('High Achiever', 'Scored 90% or higher', '⭐');
        }

        // Update streak
        const streakResult = user.updateStreak();
        const newStreakBadges = user.checkStreakMilestones();

        await user.save();

        // Update exam statistics
        exam.attemptCount += 1;
        exam.averageScore = ((exam.averageScore * (exam.attemptCount - 1)) + percentage) / exam.attemptCount;
        await exam.save();

        res.status(201).json({
            success: true,
            message: 'Exam submitted successfully',
            progress: {
                id: progress._id,
                score: correctCount,
                totalQuestions,
                percentage: percentage.toFixed(2),
                pointsEarned,
                strengthsWeaknesses
            },
            gamification: {
                totalPoints: user.gamification.points,
                level: user.gamification.level,
                leveledUp: levelUpResult.leveledUp,
                newBadges: user.gamification.badges.slice(-2) // Return last 2 badges
            },
            streak: {
                currentStreak: user.streak.currentStreak,
                longestStreak: user.streak.longestStreak,
                streakIncreased: streakResult.streakIncreased,
                freezeUsed: streakResult.freezeUsed || false,
                newStreakBadges: newStreakBadges
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's exam history
// @route   GET /api/progress/user/:userId
// @access  Private
exports.getUserProgress = async (req, res, next) => {
    try {
        const userId = req.params.userId || req.user.id;

        // Make sure user can only access their own progress (unless admin)
        if (userId !== req.user.id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this data'
            });
        }

        const progress = await UserProgress.find({ userId })
            .populate('examId', 'title subject duration')
            .sort({ completedAt: -1 });

        res.status(200).json({
            success: true,
            count: progress.length,
            progress
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get progress for specific exam
// @route   GET /api/progress/exam/:examId
// @access  Private
exports.getExamProgress = async (req, res, next) => {
    try {
        const { examId } = req.params;
        const userId = req.user.id;

        const progress = await UserProgress.find({ userId, examId })
            .sort({ completedAt: -1 });

        res.status(200).json({
            success: true,
            count: progress.length,
            progress
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user analytics
// @route   GET /api/progress/analytics
// @access  Private
exports.getAnalytics = async (req, res, next) => {
    try {
        const userId = req.user.id;

        const allProgress = await UserProgress.find({ userId })
            .populate('examId', 'subject title');

        if (allProgress.length === 0) {
            return res.status(200).json({
                success: true,
                message: 'No exam attempts yet',
                analytics: {
                    totalExams: 0,
                    averageScore: 0,
                    totalTimeSpent: 0,
                    subjectPerformance: [],
                    overallStrengthsWeaknesses: []
                }
            });
        }

        // Calculate overall statistics
        const totalExams = allProgress.length;
        const averageScore = allProgress.reduce((sum, p) => sum + p.percentage, 0) / totalExams;
        const totalTimeSpent = allProgress.reduce((sum, p) => sum + (p.timeSpent || 0), 0);

        // Subject performance
        const subjectStats = {};
        allProgress.forEach(p => {
            const subject = p.examId.subject;
            if (!subjectStats[subject]) {
                subjectStats[subject] = { totalScore: 0, count: 0 };
            }
            subjectStats[subject].totalScore += p.percentage;
            subjectStats[subject].count++;
        });

        const subjectPerformance = Object.keys(subjectStats).map(subject => ({
            subject,
            averageScore: (subjectStats[subject].totalScore / subjectStats[subject].count).toFixed(2),
            attempts: subjectStats[subject].count
        }));

        // Overall strengths and weaknesses
        const topicStats = {};
        allProgress.forEach(p => {
            p.strengthsWeaknesses.forEach(sw => {
                if (!topicStats[sw.topic]) {
                    topicStats[sw.topic] = { correct: 0, total: 0 };
                }
                topicStats[sw.topic].correct += sw.correct;
                topicStats[sw.topic].total += sw.total;
            });
        });

        const overallStrengthsWeaknesses = Object.keys(topicStats)
            .map(topic => ({
                topic,
                correct: topicStats[topic].correct,
                total: topicStats[topic].total,
                percentage: ((topicStats[topic].correct / topicStats[topic].total) * 100).toFixed(2)
            }))
            .sort((a, b) => b.percentage - a.percentage);

        res.status(200).json({
            success: true,
            analytics: {
                totalExams,
                averageScore: averageScore.toFixed(2),
                totalTimeSpent,
                subjectPerformance,
                overallStrengthsWeaknesses,
                recentProgress: allProgress.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get details of a specific attempt
// @route   GET /api/progress/attempt/:id
// @access  Private
exports.getAttemptDetails = async (req, res, next) => {
    try {
        const progress = await UserProgress.findById(req.params.id)
            .populate('examId', 'title subject totalQuestions duration')
            .populate('answers.questionId');

        if (!progress) {
            return res.status(404).json({
                success: false,
                message: 'Attempt not found'
            });
        }

        // Ensure user owns this attempt
        if (progress.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this attempt'
            });
        }

        res.status(200).json({
            success: true,
            progress
        });
    } catch (error) {
        next(error);
    }
};
