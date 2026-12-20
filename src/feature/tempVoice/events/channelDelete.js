import {
  deleteTriggerVoiceEntry,
  deleteTempVoiceEntry
} from '../repository.js';
import { ChannelType } from 'discord.js';

export async function handleTempVoiceChannelDelete(channel) {
  if (channel.type !== ChannelType.GuildVoice) return;

  deleteTriggerVoiceEntry(channel.id);
  deleteTempVoiceEntry(channel.id);
}
