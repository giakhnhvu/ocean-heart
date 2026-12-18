import { logger } from '../../../shared/logger.js';
import { getTempVoice } from "../cache.js";
import { ChannelType, EmbedBuilder, PermissionFlagsBits } from 'discord.js';

export async function info(message) {
  const channel = message.channel.type === ChannelType.GuildVoice
    ? message.channel
    : message.member.voice.channel;

  if (!channel)
    return await message.reply({ embeds: [
      new EmbedBuilder()
        .setDescription('> Bạn cần ở trong phòng tự tạo để có thể sử dụng lệnh')
        .setColor(0xFFFF5C)
    ]}).catch(error => logger.error('Failed to send message', { error }));

  const ownerId = await getTempVoice(channel.id);

  if (!ownerId)
    return await message.reply({
      embeds: [
        new EmbedBuilder()
          .setDescription('> Bạn cần ở trong phòng tự tạo để có thể sử dụng lệnh')
          .setColor(0xFFFF5C)
      ]
    }).catch(error => logger.error('Failed to send message', {error}));

  const everyone = channel.permissionOverwrites.cache.get(message.guild.id);
  const hidden = everyone?.deny.has(PermissionFlagsBits.ViewChannel) ?? false;
  const locked = [
    PermissionFlagsBits.Connect,
    PermissionFlagsBits.SendMessages,
    PermissionFlagsBits.SendMessagesInThreads
  ].some(permission => everyone?.deny.has(permission));

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription([
        '## **Thông tin phòng**',
        `> **Chủ phòng:** <@${ownerId}>`,
        `> **Trạng thái:** ${hidden ? 'Ẩn' : 'Hiện'}/${locked ? 'Khóa' : 'Mở'}`,
        `> **Tạo cách đây:** <t:${Math.floor(channel.createdTimestamp / 1000)}>`
      ].join('\n'))
      .setColor(0x6495ED)
  ]}).catch(error => logger.error('Failed to send message', { error }));
}
