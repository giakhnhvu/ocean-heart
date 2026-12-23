import { logger } from '../shared/logger.js';
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder
} from 'discord.js';

const imageOptions = { extension: 'png', size: 4096 };

/**
 * @param {import('discord.js').Message} message
 * @param {string[]} args
 */
export async function avatar(message, args) {
  const targetId = args[0]?.replace(/[<@!>]/g, '');

  let member = targetId
    ? message.guild.members.cache.get(targetId)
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

  if (!user)
    return;

  let profileType = 'global';
  let assetType = 'avatar';

  const getImage = () => {
    if (profileType === 'server' && member) {
      return assetType === 'banner'
        ? member.bannerURL(imageOptions) ?? user.bannerURL(imageOptions)
        : member.avatarURL(imageOptions) ?? user.avatarURL(imageOptions);
    }

    return assetType === 'banner'
      ? user.bannerURL(imageOptions)
      : user.avatarURL(imageOptions);
  };

  const getEmbed = () => {
    const embed = new EmbedBuilder()
      .setColor(0x6495ED);

    const image = getImage();
    if (image)
      embed.setImage(image);

    return embed;
  };

  const getButtons = () => new ActionRowBuilder({
    components: [
      new ButtonBuilder()
        .setCustomId('avatar_type')
        .setLabel(
          profileType === 'global'
            ? 'Global'
            : 'Server'
        )
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('image_type')
        .setLabel(
          assetType === 'avatar'
            ? 'Avatar'
            : 'Banner'
        )
        .setStyle(ButtonStyle.Secondary)
    ]
  });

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

    if (interaction.customId === 'avatar_type')
      profileType = profileType === 'global'
        ? 'server'
        : 'global';

    if (interaction.customId === 'image_type') {
      assetType = assetType === 'avatar'
        ? 'banner'
        : 'avatar';

      if (assetType === 'banner') {
        if (profileType === 'server' && member) {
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

    await interaction.update({
      embeds: [getEmbed()],
      components: [getButtons()]
    }).catch(error =>
      logger.error('Failed to avatar viewer:', { error })
    );
  });
}