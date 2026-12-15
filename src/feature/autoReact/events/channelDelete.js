import { removeReactEntry } from '../cache.js';

export function handleAutoReactChannelDelete(channel) {
  removeReactEntry(channel.id);
}
