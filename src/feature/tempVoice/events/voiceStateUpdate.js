import { createTempVoice } from '../createTempVoice.js';
import { deleteTempVoice } from '..//deleteTempVoice.js';

export async function handleTempVoiceVoiceStateUpdate(oldState, newState) {
  if (oldState.member.user.bot) return;
  if (newState.channel?.id === oldState.channel?.id) return;

  if (newState.channel?.id)
    await createTempVoice(newState);

  if (oldState.channel?.id)
    await deleteTempVoice(oldState);
}
