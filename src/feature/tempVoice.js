import { logger } from '../common/logger.js';
import { ChannelType, PermissionFlagsBits } from 'discord-api-types/v10';

const triggerVoices = new Map();
const tempVoices = new Map();

export function addTriggerVoice(channelId, parentId) {
  triggerVoices.set(channelId, parentId);
}

export function getAllTriggerVoices() {
  return new Map(triggerVoices);
}

export function deleteTriggerVoice(channelId) {
  triggerVoices.delete(channelId);
}

export function getTempVoice(channelId) {
  return tempVoices.has(channelId) ? { ...tempVoices.get(channelId) } : {};
}

export function getAllTempVoices() {
  return new Map(tempVoices);
}

export function deleteTempVoiceEntry(channelId) {
  tempVoices.delete(channelId);
}

export async function deleteTempVoice(oldState) {
  const channelId = oldState.channelId;
  if (!tempVoices.has(channelId)) return;

  const channel = oldState.guild.channels.cache.get(channelId)
  if (!channel) {
    tempVoices.delete(channelId);
    return;
  }

  if (channel.members.size) return;

  try {
    await channel.delete();
  } catch (error) {
    logger.error('Error deleting temp voice channel', { error });
    return;
  }

  deleteTempVoiceEntry(channelId);
}

export async function createTempVoice(newState) {
  if (!triggerVoices.has(newState.channelId)) return;

  const channel = await newState.guild.channels.create({
    name: newState.member.displayName,
    type: ChannelType.GuildVoice,
    parent: triggerVoices.get(newState.channelId),
    permissionOverwrites: [{
      id: newState.id,
      allow: (
        PermissionFlagsBits.ViewChannel    | PermissionFlagsBits.Connect
        | PermissionFlagsBits.SendMessages | PermissionFlagsBits.SendMessagesInThreads
      ),
    }],
  });

  tempVoices.set(channel.id, { ownerId: newState.id });

  await newState.member.voice.setChannel(channel)
    .catch(async error => {
      logger.error('Error moving member to temp voice channel', { error });
      try {
        await channel.delete();
        deleteTempVoiceEntry(channel.id);
      } catch (error) {
        logger.error('Error deleting temp voice channel', { error });
      }
    });
}

export function setTempVoiceState(channelId, field, state) {
  if (!tempVoices.has(channelId)) return;
  tempVoices.get(channelId)[field] = state;
}
