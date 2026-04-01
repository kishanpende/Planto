const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const createDirIfNotExists = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// Create directories for images and models
createDirIfNotExists('./public/uploads/plants/images');
createDirIfNotExists('./public/uploads/plants/models');

// Configure storage for plant images
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './public/uploads/plants/images');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'plant-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Configure storage for 3D models
const modelStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './public/uploads/plants/models');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'model-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for images
const imageFileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files (jpeg, jpg, png, webp) are allowed!'));
  }
};

// File filter for 3D models
const modelFileFilter = (req, file, cb) => {
  const allowedTypes = /glb|gltf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  
  if (extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only 3D model files (glb, gltf) are allowed!'));
  }
};

// Create upload middleware for plant images
const uploadPlantImage = multer({
  storage: imageStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: imageFileFilter
}).single('image');

// Create upload middleware for 3D models
const uploadPlantModel = multer({
  storage: modelStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: modelFileFilter
}).single('model');

// Middleware to handle both image and model uploads
const uploadPlantFiles = (req, res, next) => {
  uploadPlantImage(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }
    
    uploadPlantModel(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: err.message
        });
      }
      next();
    });
  });
};

module.exports = {
  uploadPlantImage,
  uploadPlantModel,
  uploadPlantFiles
};
