const Plant = require("../models/Plant")
const FeaturedPlant = require("../models/FeaturedPlant") // Add this import
const User = require("../models/User")
const Card = require("../models/Card")
const Achievement = require("../models/Achievement")
const asyncHandler = require("../middleware/asyncHandler")
const ErrorResponse = require("../utils/errorResponse")
const { identifyPlant, generatePlantContent } = require("../utils/aiService")

// @desc    Get all plants
// @route   GET /api/plants
// @access  Public
exports.getPlants = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults)
})

// @desc    Get single plant
// @route   GET /api/plants/:id
// @access  Public
exports.getPlant = asyncHandler(async (req, res, next) => {
  // First try to find in regular plants collection
  let plant = await Plant.findById(req.params.id)

  // If not found, try to find in featured plants collection
  if (!plant) {
    try {
      plant = await FeaturedPlant.findById(req.params.id)
    } catch (err) {
      console.log("Error looking up in FeaturedPlant:", err.message)
    }
  }

  if (!plant) {
    return next(new ErrorResponse(`Plant not found with id of ${req.params.id}`, 404))
  }

  res.status(200).json({
    success: true,
    data: plant,
  })
})

// @desc    Create new plant
// @route   POST /api/plants
// @access  Private
exports.createPlant = asyncHandler(async (req, res, next) => {
  const plant = await Plant.create(req.body)
  res.status(201).json({
    success: true,
    data: plant,
  })
})

// @desc    Scan plant for identification
// @route   POST /api/plants/scan
// @access  Private
exports.scanPlant = asyncHandler(async (req, res, next) => {
  const { imageUrl } = req.body
  if (!imageUrl) {
    return next(new ErrorResponse("Image URL is required", 400))
  }
  const identificationResult = await identifyPlant(imageUrl)
  res.status(200).json({
    success: true,
    data: identificationResult,
  })
})

// @desc    Search plants by name or other fields
// @route   GET /api/plants/search
// @access  Public
exports.searchPlants = asyncHandler(async (req, res, next) => {
  const { query } = req.query
  if (!query) {
    return next(new ErrorResponse("Query parameter is required", 400))
  }
  const plants = await Plant.find({
    $or: [
      { name: { $regex: query, $options: "i" } },
      { scientificName: { $regex: query, $options: "i" } },
      { description: { $regex: query, $options: "i" } },
    ],
  })
  res.status(200).json({
    success: true,
    count: plants.length,
    data: plants,
  })
})
