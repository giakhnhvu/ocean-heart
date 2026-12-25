import { randomInt } from 'node:crypto';
import { get_inventory_item, set_inventory } from '../repository.js';

const rate_limit = new Map();

export async function cacao(message) {
  if (
    rate_limit.has(message.author.id) &&
    Date.now() - rate_limit.get(message.author.id) < 60_000
  ) {
    await message.reply('Bạn có thể kiếm cacao mỗi phút một lần.');
    return;
  }
  rate_limit.set(message.author.id, Date.now());

  const currentAmount = Number(await get_inventory_item(message.author.id, 'cacao'));
  const rate = randomInt(1, 101);
  let amount = 0;
  if (rate <= 2) {
    amount = 15
  } else if (rate <= 80) {
    amount = randomInt(1, 6);
  } else {
    amount = -Math.min(3, currentAmount);
  }

  const total = await set_inventory(message.author.id, 'cacao', amount);

  const change = amount >= 0 ? 'nhận được' : 'bị trừ';
  await message.reply(`Bạn đã ${change} ${Math.abs(amount)} cacao. Hiện bạn đang có ${total} cacao.`);
}
