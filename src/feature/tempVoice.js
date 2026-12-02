import { logger } from '../common/logger.js';
import { loadJson } from '../common/loadJson.js';
import { deleteChannel, createChannel, moveMember } from '../discord/rest.js';
import { ChannelType, PermissionFlagsBits } from 'discord-api-types/v10';
import { getParticipants } from '../cache/voiceState.js';

/**
 * Initialization
 */

const triggerVoices = new Map();
const tempVoice = new Map();

for (const [channelId, parentId] of Object.entries(
  await loadJson('./config/tempVoice.json')
)) {
  triggerVoices.set(channelId, parentId);
}

export function getAllTriggerVoices() {
  return new Map(triggerVoices);
}

export function deleteTriggerVoice(channelId) {
  triggerVoices.delete(channelId);
}

export async function deleteTempVoice(channelId) {
  if (!tempVoice.has(channelId)) return;
  if (getParticipants(channelId).size) return;

  try {
    await deleteChannel(channelId, 'Auto Temp Voice Deletion');
  } catch (error) {
    logger.error('Error deleting temp voice:', { error });
    return;
  }

  tempVoice.delete(channelId);
}

export function getTempVoice(channelId) {
  return tempVoice.has(channelId) ? { ...tempVoice.get(channelId) } : {};
}

export function getAllTempVoice() {
  return new Map(tempVoice);
}

export function setTempVoiceOwner(channelId, userId) {
  if (!tempVoice.has(channelId)) return;
  tempVoice.get(channelId).ownerId = userId;
}

export async function createTempVoice(data) {
  if (!triggerVoices.has(data.channel_id)) return;

  let channel;
  try {
    channel = await createChannel(data.guild_id, {
      name: data.member.nick || data.member.user.global_name || data.member.user.username,
      type: ChannelType.GuildVoice,
      parent_id: triggerVoices.get(data.channel_id),
      bitrate: 64000,
      permission_overwrites: [{
        id: data.user_id,
        allow: [
          PermissionFlagsBits.ViewChannel,  PermissionFlagsBits.Connect,
          PermissionFlagsBits.SendMessages, PermissionFlagsBits.SendMessagesInThreads
        ].reduce((sum, num) => sum | num).toString(),
      }],
    }, 'Auto Temp Voice Creation');
  } catch (error) {
    logger.error('Error creating temp voice:', { error });
    return;
  }

  setTempVoiceOwner(channel.id, data.user_id);

  try {
    await moveMember(data.guild_id, data.user_id, channel.id, 'Auto Temp Voice Creation');
  } catch (error) {
    logger.error('Error moving member to temp voice:', { error });
  }

  setTimeout(async () => {
    await deleteTempVoice(channel.id);
  }, 5_000);
}

export function cleanTempVoice(channels) {
  const voiceChannels = new Set(
    channels
      .filter(channel => channel.type === 2)
      .map(channel => channel.id)
  )

  if (!tempVoice.size || !voiceChannels.size) return;
  for (const channelId of new Map(tempVoice).keys())
    if (!voiceChannels.has(channelId))
      tempVoice.delete(channelId);
}
