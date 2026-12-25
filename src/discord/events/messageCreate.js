import { expMC } from '../../feature/experience/events/messageCreate.js';
import { parser } from '../../commands/parser.js';
import { valentineMC } from '../../feature/valentine/events/messageCreate.js';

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

  void expMC(message);
  // void valentineMC(message);
  void parser(message);
}
