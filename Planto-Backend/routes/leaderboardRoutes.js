const express = require("express")
const router = express.Router()
const leaderboardController = require("../controllers/leaderboardController")
const { protect } = require("../middleware/auth")

// Get leaderboard data
router.get("/", leaderboardController.getLeaderboard)

// Get user's rank
router.get("/rank", protect, leaderboardController.getUserRank)

module.exports = router