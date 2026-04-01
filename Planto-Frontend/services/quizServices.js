import apiService from "./apiService"
import geminiService from "./geminiService"

/**
 * Service for handling quiz-related functionality
 */
const quizService = {
  /**
   * Generate quiz questions using the API or local Gemini service
   * @param {Object} params - Parameters for generating quiz questions
   * @returns {Promise<Array>} - Array of quiz questions
   */
  async generateQuizQuestions(params) {
    try {
      // Try to get questions from the API
      const response = await apiService.post("/quizzes/generate", params)

      if (response.data.success) {
        return response.data.data
      }

      throw new Error("Failed to generate quiz questions from API")
    } catch (error) {
      console.warn("API error, falling back to local generation:", error)

      // Fallback to local generation using Gemini service
      return this.generateLocalQuizQuestions(params)
    }
  },

  /**
   * Generate quiz questions locally using Gemini service
   * @param {Object} params - Parameters for generating quiz questions
   * @returns {Promise<Array>} - Array of quiz questions
   */
  async generateLocalQuizQuestions(params) {
    try {
      // Use the Gemini service to generate questions
      const questions = await geminiService.generateQuizQuestions(
        params.plantInfo || { topic: params.topic },
        params.count || 5,
        params.difficulty || "medium",
      )

      return questions
    } catch (error) {
      console.error("Error generating local quiz questions:", error)
      return this.getFallbackQuestions(params.topic)
    }
  },

  /**
   * Get fallback quiz questions if generation fails
   * @param {string} topic - Quiz topic
   * @returns {Array} - Array of fallback quiz questions
   */
  getFallbackQuestions(topic = "Ayurvedic Plants") {
    // Generic Ayurveda questions
    if (topic.toLowerCase().includes("ayurved")) {
      return [
        {
          question: "Which Ayurvedic herb is known as the 'Queen of Herbs'?",
          options: ["Ashwagandha", "Tulsi", "Brahmi", "Neem"],
          correctAnswer: "Tulsi",
          explanation:
            "Tulsi (Holy Basil) is known as the 'Queen of Herbs' in Ayurveda for its numerous health benefits and spiritual significance.",
        },
        {
          question: "Which dosha is associated with the element of fire?",
          options: ["Vata", "Pitta", "Kapha", "Tridosha"],
          correctAnswer: "Pitta",
          explanation:
            "Pitta dosha is associated with the elements of fire and water, governing metabolism and digestion.",
        },
        {
          question: "Which herb is commonly used in Ayurveda for improving memory and cognitive function?",
          options: ["Ashwagandha", "Brahmi", "Turmeric", "Triphala"],
          correctAnswer: "Brahmi",
          explanation:
            "Brahmi (Bacopa monnieri) is known for its cognitive-enhancing properties and is used to improve memory and concentration.",
        },
        {
          question: "What is the Sanskrit term for the science of life?",
          options: ["Yoga", "Ayurveda", "Vedanta", "Dharma"],
          correctAnswer: "Ayurveda",
          explanation: "Ayurveda translates to 'science of life' or 'knowledge of longevity' in Sanskrit.",
        },
        {
          question: "Which Ayurvedic herb is known for its adaptogenic properties that help the body resist stress?",
          options: ["Ashwagandha", "Shatavari", "Guduchi", "Licorice"],
          correctAnswer: "Ashwagandha",
          explanation:
            "Ashwagandha is a powerful adaptogen that helps the body manage stress and promotes overall wellbeing.",
        },
      ]
    }

    // Plant identification questions
    if (topic.toLowerCase().includes("plant") || topic.toLowerCase().includes("identif")) {
      return [
        {
          question: "Which of these plants has heart-shaped leaves?",
          options: ["Tulsi", "Neem", "Aloe Vera", "Ashwagandha"],
          correctAnswer: "Tulsi",
          explanation: "Tulsi (Holy Basil) typically has heart-shaped leaves with serrated edges.",
        },
        {
          question: "Which plant is characterized by its thick, succulent leaves containing gel?",
          options: ["Aloe Vera", "Brahmi", "Turmeric", "Ginger"],
          correctAnswer: "Aloe Vera",
          explanation: "Aloe Vera has thick, succulent leaves filled with a clear gel that has medicinal properties.",
        },
        {
          question: "Which plant has yellow-orange rhizomes used as a spice?",
          options: ["Turmeric", "Ginger", "Ashwagandha", "Shatavari"],
          correctAnswer: "Turmeric",
          explanation: "Turmeric (Curcuma longa) has yellow-orange rhizomes that are dried and ground into a spice.",
        },
        {
          question: "Which plant is known for its bitter leaves and is used to treat malaria?",
          options: ["Neem", "Tulsi", "Brahmi", "Guduchi"],
          correctAnswer: "Neem",
          explanation:
            "Neem (Azadirachta indica) has bitter leaves and has been traditionally used to treat malaria and other infections.",
        },
        {
          question: "Which plant has small, kidney-shaped leaves and grows in wet areas?",
          options: ["Brahmi", "Ashwagandha", "Shatavari", "Licorice"],
          correctAnswer: "Brahmi",
          explanation:
            "Brahmi (Bacopa monnieri) has small, kidney-shaped leaves and typically grows in wet, marshy areas.",
        },
      ]
    }

    // Default questions
    return [
      {
        question: "Which plant is known as 'Indian Ginseng' in Ayurveda?",
        options: ["Brahmi", "Ashwagandha", "Shatavari", "Guduchi"],
        correctAnswer: "Ashwagandha",
        explanation:
          "Ashwagandha (Withania somnifera) is known as 'Indian Ginseng' due to its adaptogenic properties similar to those of ginseng.",
      },
      {
        question: "Which Ayurvedic herb is commonly used for digestive issues?",
        options: ["Triphala", "Ashwagandha", "Brahmi", "Neem"],
        correctAnswer: "Triphala",
        explanation:
          "Triphala is a combination of three fruits (amalaki, bibhitaki, and haritaki) and is commonly used for digestive health.",
      },
      {
        question: "Which herb is known as 'Guduchi' in Ayurveda?",
        options: ["Tinospora cordifolia", "Withania somnifera", "Bacopa monnieri", "Ocimum sanctum"],
        correctAnswer: "Tinospora cordifolia",
        explanation: "Tinospora cordifolia is known as Guduchi or Amrita in Ayurveda and is used to boost immunity.",
      },
      {
        question: "Which plant's leaves are used to make a cooling summer drink in India?",
        options: ["Hibiscus", "Lemongrass", "Mint", "All of the above"],
        correctAnswer: "All of the above",
        explanation: "Hibiscus, lemongrass, and mint are all used to make cooling summer drinks in India.",
      },
      {
        question: "Which part of the turmeric plant is primarily used in Ayurvedic medicine?",
        options: ["Rhizome", "Leaves", "Flowers", "Seeds"],
        correctAnswer: "Rhizome",
        explanation:
          "The rhizome (underground stem) of turmeric is primarily used in Ayurvedic medicine for its anti-inflammatory properties.",
      },
    ]
  },

  /**
   * Submit quiz results to the API
   * @param {Object} results - Quiz results to submit
   * @returns {Promise<Object>} - Response from the API
   */
  async submitQuizResults(results) {
    try {
      const response = await apiService.post("/quizzes/submit", results)
      return response.data
    } catch (error) {
      console.error("Error submitting quiz results:", error)
      throw error
    }
  },

  /**
   * Get user's quiz attempts
   * @param {string} topic - Quiz topic
   * @returns {Promise<Array>} - Array of quiz attempts
   */
  async getQuizAttempts(topic) {
    try {
      const response = await apiService.get(`/quizzes/attempts?topic=${encodeURIComponent(topic)}`)
      return response.data.data
    } catch (error) {
      console.error("Error fetching quiz attempts:", error)
      return []
    }
  },

  /**
   * Get available quiz topics
   * @returns {Promise<Array>} - Array of quiz topics
   */
  async getQuizTopics() {
    try {
      const response = await apiService.get("/quizzes/topics")
      return response.data.data
    } catch (error) {
      console.error("Error fetching quiz topics:", error)
      return ["Ayurvedic Plants", "Medicinal Herbs", "Ayurveda Basics", "Plant Identification", "Herbal Remedies"]
    }
  },

  // Integrate with your existing methods
  async getCategories() {
    try {
      const response = await apiService.get("/quizzes/categories")

      if (response.data.success) {
        return {
          success: true,
          data: response.data.data,
        }
      }

      return {
        success: false,
        error: response.data.message || "Failed to fetch quiz categories",
      }
    } catch (error) {
      console.error("Error fetching quiz categories:", error)

      // Return fallback categories
      return {
        success: true,
        data: [
          { id: "ayurveda", name: "Ayurveda Basics", icon: "book" },
          { id: "herbs", name: "Medicinal Herbs", icon: "feather" },
          { id: "remedies", name: "Home Remedies", icon: "heart" },
          { id: "techniques", name: "Healing Techniques", icon: "activity" },
          { id: "nutrition", name: "Ayurvedic Nutrition", icon: "coffee" },
        ],
      }
    }
  },

  async generateQuiz(category, difficulty = "medium", numQuestions = 5) {
    try {
      // Try to use our new method first
      return await this.generateQuizQuestions({
        topic: category,
        difficulty,
        count: numQuestions,
      })
    } catch (error) {
      console.error("Error using new quiz generation method:", error)

      // Fall back to the existing method
      try {
        // Try to use the server API first
        const response = await apiService.post("/quizzes/generate", {
          category,
          difficulty,
          numQuestions,
        })

        if (response.data.success) {
          return {
            success: true,
            data: response.data.data,
          }
        }

        // If server fails, use Gemini directly
        const quizResult = await geminiService.generateQuiz(category, difficulty, numQuestions)

        return quizResult
      } catch (fallbackError) {
        console.error("Error generating quiz:", fallbackError)
        return {
          success: false,
          error: "Failed to generate quiz. Please try again later.",
        }
      }
    }
  },

  async generatePersonalizedQuiz(plants, difficulty = "medium", numQuestions = 5) {
    try {
      // Try to use our new method first
      return await this.generateQuizQuestions({
        topic: "Personalized Plant Quiz",
        plantInfo: { plants },
        difficulty,
        count: numQuestions,
      })
    } catch (error) {
      console.error("Error using new personalized quiz generation method:", error)

      // Fall back to the existing method
      try {
        // Try to use the server API first
        const response = await apiService.post("/quizzes/generate-personalized", {
          plants,
          difficulty,
          numQuestions,
        })

        if (response.data.success) {
          return {
            success: true,
            data: response.data.data,
          }
        }

        // If server fails, use Gemini directly
        const quizResult = await geminiService.generatePersonalizedQuiz(plants, difficulty, numQuestions)

        return quizResult
      } catch (fallbackError) {
        console.error("Error generating personalized quiz:", fallbackError)
        return {
          success: false,
          error: "Failed to generate personalized quiz. Please try again later.",
        }
      }
    }
  },
}

export default quizService
