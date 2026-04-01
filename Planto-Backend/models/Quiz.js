const mongoose = require("mongoose")

const QuizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    topic: {
      type: String,
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    questions: [
      {
        question: {
          type: String,
          required: true,
        },
        options: {
          type: [String],
          required: true,
          validate: {
            validator: (options) => options.length >= 2 && options.length <= 6,
            message: "Quiz options must be between 2 and 6 options",
          },
        },
        correctAnswer: {
          type: String,
          required: true,
        },
        explanation: {
          type: String,
        },
        imageUrl: {
          type: String,
        },
      },
    ],
    timeLimit: {
      type: Number, // seconds per question
      default: 30,
    },
    totalPoints: {
      type: Number,
      default: 500,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true },
)

// Index for faster queries
QuizSchema.index({ topic: 1, difficulty: 1 })
QuizSchema.index({ isActive: 1 })

module.exports = mongoose.model("Quiz", QuizSchema)
