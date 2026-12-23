import { logger } from '../../shared/logger.js';
import { createRedisClient } from '../../database/redis.js';
import { postgresPool } from '../../database/postgres.js';

const inventory = createRedisClient(3);
const rate_limit = createRedisClient(4);

export function limit(userId) {
}
