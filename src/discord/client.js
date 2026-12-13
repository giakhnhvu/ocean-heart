import { Client, Events } from 'discord.js';
import { GatewayIntentBits } from 'discord-api-types/v10';

import { ready } from './events/ready.js';
import { guildCreate } from "./events/guildCreate.js";
import { voiceStateUpdate } from './events/voiceStateUpdate.js';
import { interactionCreate } from './events/interactionCreate.js';
import { channelDelete } from './events/channelDelete.js';
import { messageCreate } from './events/messageCreate.js';

export const client = new Client({
  intents: (
    GatewayIntentBits.Guilds |
    GatewayIntentBits.GuildMembers |
    GatewayIntentBits.GuildModeration |
    GatewayIntentBits.GuildVoiceStates |
    GatewayIntentBits.GuildMessages |
    GatewayIntentBits.GuildMessageReactions |
    GatewayIntentBits.MessageContent
  )
});

client.on(Events.ClientReady, ready);
client.on(Events.GuildCreate, guildCreate);
client.on(Events.VoiceStateUpdate, voiceStateUpdate);
client.on(Events.InteractionCreate, interactionCreate);
client.on(Events.ChannelDelete, channelDelete);
client.on(Events.MessageCreate, messageCreate);
