const roleWeights = new Map();

export function setWeight(roleId, weight) {
  roleWeights.set(roleId, weight);
}

export function removeWeight(roleId) {
  roleWeights.delete(roleId);
}

export function getWeight(roleId) {
  return roleWeights.get(roleId);
}
