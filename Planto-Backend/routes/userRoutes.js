const express = require("express")
const { getUsers, getUser, updateProfile, updateXP, getUserStats, manageUserAddresses } = require("../controllers/userController")
const { protect, authorize } = require("../middleware/auth")
const advancedResults = require("../middleware/advancedResults")
const User = require("../models/User")

const router = express.Router()

router.use(protect)

router.route("/profile").put(updateProfile)

router.route("/xp").put(updateXP)

router.route("/stats").get(getUserStats)

router.route("/users/addresses")
  .get(manageUserAddresses) // Allow all users to access
  .post(manageUserAddresses) // Allow all users to add addresses

// Admin routes
router.use(authorize("admin"))

router.route("/").get(advancedResults(User), getUsers)

router.route("/:id").get(getUser)

module.exports = router
