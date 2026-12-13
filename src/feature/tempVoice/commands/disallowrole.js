import { logger } from '../../../shared/logger.js';
import { checkTempVoiceOwnership } from '../cache.js';
import { EmbedBuilder } from 'discord.js';

export async function disallowrole(message, args) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  const targetId = args[0]?.replace(/<@&>/g, '');
  if (!targetId || !/^\d{17,20}$/.test(targetId)) {
    await message.reply({ embeds: [
      new EmbedBuilder()
        .setDescription([
          '> **Cách dùng:** `och {dar/disallowrole} {@role/id}`',
          '- Ví dụ:',
          '> `och dar 1539212321786699836`',
          '> `och disallowrole` <@1539212321786699836>',
          '> Các thành viên của <@&1539212321786699836> sẽ không thể nhìn thấy và tham gia phòng.'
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
      ViewChannel: false,
      Connect: false,
      SendMessages: false,
      SendMessagesInThreads: false,
    })
  } catch (error) {
    logger.error('Failed to disallow role to temp voice', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription(`> Đã cấm <@&${targetId}> khỏi phòng.`)
      .setColor(0x5CFF5C)
  ], allowedMentions: {
    parse: [],
    repliedUser: true
  }}).catch(error => logger.error('Failed to send message', { error }));
}
