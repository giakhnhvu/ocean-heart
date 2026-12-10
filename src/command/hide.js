import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership,
  setTempVoiceState,
  setVoicePref
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function hide(message) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  await Promise.all([
    setTempVoiceState(message.channel.id, { hidden: true }),
    setVoicePref(message.member.id, { hidden: true })
  ]);

  try {
    await tempVoice.permissionOverwrites.edit(message.guild.id, {
      ViewChannel: false
    })
  } catch (error) {
    logger.error('Failed to hide temp voice', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription('> Đã ẩn phòng với mọi người.')
      .setColor(0x5CFF5C)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
