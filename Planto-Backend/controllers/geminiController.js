const geminiService = require('../services/geminiService');

const geminiController = {
  async processTextQuery(req, res) {
    try {
      const { query, language } = req.body;
      if (!query) {
        return res.status(400).json({ error: 'Query parameter is required' });
      }
      const result = await geminiService.processTextQuery(query, language);
      res.json({ data: result });
    } catch (error) {
      console.error('Error in processTextQuery controller:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Additional controller methods can be added here for other Gemini API functionalities
};

module.exports = geminiController;
