const { GoogleGenerativeAI } = require("@google/generative-ai")

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

/**
 * Generate additional content about a plant using Gemini API
 * @param {Object} plantData - Basic plant data
 * @returns {Promise<Object>} Enhanced plant data
 */exports.generatePlantContent = async (plantData, language = 'en') => {
  try {
    // For Gemini Pro model (text only)
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })

    // Language mapping for instructions
    const languageInstructions = {
      'en': 'English',
      'hi': 'Hindi',
      'mr': 'Marathi',
      'te': 'Telugu',
      'bn': 'Bengali'
    }

    // Prompt for generating comprehensive plant information
    const prompt = `
      I need comprehensive information about a plant called "${plantData.name}" (scientific name: "${plantData.scientificName}").
      
      Please provide the following in JSON format in ${languageInstructions[language]} language:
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

    // Generate content
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }

    throw new Error("Failed to parse generated content")
  } catch (error) {
    console.error("Error generating plant content:", error)
    throw error
  }
}