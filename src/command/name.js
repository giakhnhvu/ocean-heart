import { logger } from '../common/logger.js';
import { checkTempVoiceOwnership } from '../feature/tempVoice/cache.js';

export async function name(message, args) {
  const isTempVoiceOwner = await checkTempVoiceOwnership(message)
  if (!isTempVoiceOwner) return;

  const newName = args.join(' ');
  if (newName.length === 0 || newName.length > 100) {
    await message.reply({ content: 'Tên phòng không hợp lệ' });
    return;
  }

  try {
    await message.member.voice.channel.setName(newName);
  } catch (error) {
    logger.error('Failed to set channel name', { error });
    return;
  }

  try {
    await message.reply({content: `Đã đổi tên phòng thành: ${newName}`});
  } catch (error) {
    logger.error('Failed to send message', { error });
  }
}
