import { bitrate } from "./bitrate.js";
import { hide } from './hide.js';
import { info } from './info.js';
import { limit } from './limit.js';
import { lock } from './lock.js';
import { name } from './name.js';
import { show } from './show.js';
import { unlock } from './unlock.js';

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

  const [
    prefix,
    command,
    ...args
  ] = message.content.trim()
    .split(/\s+/);

  if (!prefixes.has(prefix.toLowerCase())) return;
  if (!command) return;

  switch (command.toLowerCase()) {
    case 'b':  case 'bitrate': await bitrate(message, args); break;
    case 'h':  case 'hide':    await hide(message);          break;
    case 'i':  case 'info':    await info(message);          break;
    case 'l':  case 'lock':    await lock(message);          break;
    case 'lm': case 'limit':   await limit(message, args);   break;
    case 'n':  case 'name':    await name(message, args);    break;
    case 's':  case 'show':    await show(message);          break;
    case 'u':  case 'unlock':  await unlock(message);        break;
  }
}
