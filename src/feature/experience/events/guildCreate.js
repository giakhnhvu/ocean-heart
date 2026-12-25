import { addExpEntry } from '../repository.js';

export function expGC(guild) {
  for (const voiceState of guild.voiceStates) {
    if (voiceState.member.user.bot) continue;
    addExpEntry(voiceState.user_id, 'voice');
  }
}
