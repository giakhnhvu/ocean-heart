import { logger } from '../../common/logger.js';
import { createRedisClient } from '../../database/redis.js';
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

export async function setVoicePref(userId, fields) {
  try {
    await voicePrefs.hSet(userId, fields);
  } catch (error) {
    logger.error('Failed to set voice preference', { error });
  }
}

export async function getVoicePref(userId) {
  try {
    return await voicePrefs.hGetAll(userId);
  } catch (error) {
    logger.error(`Failed to get voice preference`, { error });
    return {};
  }
}

export async function setTempVoiceState(channelId, fields) {
  try {
    await tempVoices.hSet(channelId, fields);
  } catch (error) {
    logger.error('Failed to set temp voice state', { error });
  }
}

export async function getTempVoiceStates(channelId) {
  try {
    return await tempVoices.hGetAll(channelId);
  } catch (error) {
    logger.error('Failed to get temp voice states', { error });
    return {};
  }
}

export async function checkTempVoiceOwnership(message) {
  try {
    const channel = message.channel.type === ChannelType.GuildVoice
      ? message.channel
      : message.member.voice.channel;

    const tempVoice = await getTempVoiceStates(channel.id);
    if (!tempVoice['ownerId']) {
      await message.reply({ embeds: [
        new EmbedBuilder()
          .setDescription('> Bạn cần ở trong phòng tự tạo để có thể sử dụng lệnh')
          .setColor(0xffff00)
      ]}).catch(error => logger.error('Failed to send message', { error }));
      return false;
    }

    if (message.member.id !== tempVoice['ownerId']) {
      await message.reply({ embeds: [
        new EmbedBuilder()
          .setDescription('> Bạn cần phải là chủ phòng để có thể sử dụng lệnh')
          .setColor(0xff0000)
      ]}).catch(error => logger.error('Failed to send message', { error }));
      return false;
    }
  } catch (error) {
    logger.error('Failed to send message', { error });
    return false;
  }

  return true;
}

export async function getAllTempVoiceEntries() {
  const channels = new Set();
  try {
    for await (const batch of tempVoices.scanIterator({ COUNT: 100 })) {
      if (!batch.length) continue;
      for (const channelId of batch)
        channels.add(channelId);
    }
  } catch (error) {
    logger.error('Failed to get all temp voice entries', { error });
  }
  return channels;
}

export async function deleteTempVoiceEntry(channelId) {
  try {
    await tempVoices.del(channelId);
  } catch (error) {
    logger.error('Failed to delete temp voice entry', { error });
  }
}
