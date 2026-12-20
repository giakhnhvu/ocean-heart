import { logger } from '../shared/logger.js';
import {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';

export async function avatar(message, args) {
  const targetId = args[0]?.replace(/[<@!>]/g, '');

  let member = targetId
    ? message.guild?.members.cache.get(targetId)
    : message.member;

  if (targetId && message.guild && !member) {
    member = await message.guild.members.fetch(targetId)
      .catch(error => {
        logger.error('Failed to fetch member:', { error });
        return null;
      });
  }

  let user = member?.user ?? (
    targetId
      ? await message.client.users.fetch(targetId)
        .catch(error => {
          logger.error('Failed to fetch user:', { error });
          return null;
        })
      : message.author
  );

  if (!user) return;

  let avatarType = 'global';
  let imageType = 'avatar';
  let lastSelected = null;

  const getImage = () => {
    if (avatarType === 'server' && member) {
      return imageType === 'banner'
        ? member.bannerURL({ size: 4096, extension: 'png' })
        ?? user.bannerURL({ size: 4096, extension: 'png' })
        : member.avatarURL({ size: 4096, extension: 'png' })
        ?? user.avatarURL({ size: 4096, extension: 'png' });
    }

    return imageType === 'banner'
      ? user.bannerURL({ size: 4096, extension: 'png' })
      : user.avatarURL({ size: 4096, extension: 'png' });
  };

  const getEmbed = () => {
    const embed = new EmbedBuilder()
      .setColor(0x6495ED);

    const image = getImage();
    if (image)
      embed.setImage(image);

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
      ),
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
    logger.error('Failed to send message:', { error });
    return null;
  });

  if (!reply) return;

  const collector = reply.createMessageComponentCollector({
    time: 60_000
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
      imageType = imageType === 'avatar' ? 'banner' : 'avatar';

      if (imageType === 'banner') {
        if (avatarType === 'server' && member) {
          member = await member.fetch(true).catch(error => {
            logger.error('Failed to fetch member banner:', { error });
            return member;
          });

          user = member.user;
        }

        user = await user.fetch(true).catch(error => {
          logger.error('Failed to fetch user banner:', { error });
          return user;
        });
      }
    }

    lastSelected = interaction.customId;

    await interaction.update({
      embeds: [getEmbed()],
      components: [getButtons()]
    }).catch(error => {
      logger.error('Failed to update interaction:', { error });
    });
  });

  collector.on('end', () => {
    void reply.edit({
      components: []
    }).catch(() => {});
  });
}
