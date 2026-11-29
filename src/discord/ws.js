import { logger } from '../../common/logger.js';
import { WebSocketManager, CompressionMethod, WebSocketShardEvents } from '@discordjs/ws';
import { GatewayIntentBits } from 'discord-api-types/v10';
import { rest } from '../rest/rest.js';

export const ws = new WebSocketManager({
  token: process.env.TOKEN,
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent
  ].reduce((sum, num) => sum | num),
  rest,
  compression: CompressionMethod.ZlibNative
});

ws.on(WebSocketShardEvents.Dispatch, async (event) => {
  logger.info(`Received event: ${event.t}`);
})
