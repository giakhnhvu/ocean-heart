import { handleTempVoiceVoiceStateUpdate } from '../../feature/tempVoice/events/voiceStateUpdate.js'

export async function voiceStateUpdate(oldState, newState) {
  await handleTempVoiceVoiceStateUpdate(oldState, newState);
}
