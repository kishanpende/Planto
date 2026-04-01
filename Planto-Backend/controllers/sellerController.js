const Product = require("../models/Product")
const Order = require("../models/Order")
const asyncHandler = require("../middleware/asyncHandler")
const ErrorResponse = require("../utils/errorResponse")
const fs = require("fs")
const path = require("path")

// @desc    Get seller stats
// @route   GET /api/marketplace/seller/stats
// @access  Private (Seller only)
exports.getSellerStats = asyncHandler(async (req, res, next) => {
  // Get total products count
  const totalProducts = await Product.countDocuments({ seller: req.user.id })

  // Get orders for seller's products
  const orders = await Order.find({
    "orderItems.product": { $in: await Product.find({ seller: req.user.id }).distinct("_id") },
    isPaid: true,
  }).populate({
    path: "orderItems.product",
    select: "seller",
  })

  // Filter orders to only include those with the seller's products
  const sellerOrders = orders.filter((order) =>
    order.orderItems.some(
      (item) => item.product && item.product.seller && item.product.seller.toString() === req.user.id,
    ),
  )

  // Calculate total sales and revenue
  let totalSales = 0
  let totalRevenue = 0

  sellerOrders.forEach((order) => {
    order.orderItems.forEach((item) => {
      if (item.product && item.product.seller && item.product.seller.toString() === req.user.id) {
        totalSales += item.quantity
        totalRevenue += item.price * item.quantity
      }
    })
  })

  // Get recent orders (last 5)
  const recentOrders = sellerOrders
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map((order) => ({
      _id: order._id,
      orderNumber: order.orderNumber || order._id.toString().slice(-6).toUpperCase(),
      createdAt: order.createdAt,
      status: order.status || (order.isDelivered ? "Delivered" : order.isShipped ? "Shipped" : "Processing"),
      total: order.totalPrice,
      items: order.orderItems.filter(
        (item) => item.product && item.product.seller && item.product.seller.toString() === req.user.id,
      ),
    }))

  res.status(200).json({
    success: true,
    data: {
      totalProducts,
      totalSales,
      totalRevenue,
      recentOrders,
    },
  })
})

// @desc    Get seller products
// @route   GET /api/marketplace/seller/products
// @access  Private (Seller only)
exports.getSellerProducts = asyncHandler(async (req, res, next) => {
  const products = await Product.find({ seller: req.user.id }).sort("-createdAt")

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  })
})

// @desc    Get single product
// @route   GET /api/marketplace/seller/products/:id
// @access  Private (Seller only)
exports.getSellerProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id)

  if (!product) {
    return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404))
  }

  // Make sure user is the product seller
  if (product.seller.toString() !== req.user.id) {
    return next(new ErrorResponse(`User not authorized to access this product`, 401))
  }

  res.status(200).json({
    success: true,
    data: product,
  })
})

// @desc    Create new product
// @route   POST /api/marketplace/seller/products
// @access  Private (Admin only)
exports.createProduct = asyncHandler(async (req, res, next) => {
  // Check if user is admin
  if (req.user.role !== 'admin') {
    return next(new ErrorResponse(`User not authorized to create products`, 403));
  }
  // Add seller to req.body
  req.body.seller = req.user.id

  // Handle image file if uploaded
  if (req.file) {
    console.log("Uploaded file in createProduct:", req.file)
    req.body.image = `/uploads/products/${req.file.filename}`
    console.log("Image path set in req.body.image:", req.body.image)
  } else if (req.body.image && typeof req.body.image === 'string') {
    // Validate and clean image string if sent in body
    let img = req.body.image.trim();
    if (!img.startsWith('/uploads/products/')) {
      // Invalid image path, remove it
      console.warn('Invalid image path in createProduct:', img);
      delete req.body.image;
    } else {
      req.body.image = img;
    }
  }

  const product = await Product.create(req.body)

  res.status(201).json({
    success: true,
    data: product,
  })
})

