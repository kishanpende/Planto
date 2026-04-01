const User = require("../models/User")
const asyncHandler = require("../middleware/asyncHandler")
const Address = require("../models/Address") // Assuming an Address model exists
const ErrorResponse = require("../utils/errorResponse")

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
  res.status(200).json(res.advancedResults)
})

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id)

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404))
  }

  res.status(200).json({
    success: true,
    data: user,
  })
})

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    email: req.body.email,
    avatar: req.body.avatar,
    role: req.body.role,
  }

  // Remove undefined fields
  Object.keys(fieldsToUpdate).forEach((key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key])

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  })

  res.status(200).json({
    success: true,
    data: user,
  })
})

// @desc    Update user XP
// @route   PUT /api/users/xp
// @access  Private
exports.updateXP = asyncHandler(async (req, res, next) => {
  const { xp } = req.body

  if (!xp) {
    return next(new ErrorResponse("Please provide XP amount", 400))
  }

  const user = await User.findById(req.user.id)

  if (!user) {
    return next(new ErrorResponse("User not found", 404))
  }

  // Add XP to user
  user.xp += Number.parseInt(xp)

  // Calculate new level
  user.calculateLevel()

  await user.save()

  res.status(200).json({
    success: true,
    data: {
      xp: user.xp,
      level: user.level,
    },
  })
})

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
exports.getUserStats = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate("achievements").populate({
    path: "quizzesTaken.quiz",
    select: "title",
  })

  if (!user) {
    return next(new ErrorResponse("User not found", 404))
  }

  const stats = {
    xp: user.xp,
    level: user.level,
    plantsScanned: user.plantsScanned,
    achievements: user.achievements.length,
    quizzesTaken: user.quizzesTaken.length,
    cards: user.cards.length,
  }

  res.status(200).json({
    success: true,
    data: stats,
  })
})

// @desc    Manage user addresses
// @route   GET/POST /api/users/addresses
// @access  Private
exports.manageUserAddresses = asyncHandler(async (req, res, next) => {
  if (req.method === 'GET') {
    const addresses = await Address.find({ user: req.user.id })
    res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses
    })
  } else if (req.method === 'POST') {
    const { street, city, state, zipCode, country, isDefault } = req.body
    
    // Validate required fields
    if (!street || !city || !state || !zipCode) {
      return next(new ErrorResponse('Please provide all required address fields', 400))
    }

    // Create address
    const address = await Address.create({
      user: req.user.id,
      street,
      city,
      state,
      zipCode,
      country: country || 'India',
      isDefault: isDefault || false
    })

    res.status(201).json({
      success: true,
      data: address
    })
  }
})
