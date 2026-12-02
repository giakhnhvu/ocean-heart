import { logger } from '../common/logger.js';
import { createClient } from 'redis';

export async function createRedisClient(database) {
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

  redisClient.on('error', (error) =>
    logger.error(`Redis client ${database} error:`, { error })
  );

  return redisClient;
}

