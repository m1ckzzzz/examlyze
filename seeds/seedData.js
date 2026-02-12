const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const User = require('../models/User');

// Load env vars
dotenv.config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/examlyze')
    .then(() => console.log('✅ MongoDB connected'))
    .catch(err => {
        console.error('❌ MongoDB connection error:', err);
        process.exit(1);
    });

// Sample exam data
const exams = [
    {
        title: 'TGAT1 - English Communication (2023)',
        description: 'Official TGAT English exam from 2023',
        subject: 'English',
        category: 'TGAT',
        difficulty: 'Medium',
        gradeLevel: 'Grade 12',
        duration: 60,
        totalQuestions: 60,
        rating: 4.8,
        year: 2023,
        type: 'Real Exam (Past Papers)'
    },
    {
        title: 'A-Level Mathematics 1 (Mock)',
        description: 'Comprehensive mathematics practice exam covering algebra and calculus',
        subject: 'Mathematics',
        category: 'A-Level',
        difficulty: 'Hard',
        gradeLevel: 'Grade 12',
        duration: 90,
        totalQuestions: 30,
        rating: 4.5,
        type: 'Practice Set'
    },
    {
        title: 'Physics: Mechanics & Motion',
        description: 'Practice questions on mechanics, motion, and forces',
        subject: 'Physics',
        category: 'Mechanics',
        difficulty: 'Medium',
        gradeLevel: 'Grade 11',
        duration: 60,
        totalQuestions: 45,
        rating: 4.2,
        type: 'Practice Set'
    },
    {
        title: 'GAT Vocabulary Booster',
        description: 'Intensive vocabulary practice for GAT exam',
        subject: 'English',
        category: 'GAT',
        difficulty: 'Easy',
        gradeLevel: 'All',
        duration: 0,
        totalQuestions: 100,
        rating: 4.9,
        type: 'Quiz'
    },
    {
        title: 'Calculus I: Limits & Continuity',
        description: 'Fundamental calculus concepts and problem solving',
        subject: 'Mathematics',
        category: 'Calculus',
        difficulty: 'Medium',
        gradeLevel: 'Grade 12',
        duration: 45,
        totalQuestions: 20,
        rating: 4.6,
        type: 'Practice Set'
    },
    {
        title: 'Chemistry: Organic Chemistry Basics',
        description: 'Introduction to organic chemistry and reactions',
        subject: 'Chemistry',
        category: 'Organic Chemistry',
        difficulty: 'Hard',
        gradeLevel: 'Grade 12',
        duration: 75,
        totalQuestions: 40,
        rating: 4.3,
        type: 'Practice Set'
    }
];

// Sample questions for TGAT English exam
const tgatQuestions = [
    {
        questionNumber: 1,
        questionText: 'Choose the best answer to complete the sentence.\n\n"Despite the heavy rain, the football match was ______ until the next day."',
        options: [
            { label: 'A', text: 'cancelled' },
            { label: 'B', text: 'postponed' },
            { label: 'C', text: 'continued' },
            { label: 'D', text: 'accelerated' },
            { label: 'E', text: 'diminished' }
        ],
        correctAnswers: ['B'],
        topic: 'Vocabulary',
        difficulty: 'Medium',
        explanation: 'Postponed means delayed to a later time, which fits the context.'
    },
    {
        questionNumber: 2,
        questionText: 'Which word is closest in meaning to "meticulous"?',
        options: [
            { label: 'A', text: 'careless' },
            { label: 'B', text: 'careful' },
            { label: 'C', text: 'quick' },
            { label: 'D', text: 'lazy' },
            { label: 'E', text: 'rough' }
        ],
        correctAnswers: ['B'],
        topic: 'Vocabulary',
        difficulty: 'Easy'
    },
    {
        questionNumber: 3,
        questionText: 'Select the grammatically correct sentence.',
        options: [
            { label: 'A', text: 'She don\'t like coffee.' },
            { label: 'B', text: 'She doesn\'t likes coffee.' },
            { label: 'C', text: 'She doesn\'t like coffee.' },
            { label: 'D', text: 'She not like coffee.' },
            { label: 'E', text: 'She doesn\'t liking coffee.' }
        ],
        correctAnswers: ['C'],
        topic: 'Grammar',
        difficulty: 'Easy'
    },
    {
        questionNumber: 4,
        questionText: 'What is the main idea of the following passage?\n\n"Climate change is affecting ecosystems worldwide. Rising temperatures are causing ice caps to melt and sea levels to rise."',
        options: [
            { label: 'A', text: 'Ice caps are beautiful' },
            { label: 'B', text: 'Climate change has global environmental impacts' },
            { label: 'C', text: 'Sea levels never change' },
            { label: 'D', text: 'Ecosystems are stable' },
            { label: 'E', text: 'Temperature is constant' }
        ],
        correctAnswers: ['B'],
        topic: 'Reading Comprehension',
        difficulty: 'Medium'
    },
    {
        questionNumber: 5,
        questionText: 'Choose the word that best completes the analogy:\n\nBook : Library :: Car : ______',
        options: [
            { label: 'A', text: 'Road' },
            { label: 'B', text: 'Garage' },
            { label: 'C', text: 'Engine' },
            { label: 'D', text: 'Driver' },
            { label: 'E', text: 'Wheel' }
        ],
        correctAnswers: ['B'],
        topic: 'Logic',
        difficulty: 'Medium'
    }
];

