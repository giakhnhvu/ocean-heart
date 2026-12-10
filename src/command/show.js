import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership,
  setTempVoiceState,
  setVoicePref
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function show(message) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  await Promise.all([
    setTempVoiceState(message.channel.id, { hidden: false }),
    setVoicePref(message.member.id, { hidden: false })
  ]);

  try {
    await tempVoice.permissionOverwrites.edit(message.guild.id, {
      ViewChannel: null
    })
  } catch (error) {
    logger.error('Failed to show temp voice', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription('> Đã hiện phòng với mọi người.')
      .setColor(0x5CFF5C)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
