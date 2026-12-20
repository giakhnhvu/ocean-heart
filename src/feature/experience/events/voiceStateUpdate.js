import { addExpEntry } from '../repository.js';

export function handleExpVoiceStateUpdate(voiceState) {
  addExpEntry(voiceState.member.id, 'voice');
}
