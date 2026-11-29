const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initDb } = require('./config/db');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reservationRoutes = require('./routes/reservationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS: Only accept frontend URL specified in CLIENT_URL environment variable
const clientUrl = process.env.CLIENT_URL ? process.env.CLIENT_URL.replace(/\/$/, '') : null;

app.use(cors({
  origin: function (origin, callback) {
    // In production, strictly match the configured CLIENT_URL
    if (process.env.NODE_ENV === 'production') {
      if (!origin || (clientUrl && origin.replace(/\/$/, '') === clientUrl)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS Error: Origin ${origin} is not allowed by Beit El Karam API.`));
    }
    // In development, permit localhost and tool access
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    restaurant: 'بيت الكرم (Beit El Karam)',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reservations', reservationRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server after DB initialization
async function startServer() {
  try {
    await initDb();
    const server = app.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`🚀 بيت الكرم (Beit El Karam) Server is running!`);
      console.log(`📍 Port: http://localhost:${PORT}`);
      console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
      console.log(`======================================================\n`);
    });
    return server;
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
