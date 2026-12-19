import { logger } from '../../../shared/logger.js';
import { postgresPool } from '../../../database/postgres.js'
import { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

export async function top(message, args) {
  let lastSelected = 'chat';

  const getEmbed = async () => {
    const leaderboard = [];

    const result = await postgresPool.query(`
      SELECT user_id, ${lastSelected}
      FROM stats
      ORDER BY ${lastSelected} DESC
      LIMIT 10;
    `).catch(error => {
      logger.error('Failed to get leaderboard from Postgres:', { error });
      return null;
    });



    const embed = new EmbedBuilder()
      .setColor(0x6495ED);
    return embed;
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
    embeds: [getEmbed()],
    components: [getButtons()]
  }).catch(error => logger.error('Failed to send message:', { error }));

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

    await interaction.update({
      embeds: [getEmbed()],
      components: [getButtons()]
    }).catch(error =>
      logger.error('Failed to update interaction:', { error })
    );
  });

  collector.on('end', () =>
    reply.edit({
      components: []
    }).catch(() => {})
  )
}
