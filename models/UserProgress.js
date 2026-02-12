const mongoose = require('mongoose');

const userProgressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    examId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Exam',
        required: true
    },
    answers: [{
        questionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Question'
        },
        questionNumber: Number,
        selectedAnswers: [String],
        correctAnswers: [String],
        isCorrect: Boolean,
        topic: String
    }],
    score: {
        type: Number,
        required: true
    },
    totalQuestions: {
        type: Number,
        required: true
    },
    percentage: {
        type: Number,
        required: true
    },
    timeSpent: {
        type: Number // in seconds
    },
    strengthsWeaknesses: [{
        topic: String,
        correct: Number,
        total: Number,
        percentage: Number
    }],
    flaggedQuestions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question'
    }],
    pointsEarned: {
        type: Number,
        default: 0
    },
    completedAt: {
        type: Date,
        default: Date.now
    }
});

// Compound index for user's exam history
userProgressSchema.index({ userId: 1, examId: 1, completedAt: -1 });

module.exports = mongoose.model('UserProgress', userProgressSchema);
