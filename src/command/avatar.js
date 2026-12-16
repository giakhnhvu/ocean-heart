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

  let avatarType = 'global';
  let imageType = 'avatar';
  let lastSelected = 'image_type';

  const getImage = () => {
    if (imageType === 'banner') {
      if (avatarType === 'server' && member?.banner) {
        return member.bannerURL({
          size: 4096,
          extension: 'png'
        });
      }

      return user.bannerURL({
        size: 4096,
        extension: 'png'
      });
    }

    if (avatarType === 'server' && member?.avatar) {
      return member.displayAvatarURL({
        size: 4096,
        extension: 'png'
      });
    }

    return user.avatar
      ? user.displayAvatarURL({
        size: 4096,
        extension: 'png'
      })
      : null;
  };

  const getEmbed = () => {
    const embed = new EmbedBuilder()
      .setColor(0x6495ED);

    const image = getImage();
    if (image) embed.setImage(image);

    return embed;
  };

  const getButtons = () => new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('avatar_type')
      .setLabel(avatarType === 'global' ? 'Global' : 'Server')
      .setStyle(
        lastSelected === 'avatar_type'
          ? ButtonStyle.Primary
          : ButtonStyle.Secondary
      )
      .setDisabled(!member?.avatar),

    new ButtonBuilder()
      .setCustomId('image_type')
      .setLabel(imageType === 'avatar' ? 'Avatar' : 'Banner')
      .setStyle(
        lastSelected === 'image_type'
          ? ButtonStyle.Primary
          : ButtonStyle.Secondary
      )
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
      avatarType = avatarType === 'global' ? 'server' : 'global';
    }

    if (interaction.customId === 'image_type') {
      if (!user.banner) {
        user = await message.client.users.fetch(user.id, {
          force: true
        }).catch(error => {
          logger.error('Failed to fetch user banner:', { error });
          return user;
        });
      }

      imageType = imageType === 'avatar' ? 'banner' : 'avatar';
    }

    lastSelected = interaction.customId;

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
