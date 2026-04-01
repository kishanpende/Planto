const mongoose = require("mongoose")

const QuizAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      index: true,
    },
    topic: {
      type: String,
      required: true,
      index: true,
    },
    score: {
      type: Number,
      required: true,
    },
    maxScore: {
      type: Number,
      required: true,
    },
    percentageScore: {
      type: Number,
      required: true,
    },
    timeSpent: {
      type: Number, // in seconds
    },
    answers: {
      type: Map,
      of: String,
    },
    correctAnswers: {
      type: Number,
      required: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    xpEarned: {
      type: Number,
      required: true,
    },
    achievementsEarned: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Achievement",
      },
    ],
  },
  { timestamps: true },
)

// Indexes for faster queries
QuizAttemptSchema.index({ user: 1, createdAt: -1 })
QuizAttemptSchema.index({ topic: 1, score: -1 })
QuizAttemptSchema.index({ createdAt: -1 })

module.exports = mongoose.model("QuizAttempt", QuizAttemptSchema)
