import { logger } from '../shared/logger.js';
import { createClient } from 'redis';

/** @param {Number} database */
export function createRedisClient(database) {
  const redisClient = createClient({
    url: process.env.REDIS_URL + String(database),
  });

  redisClient.on('ready', () =>
    logger.info(`Redis client ${database} ready.`)
  );

  redisClient.on('error', error =>
    logger.error(`Redis client ${database} error:`, { error })
  );

  return redisClient;
}
