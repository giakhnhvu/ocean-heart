import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership,
  setTempVoiceState
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function unlock(message) {
  const isTempVoiceOwner = await checkTempVoiceOwnership(message);
  if (!isTempVoiceOwner) return;

  await setTempVoiceState(message, { locked: false });

  try {
    await message.channel.permissionOverwrites.edit(message.guild.id, {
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
      .setColor(0x00ff00)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
