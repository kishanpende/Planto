const path = require('path');
const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function cleanImageFields() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const products = await Product.find({ image: { $exists: true, $ne: null } });

    for (const product of products) {
      let image = product.image;

      if (typeof image === 'string') {
        // Remove quotes and spaces
        image = image.trim().replace(/^"+|"+$/g, '').replace(/^'+|'+$/g, '');

        // If image is a full URL, extract the relative path starting with /uploads/products/
        const uploadsIndex = image.indexOf('/uploads/products/');
        if (uploadsIndex !== -1) {
          image = image.substring(uploadsIndex);
        }

        if (image !== product.image) {
          product.image = image;
          await product.save();
          console.log(`Cleaned image field for product ${product._id}: ${image}`);
        }
      }
    }

    console.log('Image fields cleaning completed.');
    process.exit(0);
  } catch (error) {
    console.error('Error cleaning image fields:', error);
    process.exit(1);
  }
}

cleanImageFields();
