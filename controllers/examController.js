const Exam = require('../models/Exam');
const Question = require('../models/Question');

// @desc    Get all exams with filters
// @route   GET /api/exams
// @access  Public
exports.getExams = async (req, res, next) => {
    try {
        const { subject, gradeLevel, type, difficulty, page = 1, limit = 12 } = req.query;

        // Build query
        const query = { isActive: true };

        if (subject) {
            query.subject = Array.isArray(subject) ? { $in: subject } : subject;
        }
        if (gradeLevel) {
            query.gradeLevel = Array.isArray(gradeLevel) ? { $in: gradeLevel } : gradeLevel;
        }
        if (type) {
            query.type = Array.isArray(type) ? { $in: type } : type;
        }
        if (difficulty) query.difficulty = difficulty;

        // Execute query with pagination
        const exams = await Exam.find(query)
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .populate('createdBy', 'fullName');

        const count = await Exam.countDocuments(query);

        res.status(200).json({
            success: true,
            count: exams.length,
            total: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            exams
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Search exams
// @route   GET /api/exams/search
// @access  Public
exports.searchExams = async (req, res, next) => {
    try {
        const { q, subject, gradeLevel } = req.query;

        if (!q) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a search query'
            });
        }

        // Build search query
        const query = {
            isActive: true,
            $or: [
                { title: { $regex: q, $options: 'i' } },
                { description: { $regex: q, $options: 'i' } },
                { subject: { $regex: q, $options: 'i' } },
                { category: { $regex: q, $options: 'i' } }
            ]
        };

        if (subject) {
            query.subject = Array.isArray(subject) ? { $in: subject } : subject;
        }
        if (gradeLevel) {
            query.gradeLevel = Array.isArray(gradeLevel) ? { $in: gradeLevel } : gradeLevel;
        }

        const exams = await Exam.find(query)
            .sort({ rating: -1, createdAt: -1 })
            .populate('createdBy', 'fullName');

        res.status(200).json({
            success: true,
            count: exams.length,
            exams
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single exam
// @route   GET /api/exams/:id
// @access  Public
exports.getExamById = async (req, res, next) => {
    try {
        const exam = await Exam.findById(req.params.id).populate('createdBy', 'fullName');

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        res.status(200).json({
            success: true,
            exam
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get exam questions
// @route   GET /api/exams/:id/questions
// @access  Private
exports.getExamQuestions = async (req, res, next) => {
    try {
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        let selectFields = '-correctAnswer -explanation';

        // Check if user is owner or admin
        if (req.user && (req.user.role === 'admin' || (exam.createdBy && exam.createdBy.toString() === req.user.id))) {
            selectFields = ''; // Return all fields
        }

        const questions = await Question.find({ examId: req.params.id })
            .sort({ questionNumber: 1 })
            .select(selectFields);

        res.status(200).json({
            success: true,
            exam: {
                id: exam._id,
                title: exam.title,
                duration: exam.duration,
                totalQuestions: exam.totalQuestions
            },
            questions
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create exam (Admin only)
// @route   POST /api/exams
// @access  Private/Admin
exports.createExam = async (req, res, next) => {
    try {
        // Add user to req.body
        req.body.createdBy = req.user.id;

        const exam = await Exam.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Exam created successfully',
            exam
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update exam (Admin only)
// @route   PUT /api/exams/:id
// @access  Private/Admin
exports.updateExam = async (req, res, next) => {
    try {
        const exam = await Exam.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        // Make sure user is exam owner or admin
        if (exam.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this exam'
            });
        }

        // If questions are provided, replace them
        if (req.body.questions && Array.isArray(req.body.questions)) {
            // Delete existing questions
            await Question.deleteMany({ examId: req.params.id });

            // Prepare new questions
            const questionsWithExamId = req.body.questions.map(q => ({
                ...q,
                examId: req.params.id
            }));

            // Insert new questions
            await Question.insertMany(questionsWithExamId);

            // Update total questions count in exam
            exam.totalQuestions = questionsWithExamId.length;
            await exam.save();
        }

        res.status(200).json({
            success: true,
            message: 'Exam updated successfully',
            exam
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete exam (Admin only)
// @route   DELETE /api/exams/:id
// @access  Private/Admin
exports.deleteExam = async (req, res, next) => {
    try {
        const exam = await Exam.findById(req.params.id);

        if (!exam) {
            return res.status(404).json({
                success: false,
                message: 'Exam not found'
            });
        }

        // Make sure user is exam owner or admin
        if (exam.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this exam'
            });
        }

        // Soft delete by setting isActive to false
        exam.isActive = false;
        await exam.save();

        res.status(200).json({
            success: true,
            message: 'Exam deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get popular/featured exams
// @route   GET /api/exams/featured
// @access  Public
exports.getFeaturedExams = async (req, res, next) => {
    try {
        const exams = await Exam.find({ isActive: true })
            .sort({ attemptCount: -1, rating: -1 })
            .limit(6);

        res.status(200).json({
            success: true,
            count: exams.length,
            exams
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create multiple questions for an exam
// @route   POST /api/exams/questions
// @access  Private
exports.createQuestions = async (req, res, next) => {
    try {
        const { questions } = req.body;

        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of questions'
            });
        }

        const createdQuestions = await Question.insertMany(questions);

        res.status(201).json({
            success: true,
            message: `${createdQuestions.length} questions created successfully`,
            count: createdQuestions.length
        });
    } catch (error) {
        next(error);
    }
};
