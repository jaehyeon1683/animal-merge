import EventBus from '../managers/EventBus.js';
import { CONTAINER, GAMEOVER, SCREEN } from '../config/constants.js';
import { getPhysicsConfig } from '../managers/DataRegistry.js';

// 새 동물 무적 시간 (합체/드롭 직후) — 이 시간엔 game over 체크 제외
const SPAWN_GRACE_MS = 400;
// 화면 밖 물리체 자동 제거 임계값
const OFFSCREEN_Y_THRESHOLD = SCREEN.HEIGHT + 100;
// 안정 상태 판정 — vy 임계값 (살짝 떨림 허용)
const STABLE_VY_THRESHOLD = 1.0;

// 게임오버 — 동물이 게임오버 라인 위로 N초 이상 머무르면 게임오버
export default class GameOverSystem {
  constructor(scene, physicsSystem) {
    this.scene = scene;
    this.physics = physicsSystem;
    this.lineY = CONTAINER.TOP + GAMEOVER.LINE_Y_OFFSET;
    this.graceMs = getPhysicsConfig().gameOver?.graceMs ?? GAMEOVER.GRACE_MS;
    this.warningSince = 0;
    this.over = false;
  }

  update() {
    if (this.over) return;
    const now = performance.now();
    let anyAbove = false;

    // 1) 화면 밖 물리체 자동 제거 (성능 + 누수 방지)
    const toRemove = [];
    for (const a of this.physics.animals) {
      if (a.dead || !a.body) continue;
      if (a.body.position.y > OFFSCREEN_Y_THRESHOLD) {
        toRemove.push(a);
      }
    }
    for (const a of toRemove) this.physics.remove(a);

    // 2) 게임오버 판정
    for (const a of this.physics.animals) {
      if (a.dead || !a.body) continue;
      // 합체 중 동물 무시
      if (a.body.merging) continue;
      // spawn 직후 무적 시간 — 합체로 등장한 새 동물 보호
      if (a.spawnTime && now - a.spawnTime < SPAWN_GRACE_MS) continue;
      // 동물 윗부분 (position.y - radius) 이 라인 위에 있고 안정 상태면 경고
      const topY = a.body.position.y - (a.data?.radius || 16);
      const speedY = a.body.velocity.y;
      if (topY < this.lineY && Math.abs(speedY) < STABLE_VY_THRESHOLD) {
        anyAbove = true;
        break;
      }
    }

    if (anyAbove) {
      if (this.warningSince === 0) {
        this.warningSince = now;
        EventBus.emit('gameover:warning-start', {});
      } else if (now - this.warningSince >= this.graceMs) {
        this._fire();
      }
    } else if (this.warningSince > 0) {
      this.warningSince = 0;
      EventBus.emit('gameover:warning-end', {});
    }
  }

  _fire() {
    if (this.over) return;
    this.over = true;
    EventBus.emit('gameover:fire', {});
  }

  destroy() {}
}
