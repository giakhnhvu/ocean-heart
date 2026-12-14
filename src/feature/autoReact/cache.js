const reactions = new Map();

export function setReactEntry(channelId, reaction) {
  reactions.set(channelId, reaction);
}

export function removeReactEntry(channelId) {
  reactions.delete(channelId);
}

export function getReaction(channelId) {
  return reactions.get(channelId);
}
