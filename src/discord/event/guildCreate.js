import {
  getAllTriggerVoices,
  deleteTriggerVoice,
  getAllTempVoices,
  deleteTempVoiceEntry
} from '../../feature/tempVoice.js';

export async function guildCreate(guild) {
  const voiceChannels = new Set(
    guild.channels.cache
      .filter(channel => channel.type === 2)
      .map(channel => channel.id)
  );

  const triggerVoices = getAllTriggerVoices();
  if (triggerVoices.size)
    for (const channelId of triggerVoices.keys()) {
      if (voiceChannels.has(channelId)) continue;
      deleteTriggerVoice(channelId);
    }

  const tempVoices = getAllTempVoices();
  if (tempVoices.size)
    for (const channelId of tempVoices.keys()) {
      if (voiceChannels.has(channelId)) continue;
      deleteTempVoiceEntry(channelId);
    }
}
