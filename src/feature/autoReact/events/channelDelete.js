import { removeReaction } from '../cache.js';

export function autoReact(channel) {
  removeReaction(channel.id);
}
