import { loadJson } from './shared/loadJson.js';
import { redisClient } from './database/redis.js';
import { addPrefix } from './command/parser.js';
import { addTriggerVoiceEntry } from './feature/tempVoice/repository.js';
import { client } from './discord/client.js';

void redisClient.connect();

for (const prefixes of Object.values(
  await loadJson('./config/prefix.json')
))
  for (const prefix of prefixes)
    addPrefix(prefix);

for (const [channelId, parentId] of Object.entries(
  await loadJson('./config/tempVoice.json')
)) addTriggerVoiceEntry(channelId, parentId);

await client.login(process.env.TOKEN);