// @desc    Update product
// @route   PUT /api/marketplace/seller/products/:id
// @access  Private (Seller only)
exports.updateProduct = asyncHandler(async (req, res, next) => {
  let product = await Product.findById(req.params.id)

  if (!product) {
    return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404))
  }

  // Make sure user is the product seller
  if (product.seller.toString() !== req.user.id) {
    return next(new ErrorResponse(`User not authorized to update this product`, 401))
  }

  // Handle image file if uploaded
  if (req.file) {
    console.log("Uploaded file in updateProduct:", req.file)
    // Delete old image if exists
    if (product.image) {
      const oldImagePath = path.join(__dirname, "../../public", product.image)
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath)
      }
    }
    req.body.image = `/uploads/products/${req.file.filename}`
    console.log("Image path set in req.body.image:", req.body.image)
  } else if (req.body.image && typeof req.body.image === 'string') {
    // Validate and clean image string if sent in body
    let img = req.body.image.trim();
    if (!img.startsWith('/uploads/products/')) {
      // Invalid image path, remove it
      console.warn('Invalid image path in updateProduct:', img);
      delete req.body.image;
    } else {
      req.body.image = img;
    }
  }

  product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })

  res.status(200).json({
    success: true,
    data: product,
  })
})

// @desc    Delete product
// @route   DELETE /api/marketplace/seller/products/:id
// @access  Private (Seller only)
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id)

  if (!product) {
    return next(new ErrorResponse(`Product not found with id of ${req.params.id}`, 404))
  }

  // Make sure user is the product seller
  if (product.seller.toString() !== req.user.id) {
    return next(new ErrorResponse(`User not authorized to delete this product`, 401))
  }

  // Delete image if exists
  if (product.image) {
    const imagePath = path.join(__dirname, "../../public", product.image)
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath)
    }
  }

  await product.deleteOne()

  res.status(200).json({
    success: true,
    data: {},
  })
})

// @desc    Get seller orders
// @route   GET /api/marketplace/seller/orders
// @access  Private (Seller only)
exports.getSellerOrders = asyncHandler(async (req, res, next) => {
  // Get all products by this seller
  const sellerProducts = await Product.find({ seller: req.user.id }).select("_id")
  const productIds = sellerProducts.map((product) => product._id)

  // Find orders containing these products
  const orders = await Order.find({
    "orderItems.product": { $in: productIds },
  })
    .populate("user", "name email")
    .populate("orderItems.product")

  // Filter order items to only include this seller's products
  const sellerOrders = orders.map((order) => {
    const filteredItems = order.orderItems.filter(
      (item) => item.product && productIds.some((id) => id.equals(item.product._id)),
    )

    return {
      _id: order._id,
      orderNumber: order.orderNumber || order._id.toString().slice(-6).toUpperCase(),
      user: order.user,
      orderItems: filteredItems,
      shippingAddress: order.shippingAddress,
      totalPrice: filteredItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
      isPaid: order.isPaid,
      paidAt: order.paidAt,
      isDelivered: order.isDelivered,
      deliveredAt: order.deliveredAt,
      status: order.status || (order.isDelivered ? "Delivered" : order.isShipped ? "Shipped" : "Processing"),
      createdAt: order.createdAt,
    }
  })

  res.status(200).json({
    success: true,
    count: sellerOrders.length,
    data: sellerOrders,
  })
})

// @desc    Update order status
// @route   PUT /api/marketplace/seller/orders/:id
// @access  Private (Seller only)
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body

  if (!status) {
    return next(new ErrorResponse("Please provide a status", 400))
  }

  const order = await Order.findById(req.params.id).populate("orderItems.product")

  if (!order) {
    return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404))
  }

  // Check if this seller has products in this order
  const sellerProducts = await Product.find({ seller: req.user.id }).select("_id")
  const productIds = sellerProducts.map((product) => product._id.toString())

  const hasSellersProducts = order.orderItems.some(
    (item) => item.product && productIds.includes(item.product._id.toString()),
  )

  if (!hasSellersProducts) {
    return next(new ErrorResponse(`User not authorized to update this order`, 401))
  }

  // Update order status
  order.status = status

  // Update shipping status based on the status
  if (status === "Shipped") {
    order.isShipped = true
    order.shippedAt = Date.now()
  } else if (status === "Delivered") {
    order.isDelivered = true
    order.deliveredAt = Date.now()
  }

  await order.save()

  res.status(200).json({
    success: true,
    data: order,
  })
})
