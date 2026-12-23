import { logger } from '../../shared/logger.js';
import { createRedisClient } from '../../database/redis.js';
import { postgresPool } from '../../database/postgres.js';
import { ChannelType, EmbedBuilder } from 'discord.js';

const triggerVoices = new Map();

const voicePref = createRedisClient(0);
const tempVoice = createRedisClient(1);

void Promise.all([
  voicePref.connect(),
  tempVoice.connect(),
]);

export function addTriggerVoiceEntry(channelId, parentId) {
  triggerVoices.set(channelId, parentId);
}

export function getTriggerVoiceEntry(channelId) {
  return triggerVoices.get(channelId);
}

export function getAllTriggerVoices() {
  return new Map(triggerVoices);
}

export function deleteTriggerVoiceEntry(channelId) {
  triggerVoices.delete(channelId);
}

export function setVoicePref(userId, name) {
  void Promise.all([
    voicePref.set(userId, name, { EX: 604_800 })
      .catch(error =>
        logger.error('Failed to save voice preference to Redis:', { error })
      ),
    postgresPool.query(`
      INSERT INTO voice_prefs ( user_id, name )
      VALUES                  ( $1, $2 )
      ON CONFLICT             ( user_id )
      DO UPDATE SET name = EXCLUDED.name;
    `, [ userId, name ]).catch(error =>
      logger.error('Failed to save voice preference to Postgres:', { error })
    )
  ]);
}

export async function getVoicePref(userId) {
  const cache = await voicePref.get(userId)
    .catch(error => {
      logger.error('Failed to get voice preference from Redis:', { error });
      return null;
    });

  if (cache)
    return cache;

  const storage = await postgresPool.query(`
    SELECT name
    FROM voice_prefs
    WHERE user_id = $1;
  `, [ userId ])
    .then(result => result.rows[0]?.name ?? null)
    .catch(error => {
      logger.error('Failed to get voice preference from Postgres:', { error });
      return null;
    });

  if (!storage)
    return null;

  void voicePref.set(userId, storage, { EX: 604_800 })
    .catch(error =>
      logger.error('Failed to save voice preference to Redis:', { error })
    )

  return storage;
}

export function setTempVoice(channelId, userId) {
  void tempVoice.set(channelId, userId)
    .catch(error =>
      logger.error('Failed to set temp voice state:', { error })
    );
}

export async function getTempVoice(channelId) {
  return await tempVoice.get(channelId)
    .catch(error => {
      logger.error('Failed to get temp voice states:', { error });
      return null;
    });
}

async function isInTempVoice(message) {
  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription('> Bạn cần ở trong phòng tự tạo để có thể sử dụng lệnh.')
      .setColor(0xFFFF5C)
  ]}).catch(error => logger.error('Failed to send message:', { error }));
}

async function isTempVoiceOwner(message) {
  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription('> Bạn cần là chủ phòng để có thể sử dụng lệnh.')
      .setColor(0xFF5C5C)
  ]}).catch(error => logger.error('Failed to send message:', { error }));
}

export async function checkTempVoiceOwnership(message) {
  const channel = message.channel.type === ChannelType.GuildVoice
    ? message.channel
    : message.member?.voice.channel;

  if (!channel) {
    await isInTempVoice(message);
    return;
  }

  const ownerId = await getTempVoice(channel.id);
  if (!ownerId)
    return void isInTempVoice(message);

  if (message.author.id !== ownerId)
    return void isTempVoiceOwner(message);

  return channel;
}

export async function getAllTempVoiceEntries() {
  const entries = await tempVoice.keys('*')
    .catch(error => {
      logger.error('Failed to get all temp voice entries:', { error });
      return [];
    });

  return new Set(entries);
}

export function deleteTempVoiceEntry(channelId) {
  void tempVoice.del(channelId)
    .catch(error =>
      logger.error('Failed to delete temp voice entry:', { error })
    );
}
