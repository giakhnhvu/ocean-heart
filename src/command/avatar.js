import { logger } from '../shared/logger.js';
import {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';

export async function avatar(message, args) {
  const targetId = args[0]?.replace(/[<@!>]/g, '');

  const member = targetId
    ? message.guild.members.cache.get(targetId)
    : message.member;

  let user = member?.user ?? (
    targetId
      ? await message.client.users.fetch(targetId)
        .catch(error => logger.error('Failed to fetch user:', { error }))
      : message.author
  );

  if (!user) return;

  let serverAvatar = Boolean(member?.avatar);
  let showBanner = false;

  const getEmbed = () => {
    let image = null;

    if (showBanner) {
      image = user.bannerURL({ size: 4096, extension: 'png' });
    } else if (serverAvatar && member?.avatar) {
      image = member.displayAvatarURL({ size: 4096, extension: 'png' });
    } else if (user.avatar) {
      image = user.displayAvatarURL({ size: 4096, extension: 'png' });
    }

    const embed = new EmbedBuilder()
      .setColor(0x6495ED);

    if (image)
      embed.setImage(image);

    return embed;
  };

  const getButtons = () => new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('avatar_type')
      .setLabel(serverAvatar ? 'Server Avatar' : 'Global Avatar')
      .setStyle(serverAvatar
        ? ButtonStyle.Primary
        : ButtonStyle.Secondary)
      .setDisabled(!member?.avatar || showBanner),
    new ButtonBuilder()
      .setCustomId('image_type')
      .setLabel(showBanner ? 'Banner' : 'Avatar')
      .setStyle(showBanner
        ? ButtonStyle.Primary
        : ButtonStyle.Secondary)
      .setDisabled(showBanner ? !user.banner : false)
  );

  const reply = await message.reply({
    embeds: [getEmbed()],
    components: [getButtons()],
    allowedMentions: {
      parse: [],
      repliedUser: true
    }
  }).catch(error => {
    logger.error('Failed to send message', { error });
    return null;
  });

  if (!reply) return;

  const collector = reply.createMessageComponentCollector({
    time: 120_000
  });

  collector.on('collect', async interaction => {
    if (interaction.user.id !== message.author.id) {
      return interaction.reply({
        content: 'This avatar viewer is not yours.',
        ephemeral: true
      });
    }

    if (interaction.customId === 'avatar_type') {
      serverAvatar = !serverAvatar;
    }

    if (interaction.customId === 'image_type') {
      if (!user.banner) {
        user = await message.client.users.fetch(user.id, {
          force: true
        }).catch(() => user);
      }

      showBanner = !showBanner;
    }

    await interaction.update({
      embeds: [getEmbed()],
      components: [getButtons()]
    }).catch(error => logger.error('Failed to update avatar', { error }));
  });

  collector.on('end', () => {
    reply.edit({
      components: []
    }).catch(() => {});
  });
}
