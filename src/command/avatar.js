import { logger } from '../shared/logger.js';
import { EmbedBuilder } from 'discord.js';

export async function avatar(message, args) {
  const targetId = args[0]?.replace(/<@!?|>/g, '');

  const member = targetId
    ? message.guild.members.cache.get(targetId)
    : message.member;
  const user = targetId
    ? message.guild.members.cache.get(targetId)
    : message.user;

  const avatar = member?.avatar
    ? member.displayAvatarURL({ size: 4096, extension: "png" })
    : user.displayAvatarURL({ size: 4096, extension: "png" });

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setImage(avatar)
      .setColor(0xFFFF5C)
  ], allowedMentions: {
    parse: [],
    repliedUser: true
  }}).catch(error => logger.error('Failed to send message', { error }));
}
