import * as FileSystem from "expo-file-system"
import { getTranslation } from "./translationServices"
const axios = require("axios")

// Gemini API service for plant recognition
const geminiService = {
  apiKey: process.env.GEMINI_API_KEY ,
  baseUrl: process.env.GEMINI_BASE_URL ,
  model: "gemini-2.0-flash",

  // Cache for storing plant data to avoid repeated API calls
  cache: {},

  initialize() {
    console.log("Gemini API service initialized")
  },

  isInitialized() {
    return !!this.apiKey
  },

  // Process text query for plant information
  async processTextQuery(query, language = "en") {
    try {
      // Check cache first
      const cacheKey = `text_${query}_${language}`
      if (this.cache[cacheKey]) {
        console.log("Returning cached plant data for query:", query)
        return this.cache[cacheKey]
      }

      const endpoint = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`

      const systemPrompt =
        language === "en" ? this.getEnglishSystemPrompt() : await this.getTranslatedSystemPrompt(language)

      const payload = {
        contents: [
          {
            parts: [
              {
                text: `${systemPrompt}\n\nUser query: ${query}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 2048,
          topP: 0.95,
          topK: 40,
        },
      }

      console.log("Sending request to Gemini API for text query:", query)
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Gemini API error: ${errorData.error?.message || "Unknown error"}`)
      }

      const data = await response.json()
      const textContent = data.candidates[0]?.content?.parts[0]?.text || ""

      // Try to extract JSON from the response
      try {
        // Look for JSON object in the response
        const jsonMatch = textContent.match(/\{[\s\S]*\}/)
        let plantData

        if (jsonMatch) {
          plantData = JSON.parse(jsonMatch[0])

          // Ensure properties is a string
          if (plantData.properties && typeof plantData.properties === "object") {
            plantData.properties = this.formatPropertiesObject(plantData.properties)
          }
        } else {
          // If no JSON found, create a structured object from the text
          plantData = this.extractStructuredData(textContent, query)
        }

        // Cache the result
        this.cache[cacheKey] = plantData
        return plantData
      } catch (parseError) {
        console.error("Error parsing JSON from response:", parseError)
        // Create a fallback structured object
        const fallbackData = this.extractStructuredData(textContent, query)
        this.cache[cacheKey] = fallbackData
        return fallbackData
      }
    } catch (error) {
      console.error("Error processing text query:", error)
      throw error
    }
  },

  // Process image for plant recognition
  async processImage(imageUri, language = "en") {
    try {
      // Check cache first using image URI as key
      const cacheKey = `image_${imageUri}_${language}`
      if (this.cache[cacheKey]) {
        console.log("Returning cached plant data for image")
        return this.cache[cacheKey]
      }

      // First convert the image to base64
      const base64Image = await this.getBase64ForImage(imageUri)

      const endpoint = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`

      const systemPrompt =
        language === "en" ? this.getEnglishSystemPrompt() : await this.getTranslatedSystemPrompt(language)

      const payload = {
        contents: [
          {
            parts: [
              {
                text: systemPrompt,
              },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Image,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 2048,
          topP: 0.95,
          topK: 40,
        },
      }

      console.log("Sending request to Gemini API for image recognition")
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Gemini API error: ${errorData.error?.message || "Unknown error"}`)
      }

      const data = await response.json()
      const textContent = data.candidates[0]?.content?.parts[0]?.text || ""

      // Try to extract JSON from the response
      try {
        // Look for JSON object in the response
        const jsonMatch = textContent.match(/\{[\s\S]*\}/)
        let plantData

        if (jsonMatch) {
          plantData = JSON.parse(jsonMatch[0])

          // Ensure properties is a string
          if (plantData.properties && typeof plantData.properties === "object") {
            plantData.properties = this.formatPropertiesObject(plantData.properties)
          }
        } else {
          // If no JSON found, create a structured object from the text
          plantData = this.extractStructuredData(textContent)
        }

        // Cache the result
        this.cache[cacheKey] = plantData
        return plantData
      } catch (parseError) {
        console.error("Error parsing JSON from response:", parseError)
        // Create a fallback structured object
        const fallbackData = this.extractStructuredData(textContent)
        this.cache[cacheKey] = fallbackData
        return fallbackData
      }
    } catch (error) {
      console.error("Error processing image:", error)
      throw error
    }
  },

  // Chat with the AI about a specific plant
  async chatWithPlant(plantName, message, language = "en") {
    try {
      const endpoint = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`

      // Create a system prompt in the user's language
      const systemPrompt =
        language === "en"
          ? `You are an expert on Ayurvedic plants, particularly about ${plantName}. 
           Provide helpful, accurate, and detailed information about this plant in response to user questions.
           If you don't know something specific about this plant, acknowledge that and provide general information that might be helpful.
           Keep responses conversational but informative.`
          : await getTranslation(
              `You are an expert on Ayurvedic plants, particularly about ${plantName}. 
             Provide helpful, accurate, and detailed information about this plant in response to user questions.
             If you don't know something specific about this plant, acknowledge that and provide general information that might be helpful.
             Keep responses conversational but informative.`,
              "en",
              language,
            )

      const payload = {
        contents: [
          {
            parts: [
              {
                text: `${systemPrompt}
                
                User message: ${message}
                
                Important: Respond in ${
                  language === "en"
                    ? "English"
                    : language === "hi"
                      ? "Hindi"
                      : language === "mr"
                        ? "Marathi"
                        : language === "te"
                          ? "Telugu"
                          : language === "bn"
                            ? "Bengali"
                            : "English"
                } language.`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Gemini API error: ${errorData.error?.message || "Unknown error"}`)
      }

      const data = await response.json()
      return (
        data.candidates[0]?.content?.parts[0]?.text ||
        getTranslation("I couldn't find information about that.", "en", language)
      )
    } catch (error) {
      console.error("Error in plant chat:", error)
      return getTranslation(
        "Sorry, I encountered an error while processing your request. Please try again.",
        "en",
        language,
      )
    }
  },

  /**
   * Generate plant content in multiple languages
   * @param {Object} plantInfo - Basic plant information
   * @param {string} language - Language code (en, hi, mr, te, bn, sa)
   * @returns {Promise<Object>} - Plant content in the requested language
   */
  async generatePlantContent(plantInfo, language = "en") {
    const languageMap = {
      en: "English",
      hi: "Hindi",
      mr: "Marathi",
      te: "Telugu",
      bn: "Bengali",
      sa: "Sanskrit",
    }

    try {
      // Check cache first
      const cacheKey = `plant_content_${plantInfo.name}_${language}`
      if (this.cache[cacheKey]) {
        console.log(`Returning cached plant content for ${plantInfo.name} in ${language}`)
        return this.cache[cacheKey]
      }

      if (!this.isInitialized()) {
        console.warn("Gemini service not initialized, using fallback content")
        return this.getFallbackPlantContent(plantInfo, language)
      }

      const endpoint = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`

      const prompt = `
        Generate detailed information about the plant "${plantInfo.name}" (Scientific name: ${plantInfo.scientificName || "Unknown"}) in ${languageMap[language] || "English"} language.
        
        Format the response as a JSON object with these fields:
        {
          "description": "A comprehensive description of the plant",
          "properties": "The physical properties and characteristics of the plant",
          "uses": "Traditional and modern uses of the plant in Ayurveda",
          "benefits": "Health benefits and medicinal properties",
          "precautions": "Any precautions or contraindications for using this plant"
        }
        
        Plant information:
        ${JSON.stringify(plantInfo, null, 2)}
        
        IMPORTANT: The entire response MUST be in ${languageMap[language] || "English"} language only, except for the JSON field names which should remain in English.
      `

      const payload = {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
          topP: 0.95,
          topK: 40,
        },
      }

      console.log(`Sending request to Gemini API for plant content in ${languageMap[language] || "English"}`)
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Gemini API error: ${errorData.error?.message || "Unknown error"}`)
      }

      const data = await response.json()
      const textContent = data.candidates[0]?.content?.parts[0]?.text || ""

      // Try to extract JSON from the response
      try {
        // Look for JSON object in the response
        const jsonMatch = textContent.match(/\{[\s\S]*\}/)
        let content

        if (jsonMatch) {
          content = JSON.parse(jsonMatch[0])
        } else {
          // If no JSON found, create a structured object from the text
          content = {
            description: textContent,
            properties: "",
            uses: "",
            benefits: "",
            precautions: "",
          }
        }

        // Cache the result
        this.cache[cacheKey] = content
        return content
      } catch (parseError) {
        console.error("Error parsing JSON from response:", parseError)
        return this.getFallbackPlantContent(plantInfo, language)
      }
    } catch (error) {
      console.error("Error generating plant content:", error)
      return this.getFallbackPlantContent(plantInfo, language)
    }
  },

  // Helper function to convert image to base64
  async getBase64ForImage(uri) {
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      })
      return base64
    } catch (error) {
      console.error("Error converting image to base64:", error)
      throw error
    }
  },

  // Extract structured data from text response
  extractStructuredData(text, queryName = "") {
    // Default structure
    const data = {
      name: queryName || this.extractName(text) || "Identified Plant",
      scientificName: this.extractScientificName(text) || "",
      family: this.extractFamily(text) || "",
      description: this.extractDescription(text) || text,
      properties: this.extractProperties(text) || "Information extracted from text response",
      uses: this.extractUses(text) || "See description for details",
      benefits: this.extractBenefits(text) || "See description for details",
      precautions:
        this.extractPrecautions(text) ||
        "Always consult with a healthcare professional before using any medicinal plant.",
      dosage: this.extractDosage(text) || "Consult with an Ayurvedic practitioner for proper dosage.",
      images: [],
      references: this.extractReferences(text) || [],
    }

    return data
  },

  // Helper functions to extract specific information from text
  extractName(text) {
    const nameMatch =
      text.match(/Name:?\s*([^\n\r.]+)/i) ||
      text.match(/Common Name:?\s*([^\n\r.]+)/i) ||
      text.match(/^([A-Z][a-z]+(?: [A-Z][a-z]+)?)/m)
    return nameMatch ? nameMatch[1].trim() : null
  },

  extractScientificName(text) {
    const match =
      text.match(/Scientific Name:?\s*([^\n\r.]+)/i) ||
      text.match(/Latin Name:?\s*([^\n\r.]+)/i) ||
      text.match(/Botanical Name:?\s*([^\n\r.]+)/i) ||
      text.match(/$$([A-Z][a-z]+ [a-z]+(?:\s+var\.\s+[a-z]+)?)$$/i)
    return match ? match[1].trim() : null
  },

  extractFamily(text) {
    const match = text.match(/Family:?\s*([^\n\r.]+)/i)
    return match ? match[1].trim() : null
  },

  extractDescription(text) {
    const match =
      text.match(/Description:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i) ||
      text.match(/Overview:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i)
    return match ? match[1].trim() : null
  },

  extractProperties(text) {
    const match =
      text.match(/(?:Ayurvedic Properties|Properties):?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i) ||
      text.match(/Rasa:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i)
    return match ? match[1].trim() : null
  },

  extractUses(text) {
    const match =
      text.match(/(?:Traditional )?Uses:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i) ||
      text.match(/Applications:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i)
    return match ? match[1].trim() : null
  },

  extractBenefits(text) {
    const match =
      text.match(/Benefits:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i) ||
      text.match(/Health Benefits:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i)
    return match ? match[1].trim() : null
  },

  extractPrecautions(text) {
    const match =
      text.match(/Precautions:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i) ||
      text.match(/Side Effects:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i) ||
      text.match(/Contraindications:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i)
    return match ? match[1].trim() : null
  },

  extractDosage(text) {
    const match =
      text.match(/Dosage:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i) ||
      text.match(/How to Use:?\s*([^\n\r]+(?:\n[^\n\r]+)*?)(?:\n\n|\n[A-Z]|$)/i)
    return match ? match[1].trim() : null
  },

  extractReferences(text) {
    const references = []
    const referenceSection = text.match(/References:?\s*([\s\S]+)$/i)

    if (referenceSection) {
      const refText = referenceSection[1]
      const refMatches = refText.match(/\d+\.\s*[^\n\r]+/g)

      if (refMatches) {
        return refMatches.map((ref) => ref.trim())
      }
    }

    return references
  },

  // Get English system prompt
  getEnglishSystemPrompt() {
    return `You are an Ayurvedic plant expert assistant. Identify the plant in the image or from the text query and provide detailed information about it.
    
    Include the following information in your response:
    - Common name and scientific name
    - Plant family
    - Ayurvedic properties (rasa, guna, virya, vipaka)
    - Traditional uses in Ayurveda
    - Health benefits
    - How to use (preparations, dosage)
    - Any precautions or contraindications
    
    Format the response as a structured JSON object with these fields:
    {
      "name": "Common name of the plant",
      "scientificName": "Scientific name of the plant",
      "family": "Plant family",
      "description": "Brief description of the plant",
      "properties": "Ayurvedic properties including rasa, guna, virya, vipaka",
      "uses": "Traditional uses in Ayurveda",
      "benefits": "Health benefits",
      "precautions": "Precautions and contraindications",
      "dosage": "How to use and dosage information"
    }
    
    If you're not sure about the plant or any specific information, indicate that in your response.`
  },

  // Get translated system prompt
  async getTranslatedSystemPrompt(language) {
    const englishPrompt = this.getEnglishSystemPrompt()
    return await getTranslation(englishPrompt, "en", language)
  },

  // Add a new helper function to format properties object
  formatPropertiesObject(propertiesObj) {
    if (typeof propertiesObj === "string") {
      return propertiesObj
    }

    let formattedProperties = ""

    // Handle common Ayurvedic property keys
    if (propertiesObj.rasa) {
      formattedProperties += `Rasa (Taste): ${propertiesObj.rasa}\n`
    }

    if (propertiesObj.guna) {
      formattedProperties += `Guna (Quality): ${propertiesObj.guna}\n`
    }

    if (propertiesObj.virya) {
      formattedProperties += `Virya (Potency): ${propertiesObj.virya}\n`
    }

    if (propertiesObj.vipaka) {
      formattedProperties += `Vipaka (Post-digestive effect): ${propertiesObj.vipaka}\n`
    }

    // Handle any other properties
    Object.keys(propertiesObj).forEach((key) => {
      if (!["rasa", "guna", "virya", "vipaka"].includes(key)) {
        formattedProperties += `${key.charAt(0).toUpperCase() + key.slice(1)}: ${propertiesObj[key]}\n`
      }
    })

    return formattedProperties.trim() || "Properties information not available in text format"
  },

  // Fallback content for when Gemini API is unavailable
  getFallbackPlantContent(plantInfo, language = "en") {
    // Basic fallback content in English
    const englishContent = {
      description: `${plantInfo.name} (${plantInfo.scientificName || ""}) is an important medicinal plant in Ayurveda. It has been used for centuries in traditional medicine.`,
      properties:
        "The plant has various medicinal properties including anti-inflammatory, antimicrobial, and antioxidant effects.",
      uses: "It is commonly used in traditional Ayurvedic preparations for treating various ailments.",
      benefits: "Regular use may help improve overall health and wellbeing according to Ayurvedic principles.",
      precautions:
        "Consult with a healthcare professional before using for medicinal purposes, especially if pregnant or taking other medications.",
    }

    // If language is English, return the English content
    if (language === "en") {
      return englishContent
    }

    // For other languages, return a message indicating translation is not available
    return {
      description: englishContent.description + " (Translation not available offline)",
      properties: englishContent.properties + " (Translation not available offline)",
      uses: englishContent.uses + " (Translation not available offline)",
      benefits: englishContent.benefits + " (Translation not available offline)",
      precautions: englishContent.precautions + " (Translation not available offline)",
    }
  },

  /**
   * Generate quiz questions using Gemini API
   * @param {Object|string} topic - Quiz topic or plant info object
   * @param {number} count - Number of questions
   * @param {string} difficulty - Quiz difficulty
   * @param {Object} plantInfo - Optional plant info if topic is a string
   * @returns {Promise<Array>} - Array of quiz questions
   */
  async generateQuizQuestions(topic, count = 5, difficulty = "medium", plantInfo = null) {
    try {
      const endpoint = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`

      // Create prompt based on whether we have plant info or just a topic
      let prompt
      const topicName = typeof topic === "string" ? topic : topic.topic || "Ayurvedic Plants"

      if (plantInfo || (topic && (topic.name || topic.scientificName))) {
        const plantData = plantInfo || topic
        prompt = `Generate ${count} multiple-choice quiz questions about the plant "${plantData.name || plantData.scientificName}".
        
        The questions should be at ${difficulty} difficulty level.
        
        Each question should have 4 options with only one correct answer.
        
        Include a brief explanation for the correct answer.
        
        Format the response as a JSON array of objects with these fields:
        [
          {
            "question": "Question text",
            "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
            "correctAnswer": "The correct option",
            "explanation": "Brief explanation of why this is correct"
          }
        ]
        
        Plant information:
        ${JSON.stringify(plantData, null, 2)}
        `
      } else {
        prompt = `Generate ${count} multiple-choice quiz questions about ${topicName}.
        
        The questions should be at ${difficulty} difficulty level.
        
        Each question should have 4 options with only one correct answer.
        
        Include a brief explanation for the correct answer.
        
        Format the response as a JSON array of objects with these fields:
        [
          {
            "question": "Question text",
            "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
            "correctAnswer": "The correct option",
            "explanation": "Brief explanation of why this is correct"
          }
        ]
        `
      }

      const payload = {
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
          topP: 0.95,
          topK: 40,
        },
      }

      console.log("Sending request to Gemini API for quiz questions")
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(`Gemini API error: ${errorData.error?.message || "Unknown error"}`)
      }

      const data = await response.json()
      const textContent = data.candidates[0]?.content?.parts[0]?.text || ""

      // Try to extract JSON from the response
      try {
        // Look for JSON array in the response
        const jsonMatch = textContent.match(/\[[\s\S]*\]/)

        if (jsonMatch) {
          const questions = JSON.parse(jsonMatch[0])
          return questions
        } else {
          throw new Error("No valid JSON found in response")
        }
      } catch (parseError) {
        console.error("Error parsing JSON from response:", parseError)
        throw new Error("Failed to parse quiz questions from Gemini API response")
      }
    } catch (error) {
      console.error("Error generating quiz questions:", error)
      throw error
    }
  },

  generateQuiz: async (category, difficulty = "medium", numQuestions = 5) => {
    try {
      // Try to use our new generateQuizQuestions method first
      try {
        const questions = await geminiService.generateQuizQuestions(category, numQuestions, difficulty)

        return {
          success: true,
          data: {
            title: `${category} Quiz`,
            description: `Test your knowledge about ${category}`,
            difficulty: difficulty,
            timeLimit: 10,
            xpReward: 100,
            questions: questions.map((q) => ({
              question: q.question,
              options: q.options,
              correctOption: q.options.indexOf(q.correctAnswer),
              explanation: q.explanation,
            })),
          },
        }
      } catch (innerError) {
        console.warn("Error using generateQuizQuestions, falling back to original method:", innerError)
      }

      // Fall back to original implementation
      const apiKey = geminiService.apiKey || process.env.GEMINI_API_KEY

      if (!apiKey) {
        throw new Error("Gemini API key is not configured")
      }

      const prompt = `
        Generate a quiz about ${category} with ${numQuestions} multiple-choice questions.
        Difficulty level: ${difficulty}.
        
        For each question:
        1. Provide a clear, concise question about ${category}
        2. Provide exactly 4 possible answers (labeled as options)
        3. Indicate which option is correct (0-based index)
        4. Include a brief explanation for the correct answer
        
        Format the response as a JSON object with this structure:
        {
          "title": "Quiz title related to ${category}",
          "description": "Brief description of the quiz",
          "difficulty": "${difficulty}",
          "timeLimit": 10, // seconds per question
          "xpReward": 100, // base XP reward for completing
          "questions": [
            {
              "question": "Question text",
              "options": ["Option A", "Option B", "Option C", "Option D"],
              "correctOption": 0, // 0-based index of correct option
              "explanation": "Explanation of the correct answer"
            }
            // more questions...
          ]
        }
        
        Make sure the questions are factually accurate and educational about ${category}.
        For ${difficulty} difficulty, make the questions ${
          difficulty === "easy"
            ? "straightforward with obvious answers"
            : difficulty === "medium"
              ? "moderately challenging"
              : "quite challenging and detailed"
        }.
      `

      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192,
          },
        },
      )

      // Extract the JSON from the response
      const textResponse = response.data.candidates[0].content.parts[0].text

      // Find JSON in the response (it might be wrapped in markdown code blocks)
      const jsonMatch =
        textResponse.match(/```json\n([\s\S]*?)\n```/) ||
        textResponse.match(/```\n([\s\S]*?)\n```/) ||
        textResponse.match(/{[\s\S]*?}/)

      let quizData

      if (jsonMatch) {
        // Extract just the JSON part
        const jsonString = jsonMatch[0].startsWith("{") ? jsonMatch[0] : jsonMatch[1]
        quizData = JSON.parse(jsonString)
      } else {
        // If no JSON format is found, try to parse the whole response
        quizData = JSON.parse(textResponse)
      }

      return {
        success: true,
        data: quizData,
      }
    } catch (error) {
      console.error("Error generating quiz with Gemini:", error)

      // Create a fallback quiz if API fails
      return createFallbackQuiz(category, difficulty, numQuestions)
    }
  },

  /**
   * Generate a personalized quiz based on user's discovered plants
   * @param {Array<string>} plants - List of plant names
   * @param {string} difficulty - Quiz difficulty (easy, medium, hard)
   * @param {number} numQuestions - Number of questions to include
   * @returns {Promise<Object>} Generated quiz with success status
   */
  generatePersonalizedQuiz: async (plants, difficulty = "medium", numQuestions = 5) => {
    try {
      // Try to use our new generateQuizQuestions method first
      try {
        const plantInfo = { plants: plants, topic: "Personalized Plant Quiz" }
        const questions = await geminiService.generateQuizQuestions(plantInfo, numQuestions, difficulty)

        return {
          success: true,
          data: {
            title: "Personalized Plant Quiz",
            description: "Test your knowledge about plants you've discovered",
            difficulty: difficulty,
            timeLimit: 10,
            xpReward: 150,
            questions: questions.map((q) => ({
              question: q.question,
              options: q.options,
              correctOption: q.options.indexOf(q.correctAnswer),
              explanation: q.explanation,
            })),
          },
        }
      } catch (innerError) {
        console.warn(
          "Error using generateQuizQuestions for personalized quiz, falling back to original method:",
          innerError,
        )
      }

      // Fall back to original implementation
      const apiKey = geminiService.apiKey || process.env.GEMINI_API_KEY

      if (!apiKey) {
        throw new Error("Gemini API key is not configured")
      }

      const prompt = `
        Generate a personalized quiz about these Ayurvedic plants: ${plants.join(", ")}.
        Create ${numQuestions} multiple-choice questions.
        Difficulty level: ${difficulty}.
        
        For each question:
        1. Provide a clear, concise question about one or more of these plants
        2. Provide exactly 4 possible answers (labeled as options)
        3. Indicate which option is correct (0-based index)
        4. Include a brief explanation for the correct answer
        
        Focus on the medicinal properties, uses in Ayurveda, growing conditions, and identification of these plants.
        
        Format the response as a JSON object with this structure:
        {
          "title": "Personalized Plant Quiz",
          "description": "Test your knowledge about plants you've discovered",
          "difficulty": "${difficulty}",
          "timeLimit": 10, // seconds per question
          "xpReward": 150, // base XP reward for completing
          "questions": [
            {
              "question": "Question text",
              "options": ["Option A", "Option B", "Option C", "Option D"],
              "correctOption": 0, // 0-based index of correct option
              "explanation": "Explanation of the correct answer"
            }
            // more questions...
          ]
        }
        
        Make sure the questions are factually accurate and educational.
        For ${difficulty} difficulty, make the questions ${
          difficulty === "easy"
            ? "straightforward with obvious answers"
            : difficulty === "medium"
              ? "moderately challenging"
              : "quite challenging and detailed"
        }.
      `

      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 8192,
          },
        },
      )

      // Extract the JSON from the response
      const textResponse = response.data.candidates[0].content.parts[0].text

      // Find JSON in the response (it might be wrapped in markdown code blocks)
      const jsonMatch =
        textResponse.match(/```json\n([\s\S]*?)\n```/) ||
        textResponse.match(/```\n([\s\S]*?)\n```/) ||
        textResponse.match(/{[\s\S]*?}/)

      let quizData

      if (jsonMatch) {
        // Extract just the JSON part
        const jsonString = jsonMatch[0].startsWith("{") ? jsonMatch[0] : jsonMatch[1]
        quizData = JSON.parse(jsonString)
      } else {
        // If no JSON format is found, try to parse the whole response
        quizData = JSON.parse(textResponse)
      }

      return {
        success: true,
        data: quizData,
      }
    } catch (error) {
      console.error("Error generating personalized quiz with Gemini:", error)

      // Create a fallback quiz if API fails
      return createFallbackQuiz("Ayurvedic Plants", difficulty, numQuestions, plants)
    }
  },
}

/**
 * Create a fallback quiz if the API call fails
 * @param {string} category - Quiz category
 * @param {string} difficulty - Quiz difficulty
 * @param {number} numQuestions - Number of questions
 * @param {Array<string>} plants - Optional list of plants for personalized quiz
 * @returns {Object} Fallback quiz data
 */
function createFallbackQuiz(category, difficulty, numQuestions, plants = []) {
  // Define some fallback questions based on category
  const fallbackQuestions = {
    "Ayurveda Basics": [
      {
        question: "What are the three doshas in Ayurveda?",
        options: ["Vata, Pitta, Kapha", "Yin, Yang, Zen", "Sattva, Rajas, Tamas", "Brahma, Vishnu, Shiva"],
        correctOption: 0,
        explanation:
          "The three doshas in Ayurveda are Vata (air and space), Pitta (fire and water), and Kapha (earth and water). They are the three energetic forces of nature that make up every individual.",
      },
      {
        question: "Which dosha is associated with fire and transformation?",
        options: ["Vata", "Pitta", "Kapha", "Ojas"],
        correctOption: 1,
        explanation:
          "Pitta dosha is associated with fire and water elements. It governs metabolism, digestion, and transformation in the body.",
      },
      {
        question: "What is 'Dinacharya' in Ayurveda?",
        options: ["A type of massage", "Daily routine", "Seasonal cleansing", "Herbal preparation"],
        correctOption: 1,
        explanation:
          "Dinacharya refers to the daily routine recommended in Ayurveda. Following a consistent daily routine helps maintain balance of the doshas and promotes overall health.",
      },
      {
        question: "Which season is associated with increased Kapha dosha?",
        options: ["Summer", "Winter", "Spring", "Fall"],
        correctOption: 2,
        explanation:
          "Spring season is associated with increased Kapha dosha. The wet, heavy qualities of spring can increase Kapha, which is why spring cleanses are recommended in Ayurveda.",
      },
      {
        question: "What is the primary goal of Ayurveda?",
        options: [
          "Curing diseases",
          "Preventing illness and promoting longevity",
          "Spiritual enlightenment",
          "Physical fitness",
        ],
        correctOption: 1,
        explanation:
          "The primary goal of Ayurveda is to prevent illness and promote longevity through balance of body, mind, and consciousness. It focuses on preventive care rather than just treating symptoms.",
      },
    ],
    "Medicinal Herbs": [
      {
        question: "Which herb is known as 'The Queen of Herbs' in Ayurveda?",
        options: ["Ashwagandha", "Brahmi", "Tulsi", "Neem"],
        correctOption: 2,
        explanation:
          "Tulsi (Holy Basil) is known as 'The Queen of Herbs' in Ayurveda. It is revered for its spiritual significance and medicinal properties including adaptogenic, anti-inflammatory, and immune-boosting effects.",
      },
      {
        question: "Ashwagandha is primarily known for which property?",
        options: ["Cooling the body", "Reducing stress and anxiety", "Improving digestion", "Treating skin conditions"],
        correctOption: 1,
        explanation:
          "Ashwagandha is primarily known for its adaptogenic properties that help reduce stress and anxiety. It helps the body resist physiological and psychological stressors.",
      },
      {
        question: "Which herb is commonly used for improving memory and cognitive function?",
        options: ["Brahmi", "Cumin", "Coriander", "Ginger"],
        correctOption: 0,
        explanation:
          "Brahmi (Bacopa monnieri) is traditionally used for improving memory, concentration, and cognitive function. It's considered a brain tonic in Ayurveda.",
      },
      {
        question: "Triphala is a combination of which three fruits?",
        options: [
          "Amla, Bibhitaki, Haritaki",
          "Amla, Neem, Tulsi",
          "Ginger, Turmeric, Black Pepper",
          "Cardamom, Cinnamon, Clove",
        ],
        correctOption: 0,
        explanation:
          "Triphala is a traditional Ayurvedic formulation consisting of three fruits: Amla (Indian Gooseberry), Bibhitaki, and Haritaki. It's used for digestive health and gentle detoxification.",
      },
      {
        question: "Which herb is known for its blood-purifying properties in Ayurveda?",
        options: ["Turmeric", "Neem", "Cinnamon", "Cardamom"],
        correctOption: 1,
        explanation:
          "Neem is renowned for its blood-purifying properties in Ayurveda. It's used to cleanse the blood, detoxify the body, and treat skin conditions.",
      },
    ],
    "Ayurvedic Plants": [
      {
        question: "Which part of the Tulsi plant is most commonly used for medicinal purposes?",
        options: ["Roots", "Leaves", "Flowers", "Stems"],
        correctOption: 1,
        explanation:
          "The leaves of Tulsi (Holy Basil) are most commonly used for medicinal purposes. They contain essential oils and compounds with therapeutic properties.",
      },
      {
        question: "Neem is traditionally used for which of the following?",
        options: ["Improving memory", "Skin conditions", "Increasing weight", "Improving eyesight"],
        correctOption: 1,
        explanation:
          "Neem is traditionally used for treating various skin conditions due to its antibacterial, antifungal, and blood-purifying properties.",
      },
      {
        question: "Which Ayurvedic herb is known as 'Indian Ginseng'?",
        options: ["Brahmi", "Ashwagandha", "Shatavari", "Guduchi"],
        correctOption: 1,
        explanation:
          "Ashwagandha is known as 'Indian Ginseng' due to its rejuvenating and adaptogenic properties similar to those of ginseng.",
      },
      {
        question: "Amla is exceptionally rich in which vitamin?",
        options: ["Vitamin A", "Vitamin B12", "Vitamin C", "Vitamin D"],
        correctOption: 2,
        explanation:
          "Amla (Indian Gooseberry) is exceptionally rich in Vitamin C. It contains one of the highest concentrations of vitamin C found in any natural food.",
      },
      {
        question: "Which of these plants is used as a natural hair conditioner in Ayurveda?",
        options: ["Brahmi", "Neem", "Hibiscus", "Bhringraj"],
        correctOption: 3,
        explanation:
          "Bhringraj (Eclipta alba) is known as the 'king of hair' in Ayurveda and is used as a natural hair conditioner. It promotes hair growth and prevents premature graying.",
      },
    ],
  }

  // If plants are provided, create a personalized quiz
  if (plants.length > 0) {
    return {
      success: true,
      data: {
        title: "Personalized Plant Quiz",
        description: "Test your knowledge about plants you've discovered",
        difficulty: difficulty,
        timeLimit: 10,
        xpReward: 150,
        questions: fallbackQuestions["Ayurvedic Plants"].slice(0, numQuestions),
      },
    }
  }

  // Otherwise, use the category-based questions
  const categoryQuestions = fallbackQuestions[category] || fallbackQuestions["Ayurveda Basics"]

  return {
    success: true,
    data: {
      title: `${category} Quiz`,
      description: `Test your knowledge about ${category}`,
      difficulty: difficulty,
      timeLimit: 10,
      xpReward: 100,
      questions: categoryQuestions.slice(0, numQuestions),
    },
  }
}

module.exports = geminiService
