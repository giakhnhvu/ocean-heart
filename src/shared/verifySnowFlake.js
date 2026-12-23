export function verifySnowFlake(id) {
  return typeof id === 'string' && /^\d{17,20}$/.test(id);
}
