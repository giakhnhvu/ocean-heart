import { handleExpMessageCreate } from '../../feature/experience/events/messageCreate.js';
import { parser } from '../../commands/parser.js';

export async function messageCreate(message) {
  handleExpMessageCreate(message);
  await parser(message);
}
