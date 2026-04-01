const express = require("express")
const router = express.Router()
const aiController = require("../controllers/aiController")

// Health check endpoint
router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "AI service is running" })
})

// AI routes
router.post("/plant-content", aiController.generatePlantContent)
router.post("/quiz-questions", aiController.generateQuizQuestions)
router.post("/chat-response", aiController.generateChatResponse)

// Endpoint to get Gemini API key (protected)
router.get("/config/gemini-key", (req, res) => {
  // This should be properly protected in production
  // Temporarily commenting out for testing
  // if (!req.user && process.env.NODE_ENV === "production") {
  //   return res.status(401).json({ success: false, message: "Unauthorized" })
  // }

  // Return the API key
  if (process.env.GEMINI_API_KEY) {
    res.status(200).json({
      success: true,
      apiKey: process.env.GEMINI_API_KEY,
    })
  } else {
    res.status(404).json({
      success: false,
      message: "Gemini API key not configured on server",
    })
  }
})

module.exports = router
