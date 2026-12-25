import { randomInt } from 'node:crypto';
import { set_inventory } from '../repository.js';

const ITEM_NAMES = {
  sugar: 'đường',
  vanilla: 'vani',
  butter: 'bơ',
  milk: 'sữa',
};

export async function valentineMC(message) {
  if (randomInt(10_000) >= 1_500) return;

  const roll = randomInt(10_000);
  const itemId = roll < 2000 ? 'sugar'
    : roll < 4500 ? 'vanilla'
      : roll < 7000 ? 'butter'
        : 'milk';

  const total = await set_inventory(message.author.id, itemId, 1);
  await message.reply(`Bạn vừa nhận được 1 ${ITEM_NAMES[itemId]}. Hiện bạn đang có ${total} ${ITEM_NAMES[itemId]}.`);
}
