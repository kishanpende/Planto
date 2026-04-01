const mongoose = require('mongoose');

const featuredPlantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  scientificName: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: Object,
    default: {
      en: '',
      hi: '',
      mr: '',
      te: '',
      bn: '',
      sa: ''
    }
  },
  properties: {
    type: Object,
    default: {
      en: '',
      hi: '',
      mr: '',
      te: '',
      bn: '',
      sa: ''
    }
  },
  uses: {
    type: Object,
    default: {
      en: '',
      hi: '',
      mr: '',
      te: '',
      bn: '',
      sa: ''
    }
  },
  benefits: {
    type: Object,
    default: {
      en: '',
      hi: '',
      mr: '',
      te: '',
      bn: '',
      sa: ''
    }
  },
  precautions: {
    type: Object,
    default: {
      en: '',
      hi: '',
      mr: '',
      te: '',
      bn: '',
      sa: ''
    }
  },
  family: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    enum: ['herbs', 'roots', 'plants', 'rare'],
    default: 'plants'
  },
  isFeatured: {
    type: Boolean,
    default: true
  },
  isSeasonal: {
    type: Boolean,
    default: false
  },
  season: {
    type: String,
    enum: ['spring', 'summer', 'autumn', 'winter', 'all'],
    default: 'all'
  },
  imageUrl: {
    type: String,
    required: true
  },
  modelUrl: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
featuredPlantSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const FeaturedPlant = mongoose.model('FeaturedPlant', featuredPlantSchema);

module.exports = FeaturedPlant;
