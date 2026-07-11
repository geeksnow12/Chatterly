const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { getRedis } = require('../config/redis');

// GET /api/conversations  — all convos for current user
const getConversations = async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
  })
    .populate('participants', 'username email avatarColor lastSeen')
    .populate('lastMessage')
    .sort({ lastMessageAt: -1 })
    .lean();

  const redis = getRedis();

  const enriched = await Promise.all(
    conversations.map(async (conv) => {
      const other = conv.participants.find(
        (p) => p._id.toString() !== req.user._id.toString()
      );

      const isOnline = other ? !!(await redis.get(`online:${other._id}`)) : false;

      // Unread count from Redis
      const unreadKey = `unread:${req.user._id}:${conv._id}`;
      const unread = (await redis.get(unreadKey)) || 0;

      return { ...conv, other, isOnline, unreadCount: parseInt(unread) };
    })
  );

  res.json(enriched);
};

// POST /api/conversations — get or create a 1:1 convo
const getOrCreateConversation = async (req, res) => {
  const { recipientId } = req.body;

  if (!recipientId) {
    return res.status(400).json({ message: 'recipientId required' });
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [req.user._id, recipientId], $size: 2 },
  })
    .populate('participants', 'username email avatarColor lastSeen')
    .populate('lastMessage');

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, recipientId],
    });
    conversation = await conversation.populate(
      'participants',
      'username email avatarColor lastSeen'
    );
  }

  res.json(conversation);
};

module.exports = { getConversations, getOrCreateConversation };
