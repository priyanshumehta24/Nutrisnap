const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const dotenv = require("dotenv");
const cors = require("cors");
const profileRoutes = require("./routes/profile");
const aiRoutes = require('./routes/ai');
// const uploadRoutes = require('./routes/upload'); // REMOVED - No longer needed
const path = require("path");
const dashboardRoutes = require('./routes/dashboard');
const alertRoutes = require('./routes/alerts');

// Load environment variables from .env file
dotenv.config();

// Initialize the Express application
const app = express();

// Connect to MongoDB using the function from config/db.js
connectDB();

// Enhanced CORS configuration
app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const allowedOrigins = ['http://localhost:5173', 'http://localhost:3000'];
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

// Store the JSON middleware functions
const jsonMiddleware = express.json({ limit: '10mb' });
const urlencodedMiddleware = express.urlencoded({ extended: true, limit: '10mb' });

// Apply middleware conditionally - FIXED: Removed upload route condition
app.use((req, res, next) => {
  if (req.originalUrl === '/api/ai/upload-report' && req.method === 'POST') {
    console.log('Skipping body parsing for AI file upload');
    next(); // Skip JSON parsing for file uploads to AI endpoint
  } else {
    // Apply JSON parsing for all other routes
    jsonMiddleware(req, res, (err) => {
      if (err) return next(err);
      urlencodedMiddleware(req, res, next);
    });
  }
});

// Serve uploaded files statically (if you have file uploads)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Define Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use('/api/ai', aiRoutes); // This now handles ALL AI functions including uploads
// app.use('/api/upload', uploadRoutes); // REMOVED - functionality moved to aiRoutes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/alerts', alertRoutes);

// Add a simple test route
app.get("/api/test", (req, res) => {
  res.json({ message: "Server is working!" });
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "NutriSnap Backend Server is Running",
    timestamp: new Date().toISOString()
  });
});

// Define a basic test route to see if the server is working
app.get("/", (req, res) => {
  res.send("✅ NutriSnap Backend Server is Running...");
});

// Error handling middleware (should be at the end)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'API endpoint not found' 
  });
});

// Get the port from environment variables or default to 5000
const PORT = process.env.PORT || 5000;

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📊 MongoDB: ${process.env.MONGODB_URI ? 'Connected' : 'Not configured'}`);
});