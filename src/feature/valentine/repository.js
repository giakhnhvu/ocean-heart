import { logger } from '../../shared/logger.js';
import { createRedisClient } from '../../database/redis.js';
import { postgresPool } from '../../database/postgres.js';

const valentine = createRedisClient(3);

async function set_rate_limit(userId) {
  await valentine.multi()
    .set(`rate_limit:${userId}`, Date.now() + 60000)
    .expire(`rate_limit:${userId}`, 60)
    .exec();
}

async function get_rate_limit(userId) {
  return await valentine.get(`rate_limit:${userId}`);
}

async function get_inventory(userId) {
  return await valentine.hGetAll(`inventory:${userId}`);
}

async function set_inventory(userId, inventory) {
  await valentine.hSet(`inventory:${userId}`, inventory);
}


