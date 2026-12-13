import { tempVoice } from '../../feature/tempVoice/events/guildCreate.js';

export async function guildCreate(guild) {
  await tempVoice(guild);
}
