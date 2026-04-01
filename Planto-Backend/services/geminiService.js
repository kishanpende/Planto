const axios = require('axios');

const geminiService = {
  apiKey: process.env.GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY',
  baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
  model: 'gemini-2.0-flash',

  async processTextQuery(query, language = 'en') {
    const endpoint = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`;

    const systemPrompt =
      language === 'en' ? this.getEnglishSystemPrompt() : await this.getTranslatedSystemPrompt(language);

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
    };

    try {
      const response = await axios.post(endpoint, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.status !== 200) {
        throw new Error(`Gemini API error: ${response.statusText}`);
      }

      const data = response.data;
      const textContent = data.candidates[0]?.content?.parts[0]?.text || '';

      return textContent;
    } catch (error) {
      console.error('Error processing text query:', error);
      throw error;
    }
  },

  // Additional methods like processImage, chatWithPlant, generatePlantContent, generateQuiz can be added similarly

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

If you're not sure about the plant or any specific information, indicate that in your response.`;
  },

  async getTranslatedSystemPrompt(language) {
    // For simplicity, return English prompt; translation can be implemented if needed
    return this.getEnglishSystemPrompt();
  },
};

module.exports = geminiService;
