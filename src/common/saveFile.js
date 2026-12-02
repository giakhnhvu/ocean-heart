import { logger } from './logger';
import { writeFile } from 'node:fs/promises';

/**
 * @param {string} path
 * @param {string} content
 */
export async function saveFile(path, content) {
  try {
    await writeFile(path, content, { encoding: 'utf-8' });
    logger.debug(`Saved file: ${path}`);
  } catch (error) {
    logger.error(`Error saving file: ${path}`, { error });
  }
}
