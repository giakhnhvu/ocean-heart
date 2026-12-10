import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership,
  setTempVoiceState,
  setVoicePref
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function lock(message) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  await Promise.all([
    setTempVoiceState(message.channel.id, { locked: true }),
    setVoicePref(message.member.id, { locked: true })
  ]);

  try {
    await tempVoice.permissionOverwrites.edit(message.guild.id, {
      Connect: false,
      SendMessages: false,
      SendMessagesInThreads: false
    })
  } catch (error) {
    logger.error('Failed to lock temp voice', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription('> Đã khóa phòng với mọi người.')
      .setColor(0x5CFF5C)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
