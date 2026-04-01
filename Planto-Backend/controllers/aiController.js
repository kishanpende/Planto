const { GoogleGenerativeAI } = require("@google/generative-ai")

// Check for API key
const API_KEY = process.env.GEMINI_API_KEY
if (!API_KEY) {
  console.warn("WARNING: GEMINI_API_KEY is not set in environment variables")
}

// Initialize Gemini API with error handling
let genAI = null
let model = null

try {
  if (API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY)
    model = genAI.getGenerativeModel({ model: "gemini-pro" })
    console.log("Gemini API initialized successfully")
  }
} catch (error) {
  console.error("Failed to initialize Gemini API:", error)
}

/**
 * Generate detailed plant information
 */
exports.generatePlantContent = async (req, res) => {
  try {
    // Check if Gemini API is initialized
    if (!model) {
      return res.status(503).json({
        success: false,
        message: "Gemini API not available",
        error: "API_KEY_MISSING",
      })
    }

    const { basicPlantInfo, language = "en" } = req.body

    if (!basicPlantInfo || !basicPlantInfo.name) {
      return res.status(400).json({
        success: false,
        message: "Plant information is required",
        error: "MISSING_PLANT_INFO",
      })
    }

    const languageInstructions = {
      en: "English",
      hi: "Hindi",
      mr: "Marathi",
      te: "Telugu",
      bn: "Bengali",
      ta: "Tamil",
      gu: "Gujarati",
      kn: "Kannada",
      ml: "Malayalam",
    }

    const targetLanguage = languageInstructions[language] || "English"

    // Prompt for generating comprehensive plant information
    const prompt = `
      I need comprehensive information about a plant called "${basicPlantInfo.name}" (scientific name: "${basicPlantInfo.scientificName || "Unknown"}").
      
      Please provide the following in JSON format in ${targetLanguage} language:
      1. A detailed description of the plant (physical characteristics, habitat, etc.)
      2. A list of medicinal benefits and therapeutic properties
      3. Traditional uses in Ayurvedic medicine
      4. Detailed preparation methods for medicinal use
      5. Potential side effects or contraindications
      6. Historical significance and cultural context
      
      Format the response as a JSON object with the following structure:
      {
        "description": "Detailed description...",
        "benefits": ["Benefit 1", "Benefit 2", ...],
        "uses": ["Use 1", "Use 2", ...],
        "preparation": "Preparation methods...",
        "sideEffects": "Side effects...",
        "history": "Historical information..."
      }
      
      Only return the JSON object, no additional text.
    `

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return res.json({
        success: true,
        data: JSON.parse(jsonMatch[0]),
      })
    }
    throw new Error("Failed to parse generated content")
  } catch (error) {
    console.error("Error generating plant content:", error)
    return res.status(500).json({
      success: false,
      message: "AI service error",
      error: error.message,
    })
  }
}

/**
 * Generate quiz questions
 */
exports.generateQuizQuestions = async (req, res) => {
  try {
    // Check if Gemini API is initialized
    if (!model) {
      return res.status(503).json({
        success: false,
        message: "Gemini API not available",
        error: "API_KEY_MISSING",
      })
    }

    const { plantInfo = null, numQuestions = 5, difficulty = "medium" } = req.body

    let prompt
    if (plantInfo) {
      // Plant-specific quiz
      prompt = `
        Create ${numQuestions} multiple-choice quiz questions about the Ayurvedic plant "${plantInfo.name}" (${plantInfo.scientificName || "Unknown scientific name"}) with ${difficulty} difficulty.
        
        Here's some information about the plant to help you create relevant questions:
        ${plantInfo.description || ""}
        ${plantInfo.medicinalProperties || ""}
        
        For each question:
        1. Include 4 possible answers
        2. Mark the correct answer
        3. Provide a brief explanation for why the answer is correct
        
        Format the response as a JSON array with the following structure:
        [
          {
            "text": "Question text",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": "Correct option",
            "explanation": "Explanation for the correct answer"
          },
          ...
        ]
        
        Only return the JSON array, no additional text.
      `
    } else {
      // General Ayurveda quiz
      prompt = `
        Create ${numQuestions} multiple-choice quiz questions about Ayurvedic plants and herbs with ${difficulty} difficulty.
        
        Cover topics such as:
        - Medicinal properties of common Ayurvedic plants
        - Traditional uses in Ayurvedic medicine
        - Plant identification and characteristics
        - Preparation methods for herbal remedies
        - Historical and cultural significance
        
        For each question:
        1. Include 4 possible answers
        2. Mark the correct answer
        3. Provide a brief explanation for why the answer is correct
        
        Format the response as a JSON array with the following structure:
        [
          {
            "text": "Question text",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correctAnswer": "Correct option",
            "explanation": "Explanation for the correct answer"
          },
          ...
        ]
        
        Only return the JSON array, no additional text.
      `
    }

    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    const jsonMatch = text.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      return res.json({
        success: true,
        data: JSON.parse(jsonMatch[0]),
      })
    }
    throw new Error("Failed to parse generated quiz questions")
  } catch (error) {
    console.error("Error generating quiz questions:", error)
    return res.status(500).json({
      success: false,
      message: "AI service error",
      error: error.message,
    })
  }
}

/**
 * Generate chat response
 */
exports.generateChatResponse = async (req, res) => {
  try {
    // Check if Gemini API is initialized
    if (!model) {
      return res.status(503).json({
        success: false,
        message: "Gemini API not available",
        error: "API_KEY_MISSING",
      })
    }

    const { plantInfo, userMessage, language = "en" } = req.body

    if (!plantInfo || !userMessage) {
      return res.status(400).json({
        success: false,
        message: "Plant information and user message are required",
        error: "MISSING_REQUIRED_FIELDS",
      })
    }

    const languageInstructions = {
      en: "English",
      hi: "Hindi",
      mr: "Marathi",
      te: "Telugu",
      bn: "Bengali",
      ta: "Tamil",
      gu: "Gujarati",
      kn: "Kannada",
      ml: "Malayalam",
    }

    const targetLanguage = languageInstructions[language] || "English"

    // Prompt for generating chat response
    const prompt = `
      You are an Ayurvedic plant expert assistant. You're having a conversation about the plant "${plantInfo.name}" (${plantInfo.scientificName || "Unknown scientific name"}).
      
      Here's some information about the plant to help you provide accurate responses:
      ${plantInfo.description || ""}
      ${plantInfo.medicinalProperties || ""}
      
      The user asks: "${userMessage}"
      
      Provide a helpful, informative response in ${targetLanguage} language. Keep your response concise (maximum 3-4 sentences) but informative. If you don't know the answer, admit it rather than making up information.
    `

    const result = await model.generateContent(prompt)
    const response = await result.response

    return res.json({
      success: true,
      data: {
        response: response.text(),
      },
    })
  } catch (error) {
    console.error("Error generating chat response:", error)
    return res.status(500).json({
      success: false,
      message: "AI service error",
      error: error.message,
    })
  }
}
