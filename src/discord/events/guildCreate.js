import { ExpGuildCreate } from '../../feature/experience/events/guildCreate.js';
import { handleTempVoiceGuildCreate } from '../../feature/tempVoice/events/guildCreate.js';

export async function guildCreate(guild) {
  ExpGuildCreate(guild);
  void handleTempVoiceGuildCreate(guild);
}
