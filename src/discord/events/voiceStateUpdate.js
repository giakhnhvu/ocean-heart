import { expVSU } from '../../feature/experience/events/voiceStateUpdate.js';
import { tempVoiceVSU } from '../../feature/tempVoice/events/voiceStateUpdate.js'

export async function voiceStateUpdate(oldState, newState) {
  expVSU(newState);
  await tempVoiceVSU(oldState, newState);
}
