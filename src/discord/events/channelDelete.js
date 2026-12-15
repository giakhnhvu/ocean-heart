import { handleAutoReactChannelDelete } from '../../feature/autoReact/events/channelDelete.js';
import { handleTempVoiceChannelDelete } from '../../feature/tempVoice/events/channelDelete.js';

export async function channelDelete(channel) {
  handleAutoReactChannelDelete(channel);
  await handleTempVoiceChannelDelete(channel);
}
