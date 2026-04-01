const express = require("express")
const router = express.Router()
const plantController = require("../controllers/plantController")
const aiController = require("../controllers/aiController")
const { protect } = require("../middleware/auth")
const advancedResults = require("../middleware/advancedResults")
const Plant = require("../models/Plant")

// Apply advanced results middleware to GET /api/plants
router.route("/").get(advancedResults(Plant, []), plantController.getPlants).post(protect, plantController.createPlant)

// Plant identification route
router.post("/scan", protect, plantController.scanPlant)

// Route to generate additional content
router.post("/generate-content", aiController.generatePlantContent)

// Search plants
router.get("/search", plantController.searchPlants)

// Individual plant routes
router.route("/:id").get(plantController.getPlant)

module.exports = router
