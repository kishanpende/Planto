const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const dotenv = require("dotenv")
const helmet = require("helmet")
const morgan = require("morgan")
const rateLimit = require("express-rate-limit")
const path = require("path")

// Load environment variables
dotenv.config()

// Import routes
const authRoutes = require("./routes/authRoutes")
const userRoutes = require("./routes/userRoutes")
const plantRoutes = require("./routes/plantRoutes")
const quizRoutes = require("./routes/quizRoutes")
const achievementRoutes = require("./routes/achievementRoutes")
const leaderboardRoutes = require("./routes/leaderboardRoutes")
const marketplaceRoutes = require("./routes/marketplaceRoutes")
const sellerRoutes = require("./routes/sellerRoutes")
const orderRoutes = require("./routes/orderRoutes")
const uploadRoutes = require("./routes/uploadRoutes")
const aiRoutes = require("./routes/aiRoutes")
const featuredPlantRoutes = require('./routes/featuredPlantRoutes');
const geminiRoutes = require('./routes/geminiRoutes');
const notificationRoutes = require('./routes/notificationRoutes.js');

// Initialize Express app
const app = express()

// Security middleware
app.use(helmet())

// CORS configuration
app.use(
  cors({
    origin: "*", // In production, replace with your specific domain
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
)

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Increase this value temporarily
  message: "Too many requests from this IP, please try again later.",
})

// Apply rate limiter to API routes
app.use("/api", limiter)

// Middleware
app.use(express.json({ limit: "10mb" })) // For parsing JSON with larger payloads
app.use(express.urlencoded({ extended: true, limit: "10mb" }))
app.use(morgan("dev")) // Logging

// Serve static files from the public directory
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")))
app.use(express.static(path.join(__dirname, "public")))

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Server is running" })
})

// Welcome endpoint
app.get("/api/welcome", (req, res) => {
  res.status(200).json({ message: "Welcome to the ARVeda API!" })
})

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => {
    console.error("MongoDB connection error:", err)
    process.exit(1)
  })

// Check MongoDB connection status
mongoose.connection.on("disconnected", () => {
  console.error("MongoDB disconnected!")
})

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes)
app.use("/api/plants", plantRoutes)
app.use("/api/quizzes", quizRoutes)
app.use("/api/achievements", achievementRoutes)
app.use("/api/leaderboard", leaderboardRoutes)
app.use("/api/marketplace", marketplaceRoutes)
app.use("/api/marketplace/seller", sellerRoutes)
app.use("/api/orders", orderRoutes)
app.use("/api/upload", uploadRoutes)
app.use("/api/ai", aiRoutes)
app.use('/api/featured-plants', featuredPlantRoutes);
app.use('/api/gemini', geminiRoutes);
app.use('/api/notifications', notificationRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("ARVeda API is running")
})

// Test route to list uploaded product images
const fs = require("fs");

app.get("/api/uploads/test-images", (req, res) => {
  const uploadsDir = path.join(__dirname, "public/uploads/products");
  fs.readdir(uploadsDir, (err, files) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Failed to read uploads directory", error: err.message });
    }
    const fileUrls = files.map(file => `${req.protocol}://${req.get('host')}/uploads/products/${file}`);
    res.json({ success: true, files: fileUrls });
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Error:", err)

  const statusCode = err.statusCode || 500
  const message = err.message || "Internal server error"

  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === "development" ? err.stack : undefined,
  })
})

// Start server
const PORT = process.env.PORT || 8000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Gemini API Key configured: ${process.env.GEMINI_API_KEY ? "Yes" : "No"}`)
})