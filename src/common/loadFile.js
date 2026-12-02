import { logger } from './logger.js';
import { readFile } from 'fs/promises';

/**
 * @param {string} path
 * @return {Promise<string>}
 */
export async function loadFile(path) {
  try {
    const data = await readFile(path, { encoding: 'utf8' });
    logger.debug(`File loaded: ${path}`);
    return data;
  } catch (error) {
    logger.error(`Failed to load file: ${path}`, { error });
    return "";
  }
}
