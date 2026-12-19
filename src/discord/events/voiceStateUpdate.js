import { handleExpVoiceStateUpdate } from '../../feature/experience/events/voiceStateUpdate.js';
import { handleTempVoiceVoiceStateUpdate } from '../../feature/tempVoice/events/voiceStateUpdate.js'

export async function voiceStateUpdate(oldState, newState) {
  // unstable, don't uncomment it
  // handleExpVoiceStateUpdate(newState);
  await handleTempVoiceVoiceStateUpdate(oldState, newState);
}
