const mongoose = require('mongoose');
const Notification = require('../models/Notification');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error('Database connection error:', err);
    process.exit(1);
  }
};

const seedNotifications = async (userId) => {
  if (!userId) {
    console.error('Please provide a user ID');
    process.exit(1);
  }

  await connectDB();

  const notifications = [
    {
      user: userId,
      title: 'Welcome to ARVeda',
      message: 'Thank you for joining our community!',
      type: 'general'
    },
    {
      user: userId,
      title: 'New Feature Available',
      message: 'Check out our new plant identification feature',
      type: 'alert'
    }
  ];

  try {
    // Clear existing notifications for this user
    await Notification.deleteMany({ user: userId });
    
    // Insert new notifications
    await Notification.insertMany(notifications);
    console.log('Test notifications seeded successfully');
  } catch (error) {
    console.error('Error seeding notifications:', error);
  } finally {
    await mongoose.connection.close();
  }
};

// Get user ID from command line argument
const userId = process.argv[2];
seedNotifications(userId);