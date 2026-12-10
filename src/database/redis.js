import { logger } from '../common/logger.js';
import { createClient } from 'redis';

export function createRedisClient(database) {
  const redisClient = createClient({
    socket: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT ?? 6379)
    },
    username: process.env.REDIS_USER ?? 'default',
    password: process.env.REDIS_PASS,
    database: database
  });

  redisClient.on('ready', () =>
    logger.info(`Redis client ${database} ready.`)
  );

  redisClient.on('error', error =>
    logger.error(`Redis client ${database} error:`, { error })
  );

  return redisClient;
}

function serialize(obj) {
  const out = {};
  for (const [ field, value ] of Object.entries(obj))
    out[field] = String(value);
  return out;
}

export async function del(client, key) {
  await client.del(key);
}

export async function hSet(client, key, fields, expire = 0) {
  const multi = client.multi();
  multi.hSet(key, serialize(fields));
  if (expire)
    multi.expire(key, expire);
  await multi.exec();
}

export async function hGetAll(client, key) {
  return await client.hGetAll(key);
}

export async function scanIterator(client, count = 100) {
  const out = new Set();
  for await (const batch of client.scanIterator({ COUNT: count })) {
    if (!batch.length) break;
    for (const key of batch)
      out.add(key);
  }
  return out;
}
