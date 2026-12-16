import { logger } from '../shared/logger.js';
import { EmbedBuilder } from 'discord.js';

export async function avatar(message, args) {
  const targetId = args[0]?.replace(/[<@!>]/g, '');
  let avatar = null;

  if (targetId) {
    const member = message.guild.members.cache.get(targetId);

    if (member?.avatar) {
      avatar = member.displayAvatarURL({ size: 4096, extension: 'png' });
    } else {
      const user = member?.user ?? await message.client.users.fetch(targetId)
        .catch(error =>
          logger.error('Failed to fetch user avatar', { error })
        );

      if (user?.avatar)
        avatar = user.displayAvatarURL({ size: 4096, extension: 'png' });
    }
  } else {
    const member = message.member;
    const user = message.author;

    if (member?.avatar) {
      avatar = member.displayAvatarURL({ size: 4096, extension: 'png' });
    } else if (user.avatar) {
      avatar = user.displayAvatarURL({ size: 4096, extension: 'png' });
    }
  }

  const embed = new EmbedBuilder()
    .setColor(0x6495ED);

  if (avatar) embed.setImage(avatar);

  await message.reply({
    embeds: [embed],
    allowedMentions: {
      parse: [],
      repliedUser: true
    }
  }).catch(error => logger.error('Failed to send message', { error }));
}