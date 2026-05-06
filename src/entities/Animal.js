import { getAnimalByTier, getAnimalPhysics } from '../managers/DataRegistry.js';
import { DEPTH } from '../config/constants.js';

// 동물 — Matter 원형 물리체 + Phaser 이미지 동기화
export default class Animal {
  constructor(scene, x, y, tier) {
    this.scene = scene;
    this.tier = tier;
    const data = getAnimalByTier(tier);
    if (!data) throw new Error(`알 수 없는 tier: ${tier}`);
    this.data = data;
    this.merging = false; // 합체 중복 방지
    this.dead = false;
    this.spawnTime = performance.now(); // 게임오버 grace 용

    const phys = getAnimalPhysics(tier);
    const radius = data.radius;

    // Matter 물리체
    this.body = scene.matter.add.circle(x, y, radius, {
      restitution: phys.restitution ?? 0.3,
      friction: phys.friction ?? 0.5,
      frictionAir: phys.frictionAir ?? 0.02,
      density: phys.density ?? 0.001,
      label: `animal_tier${tier}`,
    });
    // 양방향 참조 — gameObject 키는 Phaser MatterPhysics 가 emit 자동 호출하므로 사용 X
    // 대신 별도 키 animalRef 로 분리
    this.body.animalRef = this;
    this.body.tier = tier;
    this.body.merging = false;

    // 시각용 이미지 (placeholder 또는 실제 PNG)
    const texKey = scene.textures.exists(data.spriteKey) ? data.spriteKey : `placeholder_tier${tier}`;
    this.sprite = scene.add.image(x, y, texKey).setDepth(DEPTH.ANIMAL);
    this.sprite.setDisplaySize(radius * 2, radius * 2);
  }

  // 매 프레임 sprite 위치를 body 위치에 동기화
  syncSprite() {
    if (!this.body || this.dead) return;
    this.sprite.x = this.body.position.x;
    this.sprite.y = this.body.position.y;
    this.sprite.rotation = this.body.angle;
  }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    if (this.body) {
      try { this.scene.matter.world.remove(this.body); } catch (_) {}
      this.body = null;
    }
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
    }
  }
}
