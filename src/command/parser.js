import { bitrate } from "./bitrate.js";
import { name } from './name.js';

const prefixes = new Set();

export function addPrefix(prefix) {
  prefixes.add(prefix?.toLowerCase());
}

export function deletePrefix(prefix) {
  prefixes.delete(prefix);
}

export async function parser(message) {
  if (!prefixes.size) return;
  if (message.author.bot) return;

  const [ prefix, command, ...args ] = message.content.trim().split(/\s+/);
  if (!prefix) return;

  if (!prefixes.has(prefix.toLowerCase())) return;
  if (!command) return;

  switch (command.toLowerCase()) {
    case 'b':
    case 'bitrate':
      await bitrate(message, args);
      break;

    case 'n':
    case 'name':
      await name(message, args);
      break;
  }
}
