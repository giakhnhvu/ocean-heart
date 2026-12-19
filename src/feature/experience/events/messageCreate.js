import { addExpEntry } from '../repository.js';

export function handleExpMessageCreate(message) {
  addExpEntry('chat', message.member.id);
}
