const Product = require("../models/Product")
const asyncHandler = require("../middleware/asyncHandler")
const ErrorResponse = require("../utils/errorResponse")

// @desc    Get all products
// @route   GET /api/marketplace
// @access  Public
exports.getProducts = asyncHandler(async (req, res, next) => {
  if (!res.advancedResults) {
    return next(new ErrorResponse('Failed to process product request', 500))
  }
  res.status(200).json(res.advancedResults)
})

// @desc    Get single product
// @route   GET /api/marketplace/:id
// @access  Public
exports.getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id)

  if (!product) {
    return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404))
  }

  res.status(200).json({
    success: true,
    data: product,
  })
})

// @desc    Get products by category
// @route   GET /api/marketplace/category/:category
// @access  Public
exports.getProductsByCategory = asyncHandler(async (req, res, next) => {
  const { category } = req.params

  if (!["HERBS", "SEEDS", "OILS", "TEAS", "CONSULTATIONS"].includes(category)) {
    return next(new ErrorResponse(`Invalid category: ${category}`, 400))
  }

  const products = await Product.find({ category })

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  })
})

// @desc    Get featured products
// @route   GET /api/marketplace/featured
// @access  Public
exports.getFeaturedProducts = asyncHandler(async (req, res, next) => {
  const products = await Product.find({ isFeatured: true })

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  })
})

// @desc    Search products
// @route   GET /api/marketplace/search
// @access  Public
exports.searchProducts = asyncHandler(async (req, res, next) => {
  const { query } = req.query

  if (!query) {
    return next(new ErrorResponse("Please provide a search query", 400))
  }

  const products = await Product.find({
    $text: { $search: query },
  })

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  })
})
