const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io = null;
const onlineUsers = new Map(); // userId -> Set of socketIds

const initSocket = (httpServer) => {
  const { Server } = require('socket.io');
  io = new Server(httpServer, {
    cors: {
      origin: ['http://localhost:5173', 'http://localhost:3000'],
      credentials: true,
    },
  });

  // JWT authentication middleware for sockets
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user || !user.isActive) return next(new Error('Invalid user'));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();

    // Track online user
    if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
    onlineUsers.get(userId).add(socket.id);

    // Join personal room for private notifications
    socket.join(`user:${userId}`);

    // Join discussion room
    socket.on('join:room', (roomId) => {
      socket.join(`room:${roomId}`);
      socket.to(`room:${roomId}`).emit('user:joined', {
        userId,
        name: `${socket.user.firstName} ${socket.user.lastName}`,
      });
    });

    socket.on('leave:room', (roomId) => {
      socket.leave(`room:${roomId}`);
      socket.to(`room:${roomId}`).emit('user:left', {
        userId,
        name: `${socket.user.firstName} ${socket.user.lastName}`,
      });
    });

    // Typing indicator
    socket.on('typing:start', (roomId) => {
      socket.to(`room:${roomId}`).emit('typing:start', {
        userId,
        name: socket.user.firstName,
      });
    });

    socket.on('typing:stop', (roomId) => {
      socket.to(`room:${roomId}`).emit('typing:stop', { userId });
    });

    socket.on('disconnect', () => {
      const sockets = onlineUsers.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) onlineUsers.delete(userId);
      }
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
};

const emitToRoom = (roomId, event, data) => {
  if (io) io.to(`room:${roomId}`).emit(event, data);
};

const emitToUser = (userId, event, data) => {
  if (io) io.to(`user:${userId}`).emit(event, data);
};

const emitToAll = (event, data) => {
  if (io) io.emit(event, data);
};

module.exports = { initSocket, getIO, emitToRoom, emitToUser, emitToAll, onlineUsers };
