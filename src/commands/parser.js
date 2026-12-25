import { logger } from '../shared/logger.js';

import { avatar } from './avatar.js';

import { bitrate } from '../feature/tempVoice/commands/bitrate.js';
import { info } from '../feature/tempVoice/commands/info.js';
import { limit } from '../feature/tempVoice/commands/limit.js';
import { name } from '../feature/tempVoice/commands/name.js';
import { permissionOverwrite } from '../feature/tempVoice/commands/permissionOverwrite.js';

import { top } from '../feature/experience/commands/top.js';
import { level } from '../feature/experience/commands/level.js';
import { cacao } from '../feature/valentine/commands/cacao.js';

const prefixes = new Set();

/**
 * @param {string} prefix
 */
export function addPrefix(prefix) {
  prefixes.add(prefix?.toLowerCase());
}

/**
 * @param {string} prefix
 */
export function deletePrefix(prefix) {
  prefixes.delete(prefix);
}

/**
 * @param {import('discord.js').Message} message
 */
export async function parser(message) {
  if (!prefixes.size) return;

  const content = message.content.trim();
  const [
    prefix,
    command,
    ...args
  ] = content.split(/\s+/);

  if (!prefixes.has(prefix.toLowerCase())) return;
  if (!command) return;

  logger.debug(content);
  switch (command.toLowerCase()) {
    case 'av': case 'avatar':  await avatar(message, args);          break;

    /** feat: temp voice */
    case 'b':  case 'bitrate': await bitrate(message, prefix, args); break;
    case 'i':  case 'info':    await info(message);                  break;
    case 'lm': case 'limit':   await limit(message, prefix, args);   break;
    case 'n':  case 'name':    await name(message, prefix, args);    break;
    case 'a':  case 'allow':
    case 'ar': case 'allowrole':
    case 'd':  case 'disallow':
    case 'dr': case 'disallowrole':
    case 'h':  case 'hide':
    case 'l':  case 'lock':
    case 's':  case 'show':
    case 'u':  case 'unlock':
      await permissionOverwrite(message, prefix, command, args);
      break;

    /** feat: experience */
    case 't': case 'top':      await top(message);                   break;
    case 'level':              await level(message);                 break;

    /** feat: valentine */
    case 'cacao':              await cacao(message);                  break;
  }
}
