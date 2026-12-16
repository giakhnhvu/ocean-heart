import { avatar } from './avatar.js';

import { allow } from '../feature/tempVoice/commands/allow.js';
import { allowrole } from '../feature/tempVoice/commands/allowrole.js';
import { bitrate } from '../feature/tempVoice/commands/bitrate.js';
import { disallow } from '../feature/tempVoice/commands/disallow.js';
import { disallowrole } from '../feature/tempVoice/commands/disallowrole.js';
import { hide } from '../feature/tempVoice/commands/hide.js';
import { info } from '../feature/tempVoice/commands/info.js';
import { limit } from '../feature/tempVoice/commands/limit.js';
import { lock } from '../feature/tempVoice/commands/lock.js';
import { name } from '../feature/tempVoice/commands/name.js';
import { show } from '../feature/tempVoice/commands/show.js';
import { unlock } from '../feature/tempVoice/commands/unlock.js';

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
    case 'a':  case 'allow':        await allow(message, args);        break;
    case 'ar': case 'allowrole':    await allowrole(message, args);    break;
    case 'av': case 'avatar':       await avatar(message, args);       break;
    case 'b':  case 'bitrate':      await bitrate(message, args);      break;
    case 'd':  case 'disallow':     await disallow(message, args);     break;
    case 'dr': case 'disallowrole': await disallowrole(message, args); break;
    case 'h':  case 'hide':         await hide(message);               break;
    case 'i':  case 'info':         await info(message);               break;
    case 'l':  case 'lock':         await lock(message);               break;
    case 'lm': case 'limit':        await limit(message, args);        break;
    case 'n':  case 'name':         await name(message, args);         break;
    case 's':  case 'show':         await show(message);               break;
    case 'u':  case 'unlock':       await unlock(message);             break;
  }
}
