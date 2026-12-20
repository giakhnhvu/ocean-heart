import { addExpEntry } from '../repository.js';

export function handleExpVoiceStateUpdate(voiceState) {
  if (voiceState.member.user.bot) return;
  addExpEntry(voiceState.member.id, 'voice');
}
