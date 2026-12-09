import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership,
  setTempVoiceState
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function lock(message) {
  const isTempVoiceOwner = await checkTempVoiceOwnership(message);
  if (!isTempVoiceOwner) return;

  await setTempVoiceState(message, { locked: true });

  try {
    await message.channel.permissionOverwrites.edit(message.guild.id, {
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
      .setColor(0x00ff00)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
