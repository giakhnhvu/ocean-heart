import { logger } from '../../shared/logger.js';
import { redisClient } from '../../database/redis.js';
import { postgresPool } from '../../database/postgres.js';

const exp = new Map();

export function addExpEntry(userId, category) {
  if (!exp.has(userId))
    exp.set(userId, new Set());

  exp.get(userId)
    .add(category);
}

export function getAllExpEntry() {
  const snapshot = new Map(exp);
  exp.clear();
  return new Map(snapshot);
}

export async function getLeaderboard(category) {
  const cache = await redisClient.multi()
    .select(2)
    .hGetAll(category)
    .exec()
    .then(result => result[1])
    .catch(error => {
      logger.error('Failed to get leaderboard from Redis:', { error });
      return {};
    });

  if (Object.keys(cache).length) {
    logger.debug(`Leaderboard from Redis: ${JSON.stringify(cache, null, 2)}`);
    return cache;
  }

  const storage = await postgresPool.query(`
    SELECT user_id, ${category} as xp
    FROM stats
    ORDER BY ${category} DESC
    LIMIT 10
  `)
    .then(result => Object.fromEntries(
      result.rows.map(({ user_id, xp }) => [ user_id, String(xp) ])
    ))
    .catch(error => {
      logger.error('Failed to get leaderboard from Postgres', { error });
      return {};
    })

  if (!Object.keys(storage).length)
    return null

  logger.debug(`Leaderboard from Postgres: ${JSON.stringify(storage, null, 2)}`);
  void redisClient.multi()
    .select(2)
    .hSet(category, storage)
    .expire(category, 300)
    .exec()
    .catch(error =>
      logger.error('Failed to save leaderboard to Redis:', { error }),
    );

  return storage;
}
