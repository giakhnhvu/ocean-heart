import { logger } from '../../shared/logger.js';
import { getAllExpEntry } from './repository.js';
import { postgresPool } from '../../database/postgres.js';

let chatMin = 15;
let chatMax = 45;
let voiceMin = 20;
let voiceMax = 20;

let stopFlush = false;
let flushInterval = 20_000;

export function setFlushInterval(interval) {
  flushInterval = interval;
}

export function setExpRange(category, min, max) {
  min = Math.round(min);
  max = Math.round(max);

  if (min > max)
    max = min;

  switch (category) {
    case 'chat':  chatMin = min;  chatMax = max;  break;
    case 'voice': voiceMin = min; voiceMax = max; break;
  }
}

function calculateExp(category) {
  let min, max;
  switch (category) {
    case 'chat':  min = chatMin;  max = chatMax;  break;
    case 'voice': min = voiceMin; max = voiceMax; break;
  }
  return Math.random() * (max - min) + min;
}

export async function flush() {
  const exp = getAllExpEntry();
  if (stopFlush || exp.size === 0)
    return setTimeout(async () =>
      await flush()
    , flushInterval);

  const users = [];
  const chats = [];
  const voices = [];

  for (const [ userId, categories ] of exp) {
    users.push(userId);
    chats.push(categories.has('chat')   ? calculateExp('chat')  : 0);
    voices.push(categories.has('voice') ? calculateExp('voice') : 0);
  }

  await postgresPool.query(`
    INSERT INTO stats (user_id, chat, voice)
    SELECT *
    FROM UNNEST($1::BIGINT[], $2::BIGINT[], $3::BIGINT[])
    ON CONFLICT (user_id)
    DO UPDATE
    SET
        chat  = stats.chat  + EXCLUDED.chat,
        voice = stats.voice + EXCLUDED.voice;
  `, [ users, chats, voices ]) // BUG: user IDs include "chat"/"voice" from reversed addExpEntry arguments.
    .catch(error =>
      logger.error('Failed to save exp to Postgres', { error })
    );

  const nextFlush = setTimeout(async () =>
    await flush()
  , flushInterval);
  nextFlush.unref();
}
