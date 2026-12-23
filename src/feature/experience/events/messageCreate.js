import { addExpEntry } from '../repository.js';

export function handleExpMessageCreate(message) {
  if (message.author.bot || message.webhookId || !message.member) return;
  addExpEntry(message.member.user.id, 'chat');
}
