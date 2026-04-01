const express = require('express');
const router = express.Router();
const geminiController = require('../controllers/geminiController');

router.post('/processTextQuery', geminiController.processTextQuery);

// Additional routes can be added here for other Gemini API functionalities

module.exports = router;
