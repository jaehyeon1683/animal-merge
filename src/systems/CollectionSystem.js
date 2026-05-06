import EventBus from '../managers/EventBus.js';
import * as Save from '../managers/SaveManager.js';
import { getAllSpecials } from '../managers/DataRegistry.js';

// 특별 동물 해금 검사 — 매 합체/점수 이벤트마다 조건 확인
// speed_merge: 최근 mergeWindow ms 안에 N회 합체
// no_gameover: 게임 시작 후 N ms 동안 라인 초과 없음
// season: 현재 월이 cond.months 에 포함되는지 (게임 시작 시 한 번)
// simultaneous: 화면에 특정 티어 N마리 동시 보유
export default class CollectionSystem {
  constructor(scoreSystem, physicsSystem) {
    this.scoreSystem = scoreSystem;
    this.physics = physicsSystem;
    this.mergeTimes = []; // performance.now() 합체 시각 큐
    this.gameStartAt = performance.now();
    this.lineEverCrossed = false;

    this._onMerge = (p) => {
      this.mergeTimes.push(performance.now());
      // 최근 60초만 유지
      const cutoff = performance.now() - 60000;
      this.mergeTimes = this.mergeTimes.filter((t) => t > cutoff);
      this._checkAfterMerge(p);
      this._checkSpeedMerge();
      this._checkNoGameOver();
    };
    this._onScore = (p) => this._checkAfterScore(p);
    this._onWarn = () => { this.lineEverCrossed = true; };
    EventBus.on('merge:resolved', this._onMerge, this);
    EventBus.on('score:updated', this._onScore, this);
    EventBus.on('gameover:warning-start', this._onWarn, this);
    // 시즌 동물 — 게임 시작 시 한 번만 체크 (월 변동 거의 없음)
    this._checkSeason();
  }

  _checkSeason() {
    const month = new Date().getMonth() + 1; // 1~12
    this._checkType('season', (cond) => {
      if (Array.isArray(cond.months)) return cond.months.includes(month);
      return false;
    });
  }

  _checkAfterMerge({ toTier }) {
    // tier_reach
    this._checkType('tier_reach', (cond) => toTier >= cond.value);
    // total_merge
    const save = Save.load();
    const byTier = save.totalMergesByTier || {};
    this._checkType('total_merge', (cond) => {
      const target = cond.tier;
      const count = byTier[target] || 0;
      return count >= cond.value;
    });
    // simultaneous — 합체 후 화면에 nextTier(=toTier) 동물이 N마리인지
    this._checkType('simultaneous', (cond) => {
      if (!this.physics) return false;
      let count = 0;
      for (const a of this.physics.animals) {
        if (a.dead) continue;
        if (a.tier === cond.tier) count += 1;
      }
      return count >= cond.value;
    });
  }

  _checkAfterScore({ score, chain }) {
    // chain_combo
    this._checkType('chain_combo', (cond) => chain >= cond.value);
    // single_game_score
    this._checkType('single_game_score', (cond) => score >= cond.value);
    // high_score
    const save = Save.load();
    this._checkType('high_score', (cond) => (save.highScore || 0) >= cond.value);
  }

  _checkSpeedMerge() {
    this._checkType('speed_merge', (cond) => {
      const window = cond.withinMs || 30000;
      const cutoff = performance.now() - window;
      const count = this.mergeTimes.filter((t) => t > cutoff).length;
      return count >= cond.value;
    });
  }

  _checkNoGameOver() {
    this._checkType('no_gameover', (cond) => {
      if (this.lineEverCrossed) return false;
      return performance.now() - this.gameStartAt >= cond.value;
    });
  }

  _checkType(typeKey, predicate) {
    const save = Save.load();
    const owned = save.specialUnlocked || {};
    for (const sp of getAllSpecials()) {
      if (owned[sp.id]) continue;
      const cond = sp.unlockCondition || {};
      if (cond.type !== typeKey) continue;
      if (predicate(cond)) {
        if (Save.unlockSpecial(sp.id)) {
          EventBus.emit('special:unlocked', { special: sp });
        }
      }
    }
  }

  destroy() {
    EventBus.off('merge:resolved', this._onMerge, this);
    EventBus.off('score:updated', this._onScore, this);
    EventBus.off('gameover:warning-start', this._onWarn, this);
  }
}
