import { STORAGE_KEY } from '../config/constants.js';

const DEFAULT_STATE = {
  version: 1,
  highScore: 0,
  totalMerges: 0,
  totalRuns: 0,
  collected: {}, // { tier_id: true }
  specialUnlocked: {}, // { id: true }
  bestChain: 1,
  totalMergesByTier: {}, // { tier: count }
  soundOn: true,
};

let cache = null;

export function load() {
  if (cache) return cache;
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (!raw) {
      cache = JSON.parse(JSON.stringify(DEFAULT_STATE));
      return cache;
    }
    const parsed = JSON.parse(raw);
    cache = { ...JSON.parse(JSON.stringify(DEFAULT_STATE)), ...parsed };
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[SaveManager] load 실패', e);
    cache = JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
  return cache;
}

export function save() {
  if (!cache) return;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[SaveManager] save 실패', e);
  }
}

export function reset() {
  cache = JSON.parse(JSON.stringify(DEFAULT_STATE));
  save();
  return cache;
}

export function setHighScore(score) {
  load();
  if (score > (cache.highScore || 0)) {
    cache.highScore = score;
    save();
    return true;
  }
  return false;
}

export function recordRun(score) {
  load();
  cache.totalRuns = (cache.totalRuns || 0) + 1;
  setHighScore(score);
}

export function recordMerge(tier) {
  load();
  cache.totalMerges = (cache.totalMerges || 0) + 1;
  cache.totalMergesByTier = cache.totalMergesByTier || {};
  cache.totalMergesByTier[tier] = (cache.totalMergesByTier[tier] || 0) + 1;
  save();
}

export function unlockTier(tierId) {
  load();
  if (!cache.collected[tierId]) {
    cache.collected[tierId] = true;
    save();
    return true;
  }
  return false;
}

export function unlockSpecial(id) {
  load();
  if (!cache.specialUnlocked[id]) {
    cache.specialUnlocked[id] = true;
    save();
    return true;
  }
  return false;
}

export function setBestChain(chain) {
  load();
  if (chain > (cache.bestChain || 1)) {
    cache.bestChain = chain;
    save();
    return true;
  }
  return false;
}

export function getSoundOn() {
  load();
  return cache.soundOn !== false;
}

export function setSoundOn(on) {
  load();
  cache.soundOn = !!on;
  save();
}
