import { logger } from "./logger.js";
import { saveFile } from './saveFile.js';

export async function saveJson(path, json) {
  try {
    await saveFile(path, JSON.stringify(json, null, 2));
  } catch (error) {
    logger.error(`Failed to save JSON file: ${path}`, { error });
  }
}
