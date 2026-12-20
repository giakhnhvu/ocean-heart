import { loadJson } from './shared/loadJson.js';
import { redisClient } from './database/redis.js';
import { addPrefix } from './commands/parser.js';
import { addTriggerVoiceEntry } from './feature/tempVoice/repository.js';
import { flush } from './feature/experience/flush.js';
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

void flush()

await client.login(process.env.TOKEN);
