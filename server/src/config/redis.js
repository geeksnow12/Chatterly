const Redis = require('ioredis');

let redis;

const connectRedis = async () => {
  redis = new Redis(process.env.UPSTASH_REDIS_URL, {
    tls: { rejectUnauthorized: false },
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });

  await redis.connect();
  console.log('✅ Redis (Upstash) connected');

  redis.on('error', (err) => {
    console.error('Redis error:', err.message);
  });
};

const getRedis = () => {
  if (!redis) throw new Error('Redis not initialized');
  return redis;
};

module.exports = { connectRedis, getRedis };
