const express = require("express")
const {
  getSellerStats,
  getSellerProducts,
  getSellerProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getSellerOrders,
  updateOrderStatus,
} = require("../controllers/sellerController")
const { protect, authorize } = require("../middleware/auth")
const upload = require("../middleware/multer")

const router = express.Router()

// Protect all routes
router.use(protect)
router.use(authorize("seller", "admin"))

// Stats route
router.route("/stats").get(getSellerStats)

// Product routes
router.route("/products")
  .get(getSellerProducts)
  .post(authorize("admin"), upload.single("image"), createProduct)

router.route("/products/:id").get(getSellerProduct).put(upload.single("image"), updateProduct).delete(deleteProduct)

// Order routes
router.route("/orders").get(getSellerOrders)
router.route("/orders/:id").put(updateOrderStatus)

module.exports = router
