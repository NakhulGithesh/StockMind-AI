import { createClient } from 'redis';

export const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => console.log('Redis error:', err));

export async function initRedis() {
  await redisClient.connect();
  console.log('Redis connected');
}

// Cache helpers
export async function cacheGet(key: string) {
  const data = await redisClient.get(key);
  return data ? JSON.parse(data) : null;
}

export async function cacheSet(key: string, value: unknown, ttl = 300) {
  await redisClient.setEx(key, ttl, JSON.stringify(value));
}

export async function cacheDel(key: string) {
  await redisClient.del(key);
}