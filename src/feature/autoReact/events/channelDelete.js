import { removeReactEntry } from '../cache.js';

export function autoReactCD(channel) {
  removeReactEntry(channel.id);
}
