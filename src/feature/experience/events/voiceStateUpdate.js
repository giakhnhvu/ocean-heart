import { addExpEntry } from '../repository.js';

export function handleExpVoiceStateUpdate(voiceState) {
  addExpEntry('voice', voiceState.member.id);
}
