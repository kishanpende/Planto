const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require("axios");

/**
 * Backend-compatible Gemini service for quiz generation
 * This version doesn't use Expo-specific modules
 */
const geminiService = {
  apiKey: process.env.GEMINI_API_KEY,
  baseUrl: "https://generativelanguage.googleapis.com/v1beta/models",
  model: "gemini-2.0-flash",

  isInitialized() {
    return !!this.apiKey;
  },

  getEndpoint() {
    if (!this.isInitialized()) {
      throw new Error("Gemini API key is not configured. Please set the GEMINI_API_KEY environment variable.");
    }
    return `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`;
  },

  async postToGemini(payload) {
    const endpoint = this.getEndpoint();
    try {
      const response = await axios.post(endpoint, payload, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      return response.data.candidates[0]?.content?.parts[0]?.text || "";
    } catch (error) {
      console.error("Error posting to Gemini API:", error);
      throw error;
    }
  },

  parseJsonFromText(text, isArray = false) {
    try {
      const regex = isArray ? /\[[\s\S]*\]/ : /\{[\s\S]*\}/;
      const jsonMatch = text.match(regex);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No valid JSON found in response");
      }
    } catch (parseError) {
      console.error("Error parsing JSON from response:", parseError);
      throw new Error("Failed to parse JSON from Gemini API response");
    }
  },

  async generateQuizQuestions(topic, count = 5, difficulty = "medium", plantInfo = null) {
    try {
      const topicName = typeof topic === "string" ? topic : topic.topic || "Ayurvedic Plants";
      let prompt;

      if (plantInfo || (topic && (topic.name || topic.scientificName))) {
        const plantData = plantInfo || topic;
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
        `;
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
        `;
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
      };

      console.log("Sending request to Gemini API for quiz questions");
      const textContent = await this.postToGemini(payload);
      const questions = this.parseJsonFromText(textContent, true);
      return questions;
    } catch (error) {
      console.error("Error generating quiz questions:", error);
      return this.getFallbackQuestions(typeof topic === "string" ? topic : "Ayurvedic Plants");
    }
  },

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
      ];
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
      ];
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
    ];
  },

  // Add a new method to generate plant content in multiple languages
  async generatePlantContent(plantInfo, language = 'en') {
    const languageMap = {
      en: 'English',
      hi: 'Hindi',
      mr: 'Marathi',
      te: 'Telugu',
      bn: 'Bengali',
      sa: 'Sanskrit'
    };

    try {
      const prompt = `
        Generate detailed information about the plant "${plantInfo.name}" (Scientific name: ${plantInfo.scientificName}) in ${languageMap[language]} language.
        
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
        
        IMPORTANT: The entire response MUST be in ${languageMap[language]} language only, except for the JSON field names which should remain in English.
      `;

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
      };

      console.log(`Sending request to Gemini API for plant content in ${languageMap[language]}`);
      const textContent = await this.postToGemini(payload);
      const content = this.parseJsonFromText(textContent, false);
      return content;
    } catch (error) {
      console.error("Error generating plant content:", error);
      return {
        description: "",
        properties: "",
        uses: "",
        benefits: "",
        precautions: ""
      };
    }
  }
};

module.exports = geminiService;
