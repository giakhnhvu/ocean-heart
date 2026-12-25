import { addExpEntry } from '../repository.js';

export function expMC(message) {
  if (message.author.bot || message.webhookId || !message.member) return;
  addExpEntry(message.author.id, 'chat');
}
