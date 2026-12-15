const roleWeights = new Map();

export function setWeight(roleId, weight) {
  roleWeights.set(roleId, weight);
}

export function removeWeight(roleId) {
  roleWeights.delete(roleId);
}

export function getUserWeight(member) {
  return Math.max(
    0,
    ...member.roles.cache.map(role =>
      roleWeights.get(role.id) ?? 0
    )
  )
}
