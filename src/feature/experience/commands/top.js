import { logger } from '../../../shared/logger.js';
import { getLeaderboard } from '../repository.js';
import {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from 'discord.js';

export async function top(message) {
  let lastSelected = 'chat';

  const getEmbed = async category => {
    const leaderboard = await getLeaderboard(category);

    const embed = new EmbedBuilder()
      .setColor(0x6495ED)
      .setTitle(
        category === 'chat'
          ? 'Chat Leaderboard'
          : 'Voice Leaderboard'
      );

    if (!leaderboard || !Object.keys(leaderboard).length)
      return embed.setDescription('No leaderboard data available.');

    const entries = Object.entries(leaderboard)
      .sort(([, a], [, b]) => Number(b) - Number(a));

    return embed.setDescription(
      entries.map(([userId, xp], index) =>
        `**${index + 1}.** <@${userId}> • ${Number(xp).toLocaleString()}`
      ).join('\n')
    );
  };

  const getButtons = () => new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('chat')
      .setLabel(String.fromCodePoint(128172))
      .setStyle(
        lastSelected === 'chat'
          ? ButtonStyle.Primary
          : ButtonStyle.Secondary
      ),
    new ButtonBuilder()
      .setCustomId('voice')
      .setLabel(String.fromCodePoint(128266))
      .setStyle(
        lastSelected === 'voice'
          ? ButtonStyle.Primary
          : ButtonStyle.Secondary
      )
  );

  const reply = await message.reply({
    embeds: [await getEmbed(lastSelected)],
    components: [getButtons()]
  }).catch(error => {
    logger.error('Failed to send leaderboard:', { error });
  });

  if (!reply)
    return;

  const collector = reply.createMessageComponentCollector({
    time: 60_000
  });

  collector.on('collect', async interaction => {
    if (interaction.user.id !== message.author.id)
      return interaction.reply({
        content: 'This leaderboard viewer is not yours.',
        ephemeral: true
      });

    lastSelected = interaction.customId;

    await interaction.deferUpdate().catch(error => {
      logger.error('Failed to acknowledge leaderboard interaction:', { error });
    });

    if (interaction.deferred) {
      await reply.edit({
        embeds: [await getEmbed(lastSelected)],
        components: [getButtons()]
      }).catch(error => {
        logger.error('Failed to update leaderboard:', { error });
      });
    }
  });

  collector.on('end', () => {
    void reply.edit({
      components: []
    }).catch(() => {});
  });
}
