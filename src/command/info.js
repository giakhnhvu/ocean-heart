import { logger } from '../common/logger.js';
import { getTempVoiceStates } from "../feature/tempVoice/cache.js";
import { ChannelType, EmbedBuilder } from 'discord.js';

export async function info(message) {
  const channel = message.channel.type === ChannelType.GuildVoice
    ? message.channel
    : message.member.voice.channel;

  const tempVoice = await getTempVoiceStates(channel.id);
  if (!tempVoice['ownerId']) {
    await message.reply({ embeds: [
      new EmbedBuilder()
        .setDescription('> Bạn cần ở trong phòng tự tạo để có thể sử dụng lệnh')
        .setColor(0xFFFF5C)
    ]}).catch(error => logger.error('Failed to send message', { error }));
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription([
        '# **Thông tin phòng**',
        `> **Chủ phòng:** <@${tempVoice['ownerId']}>`,
        `> **Trạng thái:** ${tempVoice['hidden'] === 'true' ? 'Ẩn' : 'Hiện'}/${tempVoice['locked'] === 'true' ? 'Khóa' : 'Mở'}`,
        `> **Tạo cách đây:** <t:${Math.floor(channel['createdAt'].getTime() / 1000)}>`
      ].join('\n'))
      .setColor(0x6495ED)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
