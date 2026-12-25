import { expGC } from '../../feature/experience/events/guildCreate.js';
import { tempVoiceGC } from '../../feature/tempVoice/events/guildCreate.js';

export async function guildCreate(guild) {
  expGC(guild);
  void tempVoiceGC(guild);
}
