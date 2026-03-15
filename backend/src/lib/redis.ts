[complete contents]
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: 3,
  lazyConnect: true,
});
redis.on('error', (err) => console.error('[Redis]', err.message));

export async function getCache<T>(key: string): Promise<T | null> {
  try {
    const val = await redis.get(key);
    return val ? (JSON.parse(val) as T) : null;
  } catch { return null; }
}
export async function setCache(key: string, value: unknown, ttl: number): Promise<void> {
  try { await redis.set(key, JSON.stringify(value), 'EX', ttl); } catch { /* silent */ }
}
export async function delCache(key: string): Promise<void> {
  try { await redis.del(key); } catch { /* silent */ }
}
export default redis;