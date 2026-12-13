import { autoReact } from '../../feature/autoReact/events/channelDelete.js';
import { tempVoice } from '../../feature/tempVoice/events/channelDelete.js';

export async function channelDelete(channel) {
  autoReact(channel);
  await tempVoice(channel);
}
