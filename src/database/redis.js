import { logger } from '../shared/logger.js';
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

export const redisClient = createClient({
  url: process.env.REDIS_URL
});

redisClient.on('ready', () =>
  logger.debug('Redis client ready')
)

redisClient.on('error', error =>
  logger.error('Redis client error:', { error })
)