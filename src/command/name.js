import { logger } from '../common/logger.js';
import {
  checkTempVoiceOwnership
} from '../feature/tempVoice/cache.js';
import { EmbedBuilder } from 'discord.js';

export async function name(message, args) {
  const isTempVoiceOwner = await checkTempVoiceOwnership(message);
  if (!isTempVoiceOwner) return;

  const newName = args.join(' ');
  if (newName.length === 0 || newName.length > 100) {
    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setDescription([
            '> **Cách dùng:** `och {n/name} {tên phòng}`',
            '- Ví dụ:',
            '> `och n Phòng học 101`',
            '> `och name Phòng học 101`',
            '> Tên phòng sẽ được đổi thành **Phòng học 101**.',
            '- Lưu ý:',
            '> Tên phòng chỉ được phép chứa tối đa __100 ký tự__.',
            '> Tên phòng chỉ được phép đổi tối đa __2 lần mỗi 10 phút__.'
          ].join('\n'))
          .setColor(0xffff00)
      ]
    });
    return;
  }

  try {
    await message.member.voice.channel.setName(newName);
  } catch (error) {
    logger.error('Failed to set channel name', { error });
    return;
  }

  try {
    await message.reply({
      embeds: [
        new EmbedBuilder()
          .setDescription(`> Đã đổi tên phòng thành: **${newName}**.`)
          .setColor(0x00ff00)
      ]
    });
  } catch (error) {
    logger.error('Failed to send message', { error });
  }
}
