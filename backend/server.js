require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { initSocket } = require('./services/socketService');
const { generalLimiter } = require('./middleware/rateLimiter');

// V1 Routes
const authRoutes = require('./routes/auth');
const electionRoutes = require('./routes/elections');
const voteRoutes = require('./routes/votes');
const requestRoutes = require('./routes/requests');
const adminRoutes = require('./routes/admin');
const notificationRoutes = require('./routes/notifications');

// V2 Routes
const discussionRoutes = require('./routes/discussions');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');
const messageRoutes = require('./routes/messages');
const reportRoutes = require('./routes/reports');

const app = express();
const server = http.createServer(app);

// Connect to MongoDB
connectDB();

// Initialize Socket.IO
const io = initSocket(server);

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Static uploads
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Election Platform API V2 is running.', timestamp: new Date() });
});

// V1 API Routes (preserved)
app.use('/api/auth', authRoutes);
app.use('/api/elections', electionRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// V2 API Routes
app.use('/api/discussions', discussionRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reports', reportRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

// Auto-update election statuses every 60 seconds
const Election = require('./models/Election');
const { createRoomForElection } = require('./services/discussionService');
const { emitToAll } = require('./services/socketService');

setInterval(async () => {
  try {
    const elections = await Election.find({ status: { $nin: ['cancelled', 'archived'] } });
    for (const e of elections) {
      const computed = e.computeStatus();
      if (e.status !== computed) {
        const oldStatus = e.status;
        e.status = computed;
        await e.save();

        // Auto-create discussion room when election becomes announced
        if (computed === 'announced' && !e.discussionRoom) {
          await createRoomForElection(e);
        }

        emitToAll('election:statusChange', {
          electionId: e._id,
          oldStatus,
          newStatus: computed,
          title: e.title,
        });
      }
    }
  } catch (err) {
    // Silent fail for cron
  }
}, 60000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server V2 running on http://localhost:${PORT}`);
  console.log(`🔌 Socket.IO ready`);
  require('./scripts/seedAdmin');
});

module.exports = { app, server };
