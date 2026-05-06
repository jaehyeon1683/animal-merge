import animalsJson from '../../data/animals.json';
import physicsJson from '../../data/physics-config.json';
import comboJson from '../../data/combo-multipliers.json';
import specialJson from '../../data/special-animals.json';
import collectionJson from '../../data/collection.json';

const DATA = {
  animals: animalsJson,
  physics: physicsJson,
  combo: comboJson,
  special: specialJson,
  collection: collectionJson,
};

export function getAnimal(tierKey) {
  const a = DATA.animals[tierKey];
  if (!a) throw new Error(`알 수 없는 동물: ${tierKey}`);
  return a;
}

export function getAnimalByTier(tier) {
  return DATA.animals[`tier${tier}`] || null;
}

export function getAllAnimals() {
  return Object.values(DATA.animals).sort((a, b) => a.tier - b.tier);
}

export function getMaxTier() {
  return getAllAnimals().reduce((m, a) => Math.max(m, a.tier), 0);
}

export function getPhysicsConfig() {
  return DATA.physics;
}

export function getAnimalPhysics(tier) {
  return DATA.physics.animals?.[`tier${tier}`] || DATA.physics.animals?.tier1 || {};
}

export function getComboMultiplier(chain) {
  const table = DATA.combo.byChain;
  const found = table.find((row) => row.chain === chain);
  if (found) return found;
  return table[table.length - 1];
}

export function getComboResetMs() {
  return DATA.combo.chainResetMs || 1500;
}

export function getAllSpecials() {
  return Object.values(DATA.special);
}

export function getSpecial(id) {
  return DATA.special[id] || null;
}

export function getCollectionMeta() {
  return DATA.collection;
}

export default DATA;
