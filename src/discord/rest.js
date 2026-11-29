import { REST } from '@discordjs/rest';
import { Routes } from 'discord-api-types/v10';

export const rest = new REST()
  .setToken(process.env.TOKEN);

/**
 * @param {string} guildId
 * @param {Object<any>} body
 * @param {string} reason
 * @return {Promise<channel>}
 */
export async function createChannel(guildId, body, reason) {
  return await rest.post(
    Routes.guildChannels(guildId),
    { body, reason }
  );
}

/**
 * @param {string} channelId
 * @param {string} reason
 * @return {Promise<void>}
 */
export async function deleteChannel(channelId, reason) {
  return await rest.delete(
    Routes.channel(channelId),
    { reason }
  );
}

async function editMember(guildId, memberId, body, reason) {
  return await rest.patch(
    Routes.guildMember(guildId, memberId),
    { body, reason }
  );
}

/**
 * @param {string} guildId
 * @param {string} memberId
 * @param {string|null} channelId
 * @param {string} reason
 * @return {Promise<void>}
 */
export async function moveMember(guildId, memberId, channelId, reason) {
  return await editMember(guildId, memberId, {
    channel_id: channelId
  }, reason);
}
