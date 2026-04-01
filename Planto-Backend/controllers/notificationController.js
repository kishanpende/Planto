const asyncHandler = require('../middleware/asyncHandler'); // Changed from 'async' to 'asyncHandler'
const Notification = require('../models/Notification');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ 
    user: req.user.id 
  })
  .sort('-createdAt')
  .limit(20);

  // Add debug logging
  console.log('Fetching notifications for user:', req.user.id);
  console.log('Found notifications:', notifications);

  res.status(200).json({
    success: true,
    count: notifications.length,
    data: notifications
  });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id
// @access  Private
exports.markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  notification.read = true;
  await notification.save();

  res.status(200).json({
    success: true,
    data: notification
  });
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
exports.deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  if (notification.user.toString() !== req.user.id) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized'
    });
  }

  await notification.deleteOne();

  res.status(200).json({
    success: true,
    data: {}
  });
});