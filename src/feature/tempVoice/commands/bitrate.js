import { logger } from '../../../shared/logger.js';
import { checkTempVoiceOwnership } from '../repository.js';
import { EmbedBuilder } from 'discord.js';

export async function bitrate(message, prefix, args) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  const newBitrate = Number(args[0]);
  if (isNaN(newBitrate) || newBitrate < 8 || newBitrate > 384) {
    await message.reply({ embeds: [
      new EmbedBuilder()
        .setDescription([
          `> **Cách dùng:** \`${prefix} {b/bitrate} {tốc độ}\``,
          '- Ví dụ:',
          `> \`${prefix} b 64\``,
          `> \`${prefix} bitrate 64\``,
          '> Bitrate phòng sẽ được đổi thành **64** kbps.',
          '- Lưu ý:',
          '> Bitrate phòng chỉ được phép đặt trong khoảng 8-384 kbps.'
        ].join('\n'))
        .setColor(0xFFFF5C)
    ]}).catch(error => logger.error('Failed to send message', { error }));
    return;
  }

  try {
    await tempVoice.setBitrate(1000 * newBitrate);
  } catch (error) {
    logger.error('Failed to set temp voice bitrate', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription(`> Đã đổi bitrate thành: **${newBitrate}** kbps.`)
      .setColor(0x5CFF5C)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
