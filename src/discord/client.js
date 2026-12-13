import { Client, Options, Events } from 'discord.js';
import { GatewayIntentBits } from 'discord-api-types/v10';

import { ready } from './event/ready.js';
import { guildCreate } from "./event/guildCreate.js";
import { voiceStateUpdate } from './event/voiceStateUpdate.js';
import { interactionCreate } from './event/interactionCreate.js';
import { channelDelete } from './event/channelDelete.js';
import { messageCreate } from './event/messageCreate.js';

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
