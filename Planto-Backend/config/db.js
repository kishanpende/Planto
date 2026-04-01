const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database Name: ${conn.connection.name}`);
    
  } catch (error) {
    console.error('MongoDB connection error:', {
      message: error.message,
      code: error.code,
      database: error.database
    });
    process.exit(1);
  }
};

module.exports = connectDB;