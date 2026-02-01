const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    examId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Exam',
        required: true
    },
    questionNumber: {
        type: Number,
        required: true
    },
    questionText: {
        type: String,
        required: [true, 'Please provide question text']
    },
    imageUrl: {
        type: String, // Optional URL to an image
        required: false
    },
    options: [{
        label: {
            type: String,
            required: true,
            enum: ['A', 'B', 'C', 'D', 'E']
        },
        text: {
            type: String,
            required: true
        }
    }],
    correctAnswer: {
        type: String,
        required: [true, 'Please provide correct answer'],
        enum: ['A', 'B', 'C', 'D', 'E']
    },
    topic: {
        type: String,
        required: false // Optional: For analytics (e.g., "Grammar", "Vocabulary", "Reading Comprehension")
    },
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        default: 'Medium'
    },
    explanation: {
        type: String // Optional explanation for the correct answer
    }
});

// Compound index for efficient querying
questionSchema.index({ examId: 1, questionNumber: 1 });

module.exports = mongoose.model('Question', questionSchema);
