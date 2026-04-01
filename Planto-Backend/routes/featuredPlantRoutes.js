const express = require('express');
const FeaturedPlant = require('../models/FeaturedPlant');
const { uploadPlantImage, uploadPlantModel, uploadPlantFiles } = require('../middleware/uploadMiddleware');
const geminiService = require('../services/geminiServices');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get all featured plants
router.get('/', async (req, res) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const featuredPlants = await FeaturedPlant.find({ isFeatured: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await FeaturedPlant.countDocuments({ isFeatured: true });
    
    res.status(200).json({
      success: true,
      data: featuredPlants,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching featured plants:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured plants',
      error: error.message
    });
  }
});

// Get seasonal featured plants
router.get('/seasonal', async (req, res) => {
  try {
    const { season, limit = 10, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const query = { isSeasonal: true };
    if (season) {
      query.season = season;
    }
    
    const seasonalPlants = await FeaturedPlant.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await FeaturedPlant.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: seasonalPlants,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching seasonal plants:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch seasonal plants',
      error: error.message
    });
  }
});

// Get a single featured plant by ID
router.get('/:id', async (req, res) => {
  try {
    const plant = await FeaturedPlant.findById(req.params.id);
    
    if (!plant) {
      return res.status(404).json({
        success: false,
        message: 'Featured plant not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: plant
    });
  } catch (error) {
    console.error('Error fetching featured plant:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured plant',
      error: error.message
    });
  }
});

// Create a new featured plant (admin only)
router.post('/', protect, uploadPlantFiles, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can add featured plants'
      });
    }
    
    if (!req.files || !req.files.image || !req.files.model) {
      return res.status(400).json({
        success: false,
        message: 'Both image and 3D model files are required'
      });
    }
    
    const { name, scientificName, family, category, isSeasonal, season } = req.body;
    
    // Generate base URL for files
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const imageUrl = `${baseUrl}/uploads/plants/images/${req.files.image.filename}`;
    const modelUrl = `${baseUrl}/uploads/plants/models/${req.files.model.filename}`;
    
    // Generate multilingual content using Gemini API
    const languages = ['en', 'hi', 'mr', 'te', 'bn', 'sa'];
    const plantInfo = {
      name,
      scientificName,
      family,
      category
    };
    
    // Generate descriptions in all languages
    const descriptions = {};
    const properties = {};
    const uses = {};
    const benefits = {};
    const precautions = {};
    
    // Use Gemini API to generate content for each language
    for (const lang of languages) {
      try {
        const content = await geminiService.generatePlantContent(plantInfo, lang);
        descriptions[lang] = content.description || '';
        properties[lang] = content.properties || '';
        uses[lang] = content.uses || '';
        benefits[lang] = content.benefits || '';
        precautions[lang] = content.precautions || '';
      } catch (error) {
        console.error(`Error generating content for ${lang}:`, error);
        // Set default empty string if generation fails
        descriptions[lang] = '';
        properties[lang] = '';
        uses[lang] = '';
        benefits[lang] = '';
        precautions[lang] = '';
      }
    }
    
    // Create new featured plant
    const newPlant = new FeaturedPlant({
      name,
      scientificName,
      family,
      category,
      isSeasonal: isSeasonal === 'true',
      season: season || 'all',
      imageUrl,
      modelUrl,
      description: descriptions,
      properties,
      uses,
      benefits,
      precautions
    });
    
    await newPlant.save();
    
    res.status(201).json({
      success: true,
      message: 'Featured plant added successfully',
      data: newPlant
    });
  } catch (error) {
    console.error('Error creating featured plant:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create featured plant',
      error: error.message
    });
  }
});

// Update a featured plant (admin only)
router.put('/:id', protect, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can update featured plants'
      });
    }
    
    const plant = await FeaturedPlant.findById(req.params.id);
    
    if (!plant) {
      return res.status(404).json({
        success: false,
        message: 'Featured plant not found'
      });
    }
    
    // Update plant fields
    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (key !== 'imageUrl' && key !== 'modelUrl') {
        plant[key] = updates[key];
      }
    });
    
    await plant.save();
    
    res.status(200).json({
      success: true,
      message: 'Featured plant updated successfully',
      data: plant
    });
  } catch (error) {
    console.error('Error updating featured plant:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update featured plant',
      error: error.message
    });
  }
});

// Delete a featured plant (admin only)
router.delete('/:id', protect, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only admins can delete featured plants'
      });
    }
    
    const plant = await FeaturedPlant.findById(req.params.id);
    
    if (!plant) {
      return res.status(404).json({
        success: false,
        message: 'Featured plant not found'
      });
    }
    
    await plant.remove();
    
    res.status(200).json({
      success: true,
      message: 'Featured plant deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting featured plant:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete featured plant',
      error: error.message
    });
  }
});

module.exports = router;
