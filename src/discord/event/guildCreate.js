import { cleanTempVoice } from '../../feature/tempVoice.js';
import { cleanVoiceStates, updateVoiceState } from '../../cache/voiceState.js';

/**
 * @param {Object<any>} data
 */
export async function guildCreate(data) {
  cleanTempVoice(data.channels);
  cleanVoiceStates();

  const bots = new Set();
  for (const member of data.members)
    if (member.user.bot)
      bots.add(member.user.id);

  for (const voiceState of data.voice_states) {
    if (bots.has(voiceState.user_id)) continue;

    updateVoiceState({
      userId: voiceState.user_id,
      channelId: voiceState.channel_id,
      mute: voiceState.mute || voiceState.self_mute,
      deaf: voiceState.deaf || voiceState.self_deaf
    });
  }
}
