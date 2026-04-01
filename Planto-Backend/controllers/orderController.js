const Order = require("../models/Order")
const Product = require("../models/Product")
const User = require("../models/User")
const Achievement = require("../models/Achievement")
const asyncHandler = require("../middleware/asyncHandler")
const ErrorResponse = require("../utils/errorResponse")
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const { generateReceipt } = require("../utils/pdfService")

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = asyncHandler(async (req, res, next) => {
  const { orderItems, shippingAddress, paymentMethod, itemsPrice, taxPrice, shippingPrice, totalPrice } = req.body

  if (!orderItems || orderItems.length === 0) {
    return next(new ErrorResponse("No order items", 400))
  }

  // Verify all products exist and have sufficient stock
  for (const item of orderItems) {
    const product = await Product.findById(item.product)

    if (!product) {
      return next(new ErrorResponse(`Product not found: ${item.product}`, 404))
    }

    if (product.stock < item.quantity) {
      return next(new ErrorResponse(`Insufficient stock for ${product.name}`, 400))
    }
  }

  // Calculate estimated delivery time (3-7 days from now)
  const deliveryDays = Math.floor(Math.random() * 5) + 3 // Random between 3-7
  const estimatedDeliveryTime = new Date()
  estimatedDeliveryTime.setDate(estimatedDeliveryTime.getDate() + deliveryDays)

  // Create order
  const order = await Order.create({
    user: req.user.id,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    estimatedDeliveryTime,
  })

  // Update product stock
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity },
    })
  }

  res.status(201).json({
    success: true,
    data: order,
  })
})

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate("user", "name email").populate("orderItems.product")

  if (!order) {
    return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404))
  }

  // Check if order belongs to user or user is admin
  if (order.user._id.toString() !== req.user.id && req.user.role !== "admin") {
    return next(new ErrorResponse("Not authorized to access this order", 401))
  }

  res.status(200).json({
    success: true,
    data: order,
  })
})

// @desc    Update order to paid
// @route   PUT /api/orders/:id/pay
// @access  Private
exports.updateOrderToPaid = asyncHandler(async (req, res, next) => {
  const { paymentResult } = req.body

  const order = await Order.findById(req.params.id)

  if (!order) {
    return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404))
  }

  // Check if order belongs to user
  if (order.user.toString() !== req.user.id) {
    return next(new ErrorResponse("Not authorized to update this order", 401))
  }

  // Update order
  order.isPaid = true
  order.paidAt = Date.now()
  order.paymentResult = paymentResult

  // Generate receipt PDF
  const receiptUrl = await generateReceipt(order)
  order.receiptUrl = receiptUrl

  const updatedOrder = await order.save()

  // Update user XP and check for achievements
  const user = await User.findById(req.user.id)
  user.xp += 50 // Award XP for purchase

  // Check for marketplace purchase achievements
  const purchaseAchievements = await Achievement.find({
    type: "MARKETPLACE_PURCHASES",
  })

  purchaseAchievements.forEach((achievement) => {
    if (!user.achievements.includes(achievement._id)) {
      user.achievements.push(achievement._id)
      user.xp += achievement.xpReward
    }
  })

  await user.save()

  res.status(200).json({
    success: true,
    data: updatedOrder,
  })
})

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.find({ user: req.user.id }).sort("-createdAt")

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  })
})

// @desc    Create payment intent with Stripe
// @route   POST /api/orders/create-payment-intent
// @access  Private
exports.createPaymentIntent = asyncHandler(async (req, res, next) => {
  const { amount } = req.body

  // Create a PaymentIntent with the order amount and currency
  const paymentIntent = await stripe.paymentIntents.create({
    amount: Math.round(amount * 100), // Stripe expects amount in cents
    currency: "usd",
    metadata: {
      userId: req.user.id,
    },
  })

  res.status(200).json({
    success: true,
    clientSecret: paymentIntent.client_secret,
  })
})
