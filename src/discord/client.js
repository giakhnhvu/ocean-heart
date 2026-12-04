import { Client, Options, Events } from 'discord.js';
import { GatewayIntentBits } from 'discord-api-types/v10';

import { ready } from './event/ready.js';
import { guildCreate } from "./event/guildCreate.js";
import { voiceStateUpdate } from './event/voiceStateUpdate.js';

export const client = new Client({
  intents: (
    GatewayIntentBits.Guilds            | GatewayIntentBits.GuildMembers
    | GatewayIntentBits.GuildModeration | GatewayIntentBits.GuildVoiceStates
    | GatewayIntentBits.GuildMessages   | GatewayIntentBits.GuildMessageReactions
    | GatewayIntentBits.MessageContent
  ),
  makeCache: Options.cacheWithLimits({
    // ApplicationCommandManager: 0,  ApplicationEmojiManager: 0,
    // AutoModerationRuleManager: 0,  BaseGuildEmojiManager: 0,
    // DMMessageManager: 0,           EntitlementManager: 0,
    // GuildBanManager: 0,            GuildEmojiManager: 0,
    // GuildForumThreadManager: 0,    GuildInviteManager: 0,
    // GuildMemberManager: 0,         GuildMessageManager: 0,
    // GuildScheduledEventManager: 0, GuildStickerManager: 0,
    // GuildTextThreadManager: 0,     MessageManager: 0,
    // PresenceManager: 0,            ReactionManager: 0,
    // ReactionUserManager: 0,        StageInstanceManager: 0,
    // ThreadManager: 0,              ThreadMemberManager: 0,
    // UserManager: 0
  }),
});

client.on(Events.ClientReady, ready);
client.on(Events.GuildCreate, guildCreate);
client.on(Events.VoiceStateUpdate, voiceStateUpdate);
