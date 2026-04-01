const QuizAttempt = require("../models/QuizAttempt")
const User = require("../models/User")
const mongoose = require("mongoose")

/**
 * Get leaderboard data
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.getLeaderboard = async (req, res) => {
  try {
    const { timeframe = "weekly", topic = "All Topics" } = req.query
    const userId = req.user ? req.user._id : null

    // Determine date range based on timeframe
    const now = new Date()
    let startDate

    switch (timeframe) {
      case "weekly":
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7)
        break
      case "monthly":
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
        break
      case "allTime":
      default:
        startDate = new Date(0) // Beginning of time
        break
    }

    // Build match criteria
    const matchCriteria = {
      createdAt: { $gte: startDate },
    }

    if (topic && topic !== "All Topics") {
      matchCriteria.topic = topic
    }

    // Aggregate to get top scores by user
    const leaderboard = await QuizAttempt.aggregate([
      { $match: matchCriteria },
      {
        $group: {
          _id: "$user",
          score: { $sum: "$score" },
          attempts: { $sum: 1 },
          avgScore: { $avg: "$percentageScore" },
          bestScore: { $max: "$score" },
        },
      },
      { $sort: { score: -1 } },
      { $limit: 50 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 1,
          score: 1,
          attempts: 1,
          avgScore: 1,
          bestScore: 1,
          user: {
            _id: "$user._id",
            name: "$user.name",
            avatar: "$user.avatar",
          },
        },
      },
    ])

    // Add rank to each entry
    const leaderboardWithRank = leaderboard.map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }))

    // Get user's rank if they're not in the top 50
    let userRank = null

    if (userId) {
      const userEntry = leaderboardWithRank.find((entry) => entry.user._id.toString() === userId.toString())

      if (userEntry) {
        userRank = userEntry
      } else {
        // Find user's score
        const userScoreAgg = await QuizAttempt.aggregate([
          {
            $match: {
              ...matchCriteria,
              user: mongoose.Types.ObjectId(userId),
            },
          },
          {
            $group: {
              _id: "$user",
              score: { $sum: "$score" },
              attempts: { $sum: 1 },
              avgScore: { $avg: "$percentageScore" },
              bestScore: { $max: "$score" },
            },
          },
        ])

        if (userScoreAgg.length > 0) {
          const userScore = userScoreAgg[0].score

          // Count users with higher scores
          const higherScoresCount = await QuizAttempt.aggregate([
            { $match: matchCriteria },
            {
              $group: {
                _id: "$user",
                score: { $sum: "$score" },
              },
            },
            { $match: { score: { $gt: userScore } } },
            { $count: "count" },
          ])

          const rank = higherScoresCount.length > 0 ? higherScoresCount[0].count + 1 : 1

          // Get user details
          const user = await User.findById(userId, "name avatar")

          userRank = {
            _id: userId,
            score: userScore,
            attempts: userScoreAgg[0].attempts,
            avgScore: userScoreAgg[0].avgScore,
            bestScore: userScoreAgg[0].bestScore,
            rank,
            user: {
              _id: userId,
              name: user.name,
              avatar: user.avatar,
            },
          }
        }
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        leaderboard: leaderboardWithRank,
        userRank,
        timeframe,
        topic,
      },
    })
  } catch (error) {
    console.error("Error in getLeaderboard:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to get leaderboard data",
      error: error.message,
    })
  }
}

/**
 * Get user's rank
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
exports.getUserRank = async (req, res) => {
  try {
    const { topic = "All Topics" } = req.query
    let userId = req.user._id

    // Ensure userId is an ObjectId instance
    if (!(userId instanceof mongoose.Types.ObjectId)) {
      userId = new mongoose.Types.ObjectId(userId)
    }

    // Build match criteria
    const matchCriteria = {}

    if (topic && topic !== "All Topics") {
      matchCriteria.topic = topic
    }

    // Find user's score
    const userScoreAgg = await QuizAttempt.aggregate([
      {
        $match: {
          ...matchCriteria,
          user: userId,
        },
      },
      {
        $group: {
          _id: "$user",
          score: { $sum: "$score" },
        },
      },
    ])

    if (userScoreAgg.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          rank: null,
          message: "User has not attempted any quizzes yet",
        },
      })
    }

    const userScore = userScoreAgg[0].score

    // Count users with higher scores
    const higherScoresCount = await QuizAttempt.aggregate([
      { $match: matchCriteria },
      {
        $group: {
          _id: "$user",
          score: { $sum: "$score" },
        },
      },
      { $match: { score: { $gt: userScore } } },
      { $count: "count" },
    ])

    const rank = higherScoresCount.length > 0 ? higherScoresCount[0].count + 1 : 1

    // Get user details
    const user = await User.findById(userId, "name avatar")

    return res.status(200).json({
      success: true,
      data: {
        rank,
        score: userScore,
        user: {
          _id: userId,
          name: user.name,
          avatar: user.avatar,
        },
      },
    })
  } catch (error) {
    console.error("Error in getUserRank:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to get user rank",
      error: error.message,
    })
  }
}
