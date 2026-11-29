import { logger } from '../../common/logger.js';

/**
 * @param {Object<any>} data
 */
export function ready(data) {
  logger.info(`Logged in as ${data.user.username}#${data.user.discriminator}`);
}
