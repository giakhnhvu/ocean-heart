import {
  getAllTriggerVoices,
  deleteTriggerVoiceEntry,
  getAllTempVoiceEntries,
  deleteTempVoiceEntry
} from '../../feature/tempVoice/cache.js';
import { ChannelType } from 'discord.js';

export async function guildCreate(guild) {
  const voiceChannels = new Set(
    guild.channels.cache
      .filter(channel => channel.type === ChannelType.GuildVoice)
      .map(channel => channel.id)
  );

  const triggerVoices = getAllTriggerVoices();
  if (triggerVoices.size)
    for (const channelId of triggerVoices.keys()) {
      if (voiceChannels.has(channelId)) continue;
      deleteTriggerVoiceEntry(channelId);
    }

  const tempVoices = await getAllTempVoiceEntries();
  if (tempVoices.size)
    for (const channelId of tempVoices.keys()) {
      if (voiceChannels.has(channelId)) continue;
      await deleteTempVoiceEntry(channelId);
    }
}
