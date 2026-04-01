const express = require("express")
const {
  getProducts,
  getProduct,
  getProductsByCategory,
  getFeaturedProducts,
  searchProducts,
} = require("../controllers/marketplaceController")
const advancedResults = require("../middleware/advancedResults")
const Product = require("../models/Product")

const router = express.Router()

router.route("/").get(advancedResults(Product), getProducts)

router.route("/featured").get(getFeaturedProducts)

router.route("/search").get(searchProducts)

router.route("/category/:category").get(getProductsByCategory)

router.route("/:id").get(getProduct)

module.exports = router
