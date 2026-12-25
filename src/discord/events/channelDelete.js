import { autoReactCD } from '../../feature/autoReact/events/channelDelete.js';
import { tempVoiceCD } from '../../feature/tempVoice/events/channelDelete.js';

export async function channelDelete(channel) {
  autoReactCD(channel);
  await tempVoiceCD(channel);
}
