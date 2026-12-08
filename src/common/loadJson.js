import { logger } from './logger.js';
import { loadFile } from './loadFile.js';

export async function loadJson(path) {
  try {
    const data = await loadFile(path);
    return JSON.parse(data);
  } catch (error) {
    logger.error(`Failed to load JSON file: ${path}`, { error });
    return {};
  }
}
