const User = require('../models/User');
const { getRedis } = require('../config/redis');

// GET /api/users/search?q=
const searchUsers = async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 1) {
    return res.status(400).json({ message: 'Search query required' });
  }

  const regex = new RegExp(q.trim(), 'i');
  const users = await User.find({
    $or: [{ username: regex }, { email: regex }],
    _id: { $ne: req.user._id },
  })
    .limit(20)
    .lean();

  // Attach online status from Redis
  const redis = getRedis();
  const usersWithStatus = await Promise.all(
    users.map(async (u) => {
      const isOnline = await redis.get(`online:${u._id}`);
      return { ...u, isOnline: !!isOnline };
    })
  );

  res.json(usersWithStatus);
};

// GET /api/users/me
const getMe = async (req, res) => {
  res.json(req.user.toPublicJSON());
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const redis = getRedis();
  const isOnline = await redis.get(`online:${user._id}`);

  res.json({ ...user.toPublicJSON(), isOnline: !!isOnline });
};

module.exports = { searchUsers, getMe, getUserById };
