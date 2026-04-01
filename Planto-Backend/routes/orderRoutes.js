const express = require("express")
const {
  createOrder,
  getOrderById,
  updateOrderToPaid,
  getMyOrders,
  createPaymentIntent,
} = require("../controllers/orderController")
const { protect } = require("../middleware/auth")

const router = express.Router()

router.use(protect)

router.route("/").post(createOrder)

router.route("/myorders").get(getMyOrders)

router.route("/create-payment-intent").post(createPaymentIntent)

router.route("/:id").get(getOrderById)

router.route("/:id/pay").put(updateOrderToPaid)

module.exports = router
