import { addExpEntry } from '../repository.js';

export function expVSU(voiceState) {
  if (voiceState.member.user.bot) return;
  addExpEntry(voiceState.member.id, 'voice');
}
