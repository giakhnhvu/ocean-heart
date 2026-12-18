import { logger } from '../../shared/logger.js';
import {
  deleteTempVoiceEntry,
  getTempVoice
} from './repository.js';

export async function deleteTempVoice(voiceState) {
  const channelId = voiceState.channel.id;

  const tempVoice = await getTempVoice(channelId);
  if (!tempVoice) return;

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
