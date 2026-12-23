import { logger } from '../../shared/logger.js';
import { createRedisClient } from '../../database/redis.js';
import { postgresPool } from '../../database/postgres.js';

const exp = new Map();

const redis = createRedisClient(2);

void redis.connect();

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
  const cache = await redis.hGetAll(category)
    .catch(error => {
      logger.error('Failed to get leaderboard from Redis:', { error });
      return {};
    });

  if (Object.keys(cache).length)
    return cache;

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

  void redis.hSet(category, storage)
    .catch(error =>
      logger.error('Failed to save leaderboard to Redis:', { error }),
    );

  return storage;
}
