import { handleExpMessageCreate } from '../../feature/experience/events/messageCreate.js';
import { parser } from '../../command/parser.js';

export async function messageCreate(message) {
  // unstable, don't uncomment it
  // handleExpMessageCreate(message);
  await parser(message);
}
