const reactions = new Map();

export function addReaction(channelId, reaction) {
  reactions.set(channelId, reaction);
}

export function removeReaction(channelId) {
  reactions.delete(channelId);
}

export function getReaction(channelId) {
  return reactions.get(channelId);
}
