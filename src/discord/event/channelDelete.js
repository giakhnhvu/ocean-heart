import { tempVoice } from '../../feature/tempVoice/events/channelDelete.js';

export async function channelDelete(channel) {
  await tempVoice(channel);
}
