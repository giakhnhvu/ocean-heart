import { handleTempVoiceGuildCreate } from '../../feature/tempVoice/events/guildCreate.js';

export async function guildCreate(guild) {
  await handleTempVoiceGuildCreate(guild);
}
