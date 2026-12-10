import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership,
  setTempVoiceState,
  setVoicePref
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function unlock(message) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  await Promise.all([
    setTempVoiceState(message.channel.id, { locked: false }),
    setVoicePref(message.member.id, { locked: false })
  ]);

  try {
    await tempVoice.permissionOverwrites.edit(message.guild.id, {
      Connect: null,
      SendMessages: null,
      SendMessagesInThreads: null
    })
  } catch (error) {
    logger.error('Failed to hide temp voice', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription('> Đã mở khóa phòng với mọi người.')
      .setColor(0x5CFF5C)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
