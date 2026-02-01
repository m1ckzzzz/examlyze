const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide exam title'],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    subject: {
        type: String,
        required: [true, 'Please provide subject'],
        enum: ['Mathematics 1', 'Mathematics 2', 'Physics', 'Chemistry', 'Biology', 'General Science', 'English', 'Thai Language', 'Social Studies', 'TGAT', 'TPAT', 'Other']
    },
    category: {
        type: String,
        default: 'General'
    },
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        default: 'Medium'
    },
    gradeLevel: {
        type: String,
        enum: ['Grade 10', 'Grade 11', 'Grade 12', 'All'],
        default: 'Grade 12'
    },
    duration: {
        type: Number, // in minutes
        required: [true, 'Please provide exam duration']
    },
    totalQuestions: {
        type: Number,
        required: [true, 'Please provide total questions']
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    year: {
        type: Number // For past papers
    },
    type: {
        type: String,
        enum: ['Real Exam (Past Papers)', 'Practice Set', 'Quiz'],
        default: 'Practice Set'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    attemptCount: {
        type: Number,
        default: 0
    },
    averageScore: {
        type: Number,
        default: 0
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for search
examSchema.index({ title: 'text', description: 'text', subject: 'text' });

module.exports = mongoose.model('Exam', examSchema);
