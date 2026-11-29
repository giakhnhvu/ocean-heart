const voiceStates = new Map();
const occupied = new Map();

/**
 * @param {string} userId
 */
export function getVoiceState(userId) {
  return voiceStates.has(userId) ? { ...voiceStates.get(userId) } : {};
}

/**
 * @param {Object<string|boolean>} voiceState
 */
export function updateVoiceState(voiceState) {
  const oldVoiceState = getVoiceState(voiceState.userId);

  if (voiceState.channelId) {
    voiceStates.set(voiceState.userId, {
      channelId: voiceState.channelId,
      mute: voiceState.mute,
      deaf: voiceState.deaf
    });

    if (!occupied.has(voiceState.channelId))
      occupied.set(voiceState.channelId, new Set());

    occupied.get(voiceState.channelId).add(voiceState.userId);
  } else {
    voiceStates.delete(voiceState.userId);
  }

  if (oldVoiceState.channelId) {
    const participants = occupied.get(oldVoiceState.channelId);
    if (oldVoiceState.channelId !== voiceState.channelId)
      participants.delete(voiceState.userId);

    if (!participants.size)
      occupied.delete(oldVoiceState.channelId);
  }
}

/**
 * @return {void}
 */
export function cleanVoiceStates() {
  voiceStates.clear();
  occupied.clear();
}

/**
 * @param {string} channelId
 * @return {Set<string>}
 */
export function getParticipants(channelId) {
  return new Set(occupied.has(channelId) ? occupied.get(channelId) : []);
}
