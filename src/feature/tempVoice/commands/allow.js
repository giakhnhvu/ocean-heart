import { logger } from '../../../shared/logger.js';
import { checkTempVoiceOwnership } from '../cache.js';
import { EmbedBuilder } from 'discord.js';

export async function allow(message, args) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  const targetId = args[0]?.replace(/<@!?|>/g, '');
  if (!targetId || !/^\d{17,20}$/.test(targetId)) {
    await message.reply({ embeds: [
      new EmbedBuilder()
        .setDescription([
          '> **Cách dùng:** `och {a/allow} {@user/id}`',
          '- Ví dụ:',
          '> `och a 1513994973325033633`',
          '> `och allow` <@1513994973325033633>',
          '> Thành viên <@1513994973325033633> sẽ có thể nhìn thấy và tham gia phòng.'
        ].join('\n'))
        .setColor(0xFFFF5C)
    ], allowedMentions: {
      parse: [],
      repliedUser: true
    }}).catch(error => logger.error('Failed to send message', { error }));
    return
  }

  try {
    await tempVoice.permissionOverwrites.edit(targetId, {
      ViewChannel: true,
      Connect: true,
      SendMessages: true,
      SendMessagesInThreads: true,
    })
  } catch (error) {
    logger.error('Failed to allow user to temp voice', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription(`> Đã cho phép <@${targetId}> vào phòng.`)
      .setColor(0x5CFF5C)
  ], allowedMentions: {
    parse: [],
    repliedUser: true
  }}).catch(error => logger.error('Failed to send message', { error }));
}
