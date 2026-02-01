const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');

// @desc    Upload an image
// @route   POST /api/upload
// @access  Public (or Private if you want to restrict it)
router.post('/', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        // Return the file path (relative to server root)
        // We'll serve the 'uploads' folder statically
        const filePath = `/uploads/${req.file.filename}`;

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            filePath
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
