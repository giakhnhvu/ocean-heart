import { logger } from '../common/logger.js';
import {
  WebSocketManager,
  CompressionMethod,
  WebSocketShardEvents
} from '@discordjs/ws';
import {
  GatewayIntentBits,
  GatewayDispatchEvents,
  GatewayCloseCodes
} from 'discord-api-types/v10';
import { rest } from './rest.js';

import { ready } from './event/ready.js';
import { resumed } from './event/resumed.js';
import { voiceStateUpdate } from './event/voiceStateUpdate.js';
import { guildCreate } from './event/guildCreate.js';
import { channelDelete } from './event/channelDelete.js';

export const ws = new WebSocketManager({
  token: process.env.TOKEN,
  intents: [
    GatewayIntentBits.Guilds,          GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration, GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,   GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent
  ].reduce((sum, num) => sum | num),
  rest: rest,
  compression: CompressionMethod.ZlibNative
});

ws.on(WebSocketShardEvents.Dispatch, async (event) => {
  try {
    switch (event.t) {
      case GatewayDispatchEvents.Ready:                  ready(event.d);            break;
      case GatewayDispatchEvents.Resumed:                resumed(event.d);          break;
      case GatewayDispatchEvents.VoiceStateUpdate: await voiceStateUpdate(event.d); break;
      case GatewayDispatchEvents.GuildCreate:      await guildCreate(event.d);      break;
      case GatewayDispatchEvents.ChannelDelete:          channelDelete(event.d);    break;
    }
  } catch (error) {
    logger.error('Dispatch Handler Error:', { error });
  }
});

ws.on(WebSocketShardEvents.Error, (error) => {
  logger.error('WebSocket error:', { error });
});

ws.on(WebSocketShardEvents.Closed, (close) => {
  logger.warn(`WebSocket closed with reason: ${GatewayCloseCodes[close]}`);
});
