import { react } from '../react.js';

export async function handleAutoReactMessageCreate(message) {
  await react(message);
}
