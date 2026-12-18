import { logger } from '../../shared/logger.js';
import { createRedisClient } from '../../database/redis.js';
import { postgresPool } from '../../database/postgres.js';
import { ChannelType, EmbedBuilder } from 'discord.js';

const triggerVoices = new Map();
const voicePrefs = createRedisClient(0);
const tempVoices = createRedisClient(1);
await Promise.all([tempVoices.connect(), voicePrefs.connect()]);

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

export async function setVoicePrefs(userId, name) {
  await Promise.all([
    voicePrefs.set(userId, name, { EX: 604_800 }).catch(error =>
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

export async function getVoicePrefs(userId) {
  let voicePref;

  voicePref = await voicePrefs.get(userId).catch(error => {
    logger.error('Failed to get voice preference from Redis:', { error });
    return null;
  });

  if (voicePref)
    return voicePref;

  voicePref = await postgresPool.query(`
    SELECT *
    FROM voice_prefs
    WHERE user_id = $1;
  `, [ userId ]).then(results => results.rows[0] ?? null).catch(error => {
    logger.error('Failed to get voice preference from Postgres:', { error });
    return null;
  });

  if (!voicePref?.name)
    return null;

  void voicePrefs.set(userId, voicePref.name, { EX: 604_800 }).catch(error =>
    logger.error('Failed to save voice preference to Redis:', { error })
  );

  return voicePref.name;
}

export async function setTempVoice(channelId, ownerId) {
  await tempVoices.set(channelId, ownerId).catch(error =>
    logger.error('Failed to set temp voice state:', { error })
  );
}

export async function getTempVoice(channelId) {
  return await tempVoices.get(channelId).catch(error => {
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
  if (!ownerId) {
    await isInTempVoice(message);
    return;
  }

  if (message.author.id !== ownerId) {
    await isTempVoiceOwner(message);
    return;
  }

  return channel;
}

export async function getAllTempVoiceEntries() {
  const channels = new Set();
  for await (const batch of tempVoices.scanIterator({ COUNT: 100 })) {
    if (!batch.length) break;
    for (const channelId of batch)
      channels.add(channelId);
  }
  return channels;
}

export async function deleteTempVoiceEntry(channelId) {
  await tempVoices.del(channelId).catch(error =>
    logger.error('Failed to delete temp voice entry:', { error })
  );
}
