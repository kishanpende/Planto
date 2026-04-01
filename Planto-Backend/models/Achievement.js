const mongoose = require("mongoose");

const AchievementSchema = new mongoose.Schema({
  // Support both name and title for backwards compatibility
  title: {
    type: String,
    required: [true, 'Please provide an achievement title']
  },
  name: {
    type: String,
    get: function() { return this.title; },
    set: function(v) { this.title = v; return v; }
  },
  description: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    required: [true, 'Please specify an achievement type'],
    enum: ['quiz_perfect', 'quiz_first', 'QUIZZES_COMPLETED', 'PLANTS_SCANNED']
  },
  requirement: {
    type: Number,
    required: [true, 'Please provide a requirement value'],
    default: 1
  },
  icon: {
    type: String,
    default: 'award'
  },
  // Support both xpValue and xpReward for backwards compatibility
  xpReward: {
    type: Number,
    default: 100
  },
  xpValue: {
    type: Number,
    get: function() { return this.xpReward; },
    set: function(v) { this.xpReward = v; return v; }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Achievement', AchievementSchema);