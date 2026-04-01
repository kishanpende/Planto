const mongoose = require("mongoose")

const CardSchema = new mongoose.Schema({
  plant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Plant",
    required: true,
  },
  name: {
    type: String,
    required: [true, "Please provide a card name"],
    trim: true,
  },
  image: {
    type: String,
    required: [true, "Please provide a card image"],
  },
  rarity: {
    type: String,
    enum: ["COMMON", "RARE", "LEGENDARY"],
    default: "COMMON",
  },
  description: {
    type: String,
  },
  unlockRequirement: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

module.exports = mongoose.model("Card", CardSchema)
