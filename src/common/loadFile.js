import { logger } from './logger.js';
import { readFile } from 'fs/promises';

/**
 * @param {string} path
 * @return {Promise<string>}
 */
export async function loadFile(path) {
  try {
    return await readFile(path, 'utf8');
  } catch (error) {
    logger.error(`Failed to load file: ${path}`, error);
    return "";
  }
}
