const express = require("express")
const { getAchievements, getAchievement, getUserAchievements } = require("../controllers/achievementController")
const { protect } = require("../middleware/auth")
const advancedResults = require("../middleware/advancedResults")
const Achievement = require("../models/Achievement")

const router = express.Router()

router.route("/").get(advancedResults(Achievement), getAchievements)

router.route("/user").get(protect, getUserAchievements)

router.route("/:id").get(getAchievement)

module.exports = router