// Sample questions for Math exam
const mathQuestions = [
    {
        questionNumber: 1,
        questionText: 'Solve for x: 2x + 5 = 15',
        options: [
            { label: 'A', text: 'x = 3' },
            { label: 'B', text: 'x = 5' },
            { label: 'C', text: 'x = 7' },
            { label: 'D', text: 'x = 10' },
            { label: 'E', text: 'x = 20' }
        ],
        correctAnswers: ['B'],
        topic: 'Algebra',
        difficulty: 'Easy'
    },
    {
        questionNumber: 2,
        questionText: 'What is the derivative of f(x) = x²?',
        options: [
            { label: 'A', text: 'x' },
            { label: 'B', text: '2x' },
            { label: 'C', text: 'x²' },
            { label: 'D', text: '2' },
            { label: 'E', text: '0' }
        ],
        correctAnswers: ['B'],
        topic: 'Calculus',
        difficulty: 'Medium'
    },
    {
        questionNumber: 3,
        questionText: 'If a triangle has sides of length 3, 4, and 5, what type of triangle is it?',
        options: [
            { label: 'A', text: 'Equilateral' },
            { label: 'B', text: 'Isosceles' },
            { label: 'C', text: 'Right triangle' },
            { label: 'D', text: 'Obtuse' },
            { label: 'E', text: 'Acute' }
        ],
        correctAnswers: ['C'],
        topic: 'Geometry',
        difficulty: 'Easy'
    }
];

// Sample user data
const users = [
    {
        fullName: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        profile: {
            gradeLevel: 'Grade 12',
            targetExams: ['TGAT', 'A-Level'],
            subjects: ['Mathematics', 'English']
        }
    },
    {
        fullName: 'Jane Smith',
        email: 'jane@example.com',
        password: 'password123',
        profile: {
            gradeLevel: 'Grade 11',
            targetExams: ['GAT'],
            subjects: ['Physics', 'Chemistry']
        }
    },
    {
        fullName: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
        profile: {
            gradeLevel: 'Other'
        }
    }
];

// Seed function
const seedDatabase = async () => {
    try {
        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await Exam.deleteMany({});
        await Question.deleteMany({});
        await User.deleteMany({});

        // Insert exams
        console.log('📝 Creating exams...');
        const createdExams = await Exam.insertMany(exams);
        console.log(`✅ Created ${createdExams.length} exams`);

        // Insert questions for TGAT exam
        console.log('❓ Creating questions...');
        const tgatExam = createdExams.find(e => e.title.includes('TGAT1'));
        const mathExam = createdExams.find(e => e.title.includes('A-Level Mathematics'));

        const tgatQuestionsWithExamId = tgatQuestions.map(q => ({
            ...q,
            examId: tgatExam._id
        }));

        const mathQuestionsWithExamId = mathQuestions.map(q => ({
            ...q,
            examId: mathExam._id
        }));

        await Question.insertMany([...tgatQuestionsWithExamId, ...mathQuestionsWithExamId]);
        console.log(`✅ Created ${tgatQuestions.length + mathQuestions.length} questions`);

        // Insert users - use .create() to trigger password hashing
        console.log('👥 Creating users...');
        const createdUsers = [];
        for (const userData of users) {
            const user = await User.create(userData);
            createdUsers.push(user);
        }
        console.log(`✅ Created ${createdUsers.length} users`);

        console.log('\n🎉 Database seeded successfully!');
        console.log('\n📋 Test Credentials:');
        console.log('   User: john@example.com / password123');
        console.log('   Admin: admin@example.com / admin123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

// Run seed
seedDatabase();
