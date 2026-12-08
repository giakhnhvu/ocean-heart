import { parser } from '../../command/parser.js';

export async function messageCreate(message) {
  await parser(message);
}
