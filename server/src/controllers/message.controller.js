const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { getRedis } = require('../config/redis');

// GET /api/messages/:conversationId
const getMessages = async (req, res) => {
  const { conversationId } = req.params;
  const { page = 1, limit = 50 } = req.query;

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: req.user._id,
  });

  if (!conversation) {
    return res.status(403).json({ message: 'Access denied' });
  }

  const messages = await Message.find({ conversationId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit))
    .populate('sender', 'username avatarColor')
    .lean();

  // Clear unread count in Redis on fetch
  const redis = getRedis();
  await redis.del(`unread:${req.user._id}:${conversationId}`);

  res.json(messages.reverse());
};

// POST /api/messages — send a message (REST fallback; primary path is socket)
const sendMessage = async (req, res) => {
  const { conversationId, text } = req.body;

  if (!conversationId || !text?.trim()) {
    return res.status(400).json({ message: 'conversationId and text required' });
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: req.user._id,
  });

  if (!conversation) {
    return res.status(403).json({ message: 'Access denied' });
  }

  const message = await Message.create({
    conversationId,
    sender: req.user._id,
    text: text.trim(),
  });

  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: message._id,
    lastMessageAt: new Date(),
  });

  const populated = await message.populate('sender', 'username avatarColor');
  res.status(201).json(populated);
};

module.exports = { getMessages, sendMessage };
