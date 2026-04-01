const express = require("express")
const router = express.Router()
const quizController = require("../controllers/quizController")
const { protect } = require("../middleware/auth")

// Generate quiz questions
router.post("/generate", quizController.generateQuizQuestions)

// Submit quiz results
router.post("/submit", protect, quizController.submitQuizResults)

// Get user's quiz attempts
router.get("/attempts", protect, quizController.getQuizAttempts)

// Get available quiz topics
router.get("/topics", quizController.getQuizTopics)

module.exports = router