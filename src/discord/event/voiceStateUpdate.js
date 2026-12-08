import { createTempVoice } from '../../feature/tempVoice/createTempVoice.js';
import { deleteTempVoice } from '../../feature/tempVoice/deleteTempVoice.js';

export async function voiceStateUpdate(oldState, newState) {
  if (oldState.member.user.bot) return;
  if (newState.channel?.id === oldState.channel?.id) return;

  if (newState.channel?.id)
    await createTempVoice(newState);

  if (oldState.channel?.id)
    await deleteTempVoice(oldState);
}
