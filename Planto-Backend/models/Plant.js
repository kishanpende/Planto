const mongoose = require("mongoose")

const PlantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please provide a plant name"],
    trim: true,
    maxlength: [100, "Name cannot be more than 100 characters"],
  },
  scientificName: {
    type: String,
    required: [true, "Please provide a scientific name"],
    trim: true,
  },
  description: {
    type: String,
    required: [true, "Please provide a description"],
  },
  benefits: [
    {
      type: String,
    },
  ],
  uses: [
    {
      type: String,
    },
  ],
  preparation: {
    type: String,
  },
  sideEffects: {
    type: String,
  },
  history: {
    type: String,
  },
  images: [
    {
      type: String,
    },
  ],
  mainImage: {
    type: String,
    required: [true, "Please provide a main image"],
  },
  modelUrl: {
    type: String,
    default: null,
  },
  rarity: {
    type: String,
    enum: ["COMMON", "RARE", "LEGENDARY"],
    default: "COMMON",
  },
  xpReward: {
    type: Number,
    default: 10,
  },
  hasCard: {
    type: Boolean,
    default: true,
  },
  cardImage: {
    type: String,
  },
  tags: [
    {
      type: String,
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

// Create text index for search functionality
PlantSchema.index({
  name: "text",
  scientificName: "text",
  description: "text",
  tags: "text",
})

module.exports = mongoose.model("Plant", PlantSchema)
