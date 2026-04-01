const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { 
  getNotifications,
  markAsRead
} = require('../controllers/notificationController');

// Protect all routes
router.use(protect);

// Routes
router.route('/')
  .get(getNotifications);

router.route('/:id/read')
  .put(markAsRead);

module.exports = router;