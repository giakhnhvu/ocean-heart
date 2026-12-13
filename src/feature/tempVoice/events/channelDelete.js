import {
  deleteTriggerVoiceEntry,
  deleteTempVoiceEntry
} from '../cache.js';
import { ChannelType } from 'discord.js';

export async function tempVoice(channel) {
  if (channel.type !== ChannelType.GuildVoice) return;

  deleteTriggerVoiceEntry(channel.id);
  await deleteTempVoiceEntry(channel.id);
}
