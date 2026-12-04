import { createTempVoice, deleteTempVoice } from '../../feature/tempVoice.js';

export async function voiceStateUpdate(oldState, newState) {
  if (oldState.member.user.bot) return;
  if (newState.channelId === oldState.channelId) return;

  if (newState.channelId)
    await createTempVoice(newState);

  if (oldState.channelId)
    await deleteTempVoice(oldState);
}
