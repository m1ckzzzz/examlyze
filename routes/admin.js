const express = require('express');
const router = express.Router();
const { getUserPersistenceStats } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes here should be protected and only for admins
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/stats/dashboard
router.get('/stats/dashboard', getUserPersistenceStats);

module.exports = router;
