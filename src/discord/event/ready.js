import { logger } from '../../common/logger.js';

export function ready(data) {
  logger.info(`Logged in as ${data.user.username}#${data.user.discriminator}`);
}
