import { loadJson } from './common/loadJson.js';
import { addTriggerVoiceEntry } from './feature/tempVoice/cache.js';
import { client } from './discord/client.js';

for (const [channelId, parentId] of Object.entries(
  await loadJson('./config/tempVoice.json')
)) {
  addTriggerVoiceEntry(channelId, parentId);
}

await client.login(process.env.TOKEN);
