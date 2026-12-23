import { handleExpMessageCreate } from '../../feature/experience/events/messageCreate.js';
import { parser } from '../../commands/parser.js';

/**
 * @param {import('discord.js').Message} message
 */
export function messageCreate(message) {
  if (
    !message.inGuild() ||
    message.author.bot ||
    message.webhookId ||
    message.system
  ) return;

  void handleExpMessageCreate(message);
  void parser(message);
}
