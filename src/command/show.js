import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership,
  setTempVoiceState
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function show(message) {
  const isTempVoiceOwner = await checkTempVoiceOwnership(message);
  if (!isTempVoiceOwner) return;

  await setTempVoiceState(message, { hidden: false });

  try {
    await message.channel.permissionOverwrites.edit(message.guild.id, {
      ViewChannel: null
    })
  } catch (error) {
    logger.error('Failed to show temp voice', { error });
    return;
  }

  await message.reply({ embeds: [
      new EmbedBuilder()
        .setDescription('> Đã hiện phòng với mọi người.')
        .setColor(0x00ff00)
    ]}).catch(error => logger.error('Failed to send message', { error }));
}
