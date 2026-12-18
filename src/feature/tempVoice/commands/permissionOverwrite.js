import { logger } from '../../../shared/logger.js';
import { checkTempVoiceOwnership } from '../repository.js';
import { EmbedBuilder } from 'discord.js';

const shorten = new Map([
  [ 'a',  'allow'        ],
  [ 'ar', 'allowrole'    ],
  [ 'd',  'disallow'     ],
  [ 'dr', 'disallowrole' ],
  [ 'h',  'hide'         ],
  [ 'l',  'lock'         ],
  [ 's',  'show'         ],
  [ 'u',  'unlock'       ]
]);
const isGuild = new Set([ 'lock', 'hide', 'unlock', 'show' ]);
const isRole = new Set([ ...isGuild, 'allowrole', 'disallowrole' ]);
const isAllow = new Set([ 'allow', 'allowrole', 'show', 'unlock' ]);

export async function permissionOverwrite(message, prefix, command, args) {
  const tempVoice = await checkTempVoiceOwnership(message);
  if (!tempVoice) return;

  if (shorten.has(command))
    command = shorten.get(command);

  const onGuild = isGuild.has(command);
  const targetId = onGuild
    ? message.guild.id
    : args[0]?.replace(/\D/g, '');

  const onRole = isRole.has(command);
  const allowing = isAllow.has(command);
  if (!targetId) {
    await message.reply({ embeds: [
      new EmbedBuilder()
        .setDescription([
          `> **Cách dùng:** \`${prefix} {${command} {@${onRole ? 'role' : 'user'}/id}\``,
          '- Ví dụ:',
          `> \`${prefix} ${command}\` <@${onRole ? '&1539212321786699836' : '1513994973325033633'}>`,
          `> Thành viên ${onRole ? 'của <&1539212321786699836>' : '<@1513994973325033633>'} sẽ ${allowing ? 'có' : 'không'} thể nhìn thấy và tham gia phòng.`
        ].join('\n'))
        .setColor(0xFFFF5C)
    ], allowedMentions: {
      parse: [],
      repliedUser: true
    }}).catch(error => logger.error('Failed to send message', { error }));
    return;
  }

  try {
    const permissionOverwrites = {};
    const overwrite = onGuild
      ? allowing
        ? null
        : false
      : allowing;

    if (![ 'hide', 'show' ].includes(command))
      permissionOverwrites.ViewChannel = overwrite;

    if (![ 'lock', 'unlock' ].includes(command)) {
      permissionOverwrites.Connect = overwrite;
      permissionOverwrites.SendMessages = overwrite;
      permissionOverwrites.SendMessagesInThreads = overwrite;
    }

    await tempVoice.permissionOverwrites.edit(targetId, permissionOverwrites);
  } catch (error) {
    logger.error('Failed to overwrite channel permission:', { error });
    return;
  }

  await message.reply({ embeds: [
    new EmbedBuilder()
      .setDescription(
        '> Đã ' + (
          onGuild
            ? (
              allowing ? 'hiện' : 'ẩn'
            ) + ' phòng với mọi người' : (
              allowing
                ? `cho phép <@${onRole ? `&${targetId}` : targetId}> vào`
                : `cấm <@${onRole ? `&${targetId}` : targetId}> khỏi`
            ) + ' phòng'
        )
      )
      .setColor(0x5CFF5C)
  ], allowedMentions: {
    parse: [],
    repliedUser: true
  }}).catch(error => logger.error('Failed to send message', { error }));
}
