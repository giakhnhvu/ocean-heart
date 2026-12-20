import { addExpEntry } from '../repository.js';

export function handleExpMessageCreate(message) {
  addExpEntry(message.author.id, 'chat');
}
