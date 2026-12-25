import { logger } from '../../shared/logger.js';
import { createRedisClient } from '../../database/redis.js';
import { postgresPool } from '../../database/postgres.js';

const VALENTINE_CACHE = createRedisClient(3);
const ITEMS = new Set(['choco', 'cacao', 'milk', 'vanilla', 'butter', 'sugar']);

export async function set_inventory(userId, itemId, amount) {
  if (!ITEMS.has(itemId) || !Number.isSafeInteger(amount))
    throw new TypeError('Invalid Valentine inventory update');

  const totalAmount = await postgresPool.query(`
      INSERT INTO valentine (user_id, ${itemId})
      VALUES ($1, GREATEST($2, 0))
      ON CONFLICT (user_id)
          DO UPDATE SET
          ${itemId} = GREATEST(valentine.${itemId} + $2, 0)
      RETURNING ${itemId};
  `, [ userId, amount ])
    .then(result => result.rows[0][itemId])
    .catch(error => {
      logger.error('Failed to save inventory to PostgreSQL:', { error });
      throw error;
    });

  try {
    await VALENTINE_CACHE.del(`inventory:${userId}`);
  } catch (error) {
    logger.error('Failed to save inventory to Redis:', { error });
  }
  return totalAmount;
}

export async function get_inventory(userId) {
  const cache = await VALENTINE_CACHE.hGetAll(`inventory:${userId}`)
    .catch(error => logger.error('Failed to get inventory from Redis:', { error }));

  if (cache && Object.keys(cache).length)
    return cache;

  const storage = await postgresPool.query(`
      SELECT *
      FROM valentine
      WHERE user_id = $1
  `, [ userId ])
    .then(result => result.rows[0])
    .catch(error => logger.error('Failed to get inventory from PostgreSQL:', { error }));

  if (!storage)
    return null;

  void VALENTINE_CACHE.multi()
    .hSet(`inventory:${userId}`, storage)
    .expire(`inventory:${userId}`, 900)
    .exec()
    .catch(error => logger.error('Failed to save inventory to Redis:', { error }));

  return storage;
}

export async function get_inventory_item(userId, itemId) {
  if (!ITEMS.has(itemId)) throw new TypeError('Invalid Valentine inventory item');
  const inventory = await get_inventory(userId);
  return inventory?.[itemId] ?? 0;
}
