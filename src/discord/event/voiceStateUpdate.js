import { getVoiceState, updateVoiceState } from '../../service/voiceState.js';
import { createTempVoice, deleteTempVoice } from '../../feature/tempVoice.js';

/**
 * @param {Object<any>} data
 */
export async function voiceStateUpdate(data) {
  if (data.member.user.bot) return;

  const oldVoiceState = getVoiceState(data.user_id);
  const voiceState = {
    userId: data.user_id,
    channelId: data.channel_id,
    mute: data.mute || data.self_mute,
    deaf: data.deaf || data.self_deaf
  };

  updateVoiceState(voiceState);

  if (voiceState.channelId)
    await createTempVoice(data);

  if (oldVoiceState.channelId)
    await deleteTempVoice(oldVoiceState.channelId);
}
