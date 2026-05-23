const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const translateRouter = require('./routes/translate');
const rateLimiter = require('./middleware/rateLimiter');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS
const allowedOrigin = process.env.ALLOWED_ORIGIN || 'http://localhost:3000';
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl) or matching the configured allowed origin
    if (!origin || origin === allowedOrigin || allowedOrigin === '*') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Parse JSON request bodies
app.use(express.json());

// Serve static frontend files from 'client' folder
app.use(express.static(path.join(__dirname, '../client')));

// Apply rate limiter specifically to translation endpoints
app.use('/api/translate', rateLimiter);

// Mount routes
app.use('/', translateRouter);

// Fallback for single-page routing - redirect back to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Start the server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  illungua server running at http://localhost:${PORT}`);
  console.log(`  Allowed CORS Origin: ${allowedOrigin}`);
  console.log(`==================================================`);
});
