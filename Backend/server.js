const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const path = require('path');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Request Logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Default route
app.get('/', (req, res) => {
  res.send('Helpdesk API is running...');
});

// Import Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/knowledge-base', require('./routes/knowledgeBaseRoutes'));

// Error handler middleware
app.use((err, req, res, next) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const logPath = path.join(__dirname, 'global_error.log');
    const errorInfo = `[${new Date().toISOString()}] GLOBAL ERROR: ${err.message}\nStack: ${err.stack}\nURL: ${req.url}\nMethod: ${req.method}\nBody: ${JSON.stringify(req.body)}\n\n`;
    fs.appendFileSync(logPath, errorInfo);
  } catch (logErr) {
    console.error('Logging failed:', logErr);
  }

  console.error('SERVER ERROR:', err.stack);
  res.status(500).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});

// Socket.io initialization
const socketHandler = require('./socketHandler');
const io = socketHandler(server);
app.set('io', io); // Make io accessible in controllers if needed

