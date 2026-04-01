const multer = require("multer")
const path = require("path")
const fs = require("fs")
const ErrorResponse = require("../utils/errorResponse")
const asyncHandler = require("../middleware/asyncHandler")

  // Ensure upload directory exists
const uploadDir = path.join(__dirname, "../public/uploads/products")
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true })
  }

// Set up storage engine
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    // Create a unique filename with timestamp and original extension
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    const ext = path.extname(file.originalname)
    cb(null, file.fieldname + "-" + uniqueSuffix + ext)
  },
})

// Initialize upload
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    checkFileType(file, cb)
  },
}).single("image")

// Check file type
function checkFileType(file, cb) {
  // Allowed extensions
  const filetypes = /jpeg|jpg|png|gif/
  // Check extension
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase())
  // Check mime type
  const mimetype = filetypes.test(file.mimetype)

  if (extname && mimetype) {
    return cb(null, true)
  } else {
    cb(new ErrorResponse("Error: Images only!", 400))
  }
}

// Update the uploadImage function to handle FormData properly

// @desc    Upload image
// @route   POST /api/upload
// @access  Private
exports.uploadImage = asyncHandler(async (req, res, next) => {
  console.log("Upload request received")

  upload(req, res, (err) => {
    if (err) {
      console.error("Upload error:", err)
      return next(new ErrorResponse(`Upload failed: ${err.message}`, 400))
    }

    if (!req.file) {
      console.error("No file in request")
      return next(new ErrorResponse("No file uploaded", 400))
    }

    // Get server base URL
    const baseUrl = `${req.protocol}://${req.get("host")}`
    const filePath = `/uploads/products/${req.file.filename}`
    const fullUrl = `${baseUrl}${filePath}`

    console.log("File uploaded successfully:", {
      filename: req.file.filename,
      path: req.file.path,
      size: req.file.size,
      url: fullUrl,
    })

    res.status(200).json({
      success: true,
      data: {
        filePath,
        url: fullUrl,
        filename: req.file.filename,
        size: req.file.size,
      },
    })
  })
})
