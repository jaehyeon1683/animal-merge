import EventBus from '../managers/EventBus.js';
import AudioManager from '../managers/AudioManager.js';
import { getAnimalByTier, getComboMultiplier, getComboResetMs } from '../managers/DataRegistry.js';

// 점수 시스템 — 합체 이벤트 구독해서 점수 누적 + 연쇄 배수
export default class ScoreSystem {
  constructor(scene) {
    this.scene = scene;
    this.score = 0;
    this.chain = 0;
    this.maxChain = 1;
    this.lastMergeAt = 0;
    this.chainResetMs = getComboResetMs();
    this.highestTier = 0;

    this._onMerge = (p) => this._handleMerge(p);
    this._onMaxMerge = (p) => this._handleMerge({ toTier: p.tier, x: 0, y: 0 });
    EventBus.on('merge:resolved', this._onMerge, this);
    EventBus.on('merge:max', this._onMaxMerge, this);
  }

  _handleMerge({ toTier, x, y }) {
    const now = performance.now();
    if (now - this.lastMergeAt < this.chainResetMs) {
      this.chain += 1;
    } else {
      this.chain = 1;
    }
    this.lastMergeAt = now;
    if (this.chain > this.maxChain) this.maxChain = this.chain;

    const data = getAnimalByTier(toTier);
    const base = data?.score ?? 10;
    const combo = getComboMultiplier(this.chain);
    const gained = Math.floor(base * (combo?.multiplier || 1));
    this.score += gained;
    if (toTier > this.highestTier) this.highestTier = toTier;

    if (this.chain >= 2) AudioManager.combo(this.chain);

    EventBus.emit('score:updated', {
      score: this.score,
      gained,
      chain: this.chain,
      multiplier: combo?.multiplier || 1,
      label: combo?.label || '',
      x, y,
    });
  }

  destroy() {
    EventBus.off('merge:resolved', this._onMerge, this);
    EventBus.off('merge:max', this._onMaxMerge, this);
  }
}
