import { logger } from '../../common/logger.js';
import {
  deleteTempVoiceEntry,
  getTempVoiceStates
} from './cache.js';

export async function deleteTempVoice(voiceState) {
  const channelId = voiceState.channel.id;

  const tempVoice = await getTempVoiceStates(channelId);
  if (!tempVoice['ownerId']) return;

  const channel = voiceState.guild.channels.cache.get(channelId);
  if (!channel) return await deleteTempVoiceEntry(channelId);

  if (channel.members.size) return;

  try {
    await channel.delete();
  } catch (error) {
    logger.error('Failed to delete temp voice channel', { error });
    return;
  }

  await deleteTempVoiceEntry(channelId);
}
