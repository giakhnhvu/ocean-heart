import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership,
  setVoicePref
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function limit(message, args) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  const newLimit = Number(args[0]);
  if (isNaN(newLimit) || newLimit < 0 || newLimit > 99) {
    await message.reply({ embeds: [
        new EmbedBuilder()
          .setDescription([
            '> **Cách dùng:** `och {l/limit} {giới hạn}`',
            '- Ví dụ:',
            '> `och l 20`',
            '> `och limit 20`',
            '> Giới hạn phòng sẽ được đổi thành 20 người.',
            '- Lưu ý:',
            '> Giới hạn phòng chỉ được phép nằm trong khoảng từ 0 đến 99.'
          ].join('\n'))
          .setColor(0xFFFF5C)
      ]}).catch(error => logger.error('Failed to send message', { error }));
    return;
  }

  await setVoicePref(message.member.id, { limit: newLimit });

  try {
    await tempVoice.setUserLimit(newLimit);
  } catch (error) {
    logger.error('Failed to set temp voice limit', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription(`> Đã đổi giới hạn phòng thành: **${newLimit}**`)
      .setColor(0x5CFF5C)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
