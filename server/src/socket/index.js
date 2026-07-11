const { Server } = require('socket.io');
const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/User');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { getRedis } = require('../config/redis');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3000',
      credentials: true,
      methods: ['GET', 'POST'],
    },
    pingTimeout: 30000,
    pingInterval: 10000,
  });

  // Auth middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));

      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId);
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    console.log(`🟢 User connected: ${socket.user.username} (${userId})`);

    const redis = getRedis();

    // Mark user online
    await redis.set(`online:${userId}`, '1', 'EX', 300); // 5min TTL, refreshed on heartbeat
    await redis.set(`socket:${userId}`, socket.id, 'EX', 300);

    // Join a personal room
    socket.join(`user:${userId}`);

    // Notify all connected users this person is online
    socket.broadcast.emit('user:online', { userId });

    // ─── Heartbeat ───────────────────────────────────────────────
    socket.on('heartbeat', async () => {
      await redis.set(`online:${userId}`, '1', 'EX', 300);
      await redis.set(`socket:${userId}`, socket.id, 'EX', 300);
    });

    // ─── Join conversation room ───────────────────────────────────
    socket.on('conversation:join', async ({ conversationId }) => {
      socket.join(`conv:${conversationId}`);

      // Mark all messages as delivered when user joins
      await Message.updateMany(
        {
          conversationId,
          sender: { $ne: userId },
          status: 'sent',
        },
        {
          $set: { status: 'delivered' },
          $addToSet: { deliveredTo: userId },
        }
      );

      // Notify sender of delivery
      socket.to(`conv:${conversationId}`).emit('messages:delivered', {
        conversationId,
        userId,
      });
    });

    // ─── Leave conversation room ──────────────────────────────────
    socket.on('conversation:leave', ({ conversationId }) => {
      socket.leave(`conv:${conversationId}`);
    });

    // ─── Send message ─────────────────────────────────────────────
    socket.on('message:send', async ({ conversationId, text }, callback) => {
      try {
        if (!text?.trim()) return;

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: userId,
        });

        if (!conversation) return;

        const message = await Message.create({
          conversationId,
          sender: userId,
          text: text.trim(),
          status: 'sent',
        });

        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          lastMessageAt: new Date(),
        });

        const populated = await Message.findById(message._id).populate(
          'sender',
          'username avatarColor'
        );

        // Emit to all in room (including sender)
        io.to(`conv:${conversationId}`).emit('message:new', populated);

        // Increment unread for offline participants
        for (const participantId of conversation.participants) {
          const pid = participantId.toString();
          if (pid !== userId) {
            const isInRoom = await isUserInConvRoom(pid, conversationId);
            if (!isInRoom) {
              await redis.incr(`unread:${pid}:${conversationId}`);
              // Push notification to their personal room
              io.to(`user:${pid}`).emit('unread:increment', {
                conversationId,
                message: populated,
              });
            }
          }
        }

        if (callback) callback({ success: true, messageId: message._id });
      } catch (err) {
        console.error('message:send error', err);
        if (callback) callback({ success: false, error: err.message });
      }
    });

    // ─── Mark as seen ─────────────────────────────────────────────
    socket.on('message:seen', async ({ conversationId, messageId }) => {
      await Message.updateMany(
        {
          conversationId,
          _id: { $lte: messageId },
          sender: { $ne: userId },
          status: { $ne: 'seen' },
        },
        {
          $set: { status: 'seen' },
          $addToSet: { seenBy: userId },
        }
      );

      // Clear unread in Redis
      await redis.del(`unread:${userId}:${conversationId}`);

      socket.to(`conv:${conversationId}`).emit('message:seen', {
        conversationId,
        userId,
        messageId,
      });
    });

    // ─── Typing ───────────────────────────────────────────────────
    socket.on('typing:start', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:start', {
        conversationId,
        userId,
        username: socket.user.username,
      });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:stop', {
        conversationId,
        userId,
      });
    });

    // ─── Disconnect ───────────────────────────────────────────────
    socket.on('disconnect', async () => {
      console.log(`🔴 User disconnected: ${socket.user.username}`);

      await redis.del(`online:${userId}`);
      await redis.del(`socket:${userId}`);

      // Update lastSeen in DB
      await User.findByIdAndUpdate(userId, { lastSeen: new Date() });

      io.emit('user:offline', { userId, lastSeen: new Date() });
    });
  });

  return io;
};

// Helper: check if user is currently in a conversation room
const isUserInConvRoom = async (userId, conversationId) => {
  const redis = getRedis();
  const socketId = await redis.get(`socket:${userId}`);
  if (!socketId || !io) return false;

  const socket = io.sockets.sockets.get(socketId);
  if (!socket) return false;

  return socket.rooms.has(`conv:${conversationId}`);
};

const getIO = () => {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
};

module.exports = { initSocket, getIO };
