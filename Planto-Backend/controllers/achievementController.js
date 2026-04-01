const Achievement = require("../models/Achievement");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");
const ErrorResponse = require("../utils/errorResponse");



// @desc    Get all achievements
// @route   GET /api/achievements
// @access  Public
exports.getAchievements = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults);
});

// @desc    Get single achievement
// @route   GET /api/achievements/:id
// @access  Public
exports.getAchievement = asyncHandler(async (req, res, next) => {
  const achievement = await Achievement.findById(req.params.id);
  
  if (!achievement) {
    return next(
      new ErrorResponse(`Achievement not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({ success: true, data: achievement });
});

// Achievement handling middleware for quiz attempts
exports.handleQuizAchievements = asyncHandler(async (userId, percentageScore) => {
  try {
    let achievement;
    const user = await User.findById(userId);

    if (percentageScore === 100) {
      achievement = await Achievement.findOne({ type: "QUIZZES_COMPLETED" });

      if (!achievement) {
        achievement = new Achievement({
          title: "Perfect Score",
          description: "Achieve a perfect score on a quiz",
          type: "QUIZZES_COMPLETED",
          icon: "award",
          xpReward: 200,
          requirement: 1,
        });
        await achievement.save();
      }
    } else {
      const attemptCount = await QuizAttempt.countDocuments({ user: userId });

      if (attemptCount === 0) {
        achievement = await Achievement.findOne({ type: "QUIZZES_COMPLETED" });

        if (!achievement) {
          achievement = new Achievement({
            title: "Quiz Explorer",
            description: "Complete your first quiz",
            type: "QUIZZES_COMPLETED",
            icon: "compass",
            xpReward: 100,
            requirement: 1,
          });
          await achievement.save();
        }
      }
    }

    // Add achievement to user if earned
    if (achievement) {
      if (!user.achievements.includes(achievement._id)) {
        user.achievements.push(achievement._id);
        user.xp += achievement.xpReward;
        await user.save();
      }
    }
  } catch (error) {
    console.error("Achievement error:", error);
    // Error handling can be customized here
  }
});

// @desc    Get user achievements
// @route   GET /api/achievements/user
// @access  Private
exports.getUserAchievements = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate("achievements");

  if (!user) {
    return next(new ErrorResponse("User not found", 404));
  }

  const allAchievements = await Achievement.find();

  const achievementsWithProgress = allAchievements.map((achievement) => {
    const isUnlocked = user.achievements.some(
      (a) => a._id.toString() === achievement._id.toString()
    );

    let progress = 0;
    switch (achievement.type) {
      case "PLANTS_SCANNED":
        progress = Math.min(user.plantsScanned, achievement.requirement);
        break;
      case "QUIZZES_COMPLETED":
        progress = Math.min(user.quizzesTaken.length, achievement.requirement);
        break;
      default:
        progress = 0;
    }

    return {
      ...achievement.toObject(),
      isUnlocked,
      progress,
      total: achievement.requirement,
    };
  });

  res.status(200).json({
    success: true,
    data: achievementsWithProgress,
  });
});
