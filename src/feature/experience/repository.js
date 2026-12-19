import { createRedisClient } from '../../database/redis.js';
import { postgresPool } from '../../database/postgres.js';

const exp = new Map();

const leaderboard = createRedisClient(2);
await leaderboard.connect();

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

export async function getLeaderboard() {
  return await leaderboard.get();
}
