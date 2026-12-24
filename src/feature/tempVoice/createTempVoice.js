import { logger } from '../../shared/logger.js';
import {
  getTriggerVoiceEntry,
  getVoicePref,
  setTempVoice,
  deleteTempVoiceEntry
} from './repository.js';
import {
  ChannelType,
  PermissionFlagsBits
} from "discord-api-types/v10";

export async function createTempVoice(voiceState) {
  const triggerVoiceEntry = getTriggerVoiceEntry(voiceState.channel?.id);
  if (!triggerVoiceEntry) return;

  const voicePref = await getVoicePref(voiceState.member.id);

  let channel;
  try {
    channel = await voiceState.guild.channels.create({
      name: voicePref || voiceState.member.displayName,
      type: ChannelType.GuildVoice,
      parent: triggerVoiceEntry,
      permissionOverwrites: [{
        id: voiceState.member.id,
        allow: (
          PermissionFlagsBits.ViewChannel |
          PermissionFlagsBits.Connect |
          PermissionFlagsBits.SendMessages |
          PermissionFlagsBits.SendMessagesInThreads
        ),
      }]
    });
  } catch (error) {
    logger.error('Failed to create temp voice channel', { error });
    return;
  }

  void setTempVoice(channel.id, voiceState.member.id);

  try {
    await voiceState.member.voice.setChannel(channel.id);
    return;
  } catch (error) {
    logger.error('Failed to move member to temp voice channel', { error });
  }

  try {
    await channel.delete();
  } catch (error) {
    logger.error('Failed to delete temp voice channel', { error });
    return;
  }

  void deleteTempVoiceEntry(channel.id);
}
