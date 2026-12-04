import { loadJson } from './common/loadJson.js';
import { addTriggerVoice } from './feature/tempVoice.js';
import { client } from './discord/client.js';

for (const [channelId, parentId] of Object.entries(
  await loadJson('./config/tempVoice.json')
)) {
  addTriggerVoice(channelId, parentId);
}

await client.login(process.env.TOKEN);
