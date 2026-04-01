const mongoose = require("mongoose")
const Quiz = require("../models/Quiz")
const geminiService = require("../services/geminiServices")
const QuizAttempt = require("../models/QuizAttempt")
const User = require("../models/User")
const Achievement = require("../models/Achievement")



// Get all quizzes
const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({}).sort({ createdAt: -1 })
    res.status(200).json(quizzes)
  } catch (error) {
    console.error("Error in getQuizzes:", error)
    // Log more specific information
    if (error.name === 'ValidationError') {
      console.error("Validation error details:", error.errors)
    }
    return res.status(500).json({
      success: false,
      message: "Failed to get quizzes",
      error: error.message,
    })
  }
}

// Get a single quiz
const getQuiz = async (req, res) => {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "Invalid quiz ID" })
  }

  const quiz = await Quiz.findById(id)

  if (!quiz) {
    return res.status(404).json({ error: "Quiz not found" })
  }

  res.status(200).json(quiz)
}

// Create a new quiz
const createQuiz = async (req, res) => {
  const { title, questions } = req.body

  try {
    const quiz = await Quiz.create({ title, questions })
    res.status(201).json(quiz)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
}

// Delete a quiz
const deleteQuiz = async (req, res) => {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "Invalid quiz ID" })
  }

  const quiz = await Quiz.findByIdAndDelete(id)

  if (!quiz) {
    return res.status(404).json({ error: "Quiz not found" })
  }

  res.status(200).json({ message: "Quiz deleted successfully" })
}

// Update a quiz
const updateQuiz = async (req, res) => {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: "Invalid quiz ID" })
  }

  const quiz = await Quiz.findByIdAndUpdate(id, { ...req.body }, { new: true })

  if (!quiz) {
    return res.status(404).json({ error: "Quiz not found" })
  }

  res.status(200).json(quiz)
}

/**
 * Generate quiz questions
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
const generateQuizQuestions = async (req, res) => {
  try {
    const { topic, difficulty, plantInfo, count = 5 } = req.body

    // Check if we have a pre-existing quiz for this topic
    let quiz = await Quiz.findOne({
      topic,
      difficulty,
      isActive: true,
    }).sort({ createdAt: -1 })

    // If quiz exists and has enough questions, use it
    if (quiz && quiz.questions.length >= count) {
      // Randomly select questions if there are more than requested
      let questions = quiz.questions
      if (questions.length > count) {
        questions = questions.sort(() => 0.5 - Math.random()).slice(0, count)
      }

      return res.status(200).json({
        success: true,
        data: questions,
      })
    }

    // Otherwise, generate new questions using Gemini API
    let questions
    try {
      questions = await geminiService.generateQuizQuestions(topic, count, difficulty, plantInfo)
    } catch (error) {
      console.error("Error generating quiz questions:", error)
      return res.status(500).json({
        success: false,
        message: "Failed to generate quiz questions",
        error: error.message,
      })
    }

    // Create a new quiz with the generated questions
    quiz = new Quiz({
      title: `${topic} Quiz`,
      description: `Test your knowledge about ${topic}`,
      topic,
      difficulty,
      questions,
      totalPoints: count * 100,
      createdBy: req.user ? req.user._id : null,
    })

    await quiz.save()

    return res.status(200).json({
      success: true,
      data: questions,
    })
  } catch (error) {
    console.error("Error in generateQuizQuestions:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to generate quiz questions",
      error: error.message,
    })
  }
}

/**
 * Submit quiz results
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */

