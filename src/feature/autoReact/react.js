import { logger } from '../../shared/logger.js';
import { getReaction } from './cache.js';

export async function react(message) {
  const reaction = getReaction(message.channel.id);
  if (!reaction) return;

  await message.react(reaction)
    .catch(error =>
      logger.error('Failed to auto react:', { error })
    );
}
