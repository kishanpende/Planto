const express = require('express')
const { uploadImage } = require('../controllers/uploadController')
const { protect } = require('../middleware/auth')

const router = express.Router()

router.route('/')
  .post(protect, uploadImage)

module.exports = router
