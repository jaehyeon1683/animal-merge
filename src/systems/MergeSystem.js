import Phaser from 'phaser';
import EventBus from '../managers/EventBus.js';
import AudioManager from '../managers/AudioManager.js';
import Animal from '../entities/Animal.js';
import { getMaxTier, getPhysicsConfig } from '../managers/DataRegistry.js';

// 합체 시스템 — Matter 충돌 이벤트 구독, 같은 티어 충돌 → 합체
// 합체 중복 방지 + mergeForce 폭발감 + 연쇄 추적
export default class MergeSystem {
  constructor(scene, physicsSystem) {
    this.scene = scene;
    this.physics = physicsSystem;
    const cfg = getPhysicsConfig();
    this.mergeForce = cfg.merge?.mergeForce ?? 0.02;
    this.mergeDelay = cfg.merge?.mergeDelay ?? 50;

    // Matter 충돌 이벤트
    this._onCollision = (event) => this._handleCollision(event);
    this.scene.matter.world.on('collisionstart', this._onCollision);
  }

  _handleCollision(event) {
    for (const pair of event.pairs) {
      const a = pair.bodyA;
      const b = pair.bodyB;
      // 둘 다 동물 + 같은 티어 + 미합체
      if (!a || !b) continue;
      if (a.tier == null || b.tier == null) continue;
      if (a.tier !== b.tier) continue;
      if (a.merging || b.merging) continue;
      if (a === b) continue;
      // 합체 시작
      a.merging = true;
      b.merging = true;
      this.scene.time.delayedCall(this.mergeDelay, () => this._performMerge(a, b));
    }
  }

  _performMerge(a, b) {
    const goA = a?.animalRef;
    const goB = b?.animalRef;
    if (!goA || !goB) return;
    if (goA.dead || goB.dead) return;
    if (goA === goB) return; // 자기 자신과 합체 방지

    const tier = a.tier;
    const nextTier = tier + 1;
    const max = getMaxTier();

    // 중간 지점
    const mx = (a.position.x + b.position.x) / 2;
    const my = (a.position.y + b.position.y) / 2;

    // 두 동물 제거
    this.physics.remove(goA);
    this.physics.remove(goB);

    // 주변 폭발 — newAnimal 생성 전에 적용 (자기 자신 제외 효과)
    this._applyMergeForce(mx, my);

    if (tier >= max) {
      // 최고 티어 — 합체 결과 없음 (그냥 사라짐 + 추가 점수 이벤트)
      EventBus.emit('merge:max', { tier });
      return;
    }

    // 새 동물 생성
    const newAnimal = new Animal(this.scene, mx, my, nextTier);
    this.physics.add(newAnimal);
    newAnimal.spawnTime = performance.now();
    // 살짝 위로 튀어오르는 바운스 효과 (수박게임 식 합체 쾌감)
    if (newAnimal.body) {
      this.scene.matter.body.setVelocity(newAnimal.body, { x: 0, y: -1.5 });
    }

    AudioManager.merge(nextTier);
    EventBus.emit('merge:resolved', { fromTier: tier, toTier: nextTier, x: mx, y: my });
  }

  _applyMergeForce(x, y) {
    if (!this.mergeForce || this.mergeForce <= 0) return;
    const radius = 80;
    for (const animal of this.physics.animals) {
      if (animal.dead || !animal.body) continue;
      const dx = animal.body.position.x - x;
      const dy = animal.body.position.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > radius || dist < 0.001) continue;
      const f = this.mergeForce * (1 - dist / radius);
      const fx = (dx / dist) * f;
      const fy = (dy / dist) * f;
      this.scene.matter.body.applyForce(animal.body, animal.body.position, { x: fx, y: fy });
    }
  }

  destroy() {
    if (this._onCollision) {
      this.scene.matter.world.off('collisionstart', this._onCollision);
      this._onCollision = null;
    }
  }
}