const submitQuizResults = async (req, res) => {
  try {
    const { quizId, score, answers, timeSpent, topic } = req.body;
    const userId = req.user._id;

    // Calculate quiz statistics
    const answersMap = new Map(Object.entries(answers));
    let correctAnswers = 0;
    let totalQuestions = answersMap.size;
    let maxScore = totalQuestions * 100;

    // If we have a quiz ID, verify correct answers
    let quiz = null;
    if (quizId && mongoose.Types.ObjectId.isValid(quizId)) {
      quiz = await Quiz.findById(quizId);

      if (quiz) {
        // Count correct answers
        quiz.questions.forEach((question, index) => {
          if (answersMap.get(index.toString()) === question.correctAnswer) {
            correctAnswers++;
          }
        });

        totalQuestions = quiz.questions.length;
        maxScore = quiz.totalPoints;
      }
    } else {
      // If no quiz ID, trust the provided score
      correctAnswers = Math.round(score / 100);
    }

    // Calculate percentage score
    const percentageScore = (score / maxScore) * 100;

    // Calculate XP earned based on score and difficulty
    const difficultyMultiplier = quiz?.difficulty === "hard" ? 1.5 : quiz?.difficulty === "easy" ? 0.8 : 1;
    const xpEarned = Math.round(score * 0.1 * difficultyMultiplier);

    // Create quiz attempt record
    const quizAttempt = new QuizAttempt({
      user: userId,
      quiz: quiz ? quiz._id : null,
      topic: topic || quiz?.topic || "General Knowledge",
      score,
      maxScore,
      percentageScore,
      timeSpent,
      answers: answersMap,
      correctAnswers,
      totalQuestions,
      xpEarned,
    });

    // Check for achievements
    let achievement = null;

    // Perfect score achievement
    if (percentageScore === 100) {
      achievement = await Achievement.findOne({ type: "quiz_perfect" });

      if (!achievement) {
        // Create achievement if it doesn't exist
        // UPDATED: Using the correct field names expected by the Achievement model
        achievement = new Achievement({
          title: "Perfect Score", // Changed from name to title
          description: "Achieve a perfect score on a quiz",
          type: "quiz_perfect",
          icon: "award",
          xpReward: 200, // Changed from xpValue to xpReward if needed
          requirement: 1 // Added requirement field
        });
        await achievement.save();
      }
    }
    // First quiz achievement
    else {
      const attemptCount = await QuizAttempt.countDocuments({ user: userId });

      if (attemptCount === 0) {
        achievement = await Achievement.findOne({ type: "quiz_first" });

        if (!achievement) {
          // Create achievement if it doesn't exist
          // UPDATED: Using the correct field names expected by the Achievement model
          achievement = new Achievement({
            title: "Quiz Explorer", // Changed from name to title
            description: "Complete your first quiz",
            type: "quiz_first",
            icon: "compass",
            xpReward: 100, // Changed from xpValue to xpReward if needed
            requirement: 1 // Added requirement field
          });
          await achievement.save();
        }
      }
    }

    // Add achievement to user if earned
    if (achievement) {
      // Check if user already has this achievement
      const user = await User.findById(userId);

      if (user) {
        // Ensure achievements array exists
        if (!user.achievements) {
          user.achievements = [];
        }

        // Check if user already has this achievement
        const hasAchievement = user.achievements.some(ach => 
          ach && ach.toString() === achievement._id.toString()
        );

        if (!hasAchievement) {
          // Add achievement to user
          user.achievements.push(achievement._id);

          // Add XP from achievement - adjust property name if needed
          const xpToAdd = achievement.xpReward || achievement.xpValue || 0;
          user.xp += xpToAdd;

          // Add achievement to quiz attempt
          quizAttempt.achievementsEarned.push(achievement._id);

          // Save user
          await user.save();
        }
      } else {
        console.error(`User with ID ${userId} not found when trying to add achievement`);
      }
    }

    // Add XP to user
    await User.findByIdAndUpdate(userId, {
      $inc: { xp: xpEarned },
    });

    // Save quiz attempt
    await quizAttempt.save();

    return res.status(200).json({
      success: true,
      data: {
        score,
        percentageScore,
        correctAnswers,
        totalQuestions,
        xpEarned,
        achievement: achievement
          ? {
              _id: achievement._id,
              name: achievement.title || achievement.name, // Handle either field name
              description: achievement.description,
              icon: achievement.icon,
              xpEarned: achievement.xpReward || achievement.xpValue || 0, // Handle either field name
            }
          : null,
      },
    });
  } catch (error) {
    console.error("Error in submitQuizResults:", error);
    // Log more specific information
    if (error.name === 'ValidationError') {
      console.error("Validation error details:", error.errors);
    }
    return res.status(500).json({
      success: false,
      message: "Failed to submit quiz results",
      error: error.message,
    });
  }
};

    
/**
 * Get user's quiz attempts
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
const getQuizAttempts = async (req, res) => {
  try {
    const { topic } = req.query
    const userId = req.user._id

    const query = { user: userId }

    if (topic && topic !== "All Topics") {
      query.topic = topic
    }

    const attempts = await QuizAttempt.find(query).sort({ createdAt: -1 }).limit(10)

    return res.status(200).json({
      success: true,
      data: attempts,
    })
  } catch (error) {
    console.error("Error in getQuizAttempts:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to get quiz attempts",
      error: error.message,
    })
  }
}

/**
 * Get available quiz topics
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
const getQuizTopics = async (req, res) => {
  try {
    const topics = await Quiz.distinct("topic")

    return res.status(200).json({
      success: true,
      data: topics,
    })
  } catch (error) {
    console.error("Error in getQuizTopics:", error)
    return res.status(500).json({
      success: false,
      message: "Failed to get quiz topics",
      error: error.message,
    })
  }
}

const generateQuiz = async (req, res) => {
  const { topic, numberOfQuestions } = req.body

  try {
    const prompt = `Generate a quiz about ${topic} with ${numberOfQuestions} questions. Each question should have 4 options and one correct answer. Return the quiz as a JSON object with the following format:
    {
      "title": "${topic} Quiz",
      "questions": [
        {
          "question": "Question 1",
          "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
          "correctAnswer": "Option 1"
        },
        {
          "question": "Question 2",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "Option B"
        }
      ]
    }`

    const result = await geminiService.generateContent(prompt)

    if (result && result.candidates && result.candidates.length > 0) {
      try {
        const quizData = JSON.parse(result.candidates[0].content.parts[0].text)

        if (!quizData.title || !quizData.questions || !Array.isArray(quizData.questions)) {
          return res.status(500).json({ error: "Invalid quiz format received from Gemini" })
        }

        const quiz = await Quiz.create(quizData)
        res.status(201).json(quiz)
      } catch (parseError) {
        console.error("Error parsing JSON from Gemini:", parseError)
        return res.status(500).json({ error: "Failed to parse quiz data from Gemini" })
      }
    } else {
      console.error("Unexpected result format from Gemini:", result)
      res.status(500).json({ error: "Failed to generate quiz content" })
    }
  } catch (error) {
    console.error("Error generating quiz:", error)
    res.status(500).json({ error: "Failed to generate quiz" })
  }
}

module.exports = {
  getQuizzes,
  getQuiz,
  createQuiz,
  deleteQuiz,
  updateQuiz,
  generateQuiz,
  generateQuizQuestions,
  submitQuizResults,
  getQuizAttempts,
  getQuizTopics,
}
