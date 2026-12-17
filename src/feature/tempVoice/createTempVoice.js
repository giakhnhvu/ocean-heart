import { logger } from '../../shared/logger.js';
import {
  getTriggerVoiceEntry,
  getVoicePrefs,
  setTempVoiceState,
  deleteTempVoiceEntry
} from './cache.js';
import {
  ChannelType,
  PermissionFlagsBits
} from "discord-api-types/v10";

export async function createTempVoice(voiceState) {
  const triggerVoiceEntry = getTriggerVoiceEntry(voiceState.channel?.id);
  if (!triggerVoiceEntry) return;

  const voicePref = await getVoicePrefs(voiceState.member.id);

  let channel;
  try {
    channel = await voiceState.guild.channels.create({
      name: voicePref['name'] || voiceState.member.displayName,
      type: ChannelType.GuildVoice,
      parent: triggerVoiceEntry,
      permissionOverwrites: [{
        id: voiceState.guild.id,
        deny: (
          voicePref['hidden']
            ? PermissionFlagsBits.ViewChannel
            : 0n
        ) | (
          voicePref['locked']
            ? (
              PermissionFlagsBits.Connect |
              PermissionFlagsBits.SendMessages |
              PermissionFlagsBits.SendMessagesInThreads
            ) : 0n
        ),
      }, {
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

  await setTempVoiceState(channel.id, {
    ownerId: voiceState.member.id,
    hidden: voicePref['hidden'] === 'true',
    locked: voicePref['locked'] === 'true'
  });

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

  await deleteTempVoiceEntry(channel.id);
}
