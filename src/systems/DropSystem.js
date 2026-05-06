import EventBus from '../managers/EventBus.js';
import AudioManager from '../managers/AudioManager.js';
import Animal from '../entities/Animal.js';
import { CONTAINER, SCREEN, DROP, DEPTH } from '../config/constants.js';
import { getAnimalByTier, getPhysicsConfig } from '../managers/DataRegistry.js';

// 드롭 시스템 — 터치/탭 입력 → 동물 생성
// 다음 동물 미리보기 큐 관리
export default class DropSystem {
  constructor(scene, physicsSystem) {
    this.scene = scene;
    this.physics = physicsSystem;
    this.cooldownMs = getPhysicsConfig().drop?.cooldownMs ?? DROP.COOLDOWN_MS;
    this.spawnY = getPhysicsConfig().drop?.spawnY ?? 100;
    this.lastDropAt = 0;
    this.disabled = false;

    // 다음 드롭 큐 (현재 + 다음)
    this.currentTier = this._randomTier();
    this.nextTier = this._randomTier();

    // 미리보기 동물 (드래그 따라 이동)
    this.previewSprite = null;
    this._buildPreview();

    // 입력
    this._bindInput();
  }

  _randomTier() {
    return Math.floor(Math.random() * DROP.MAX_DROPPABLE_TIER) + 1;
  }

  _buildPreview() {
    const data = getAnimalByTier(this.currentTier);
    const texKey = this.scene.textures.exists(data.spriteKey)
      ? data.spriteKey
      : `placeholder_tier${this.currentTier}`;
    if (this.previewSprite) this.previewSprite.destroy();
    this.previewSprite = this.scene.add
      .image(SCREEN.WIDTH / 2, this.spawnY, texKey)
      .setDisplaySize(data.radius * 2, data.radius * 2)
      .setAlpha(0.85)
      .setDepth(DEPTH.PREVIEW);

    // 드롭 가이드라인 (점선) — 위에서 바닥까지
    if (!this.guideGfx) {
      this.guideGfx = this.scene.add.graphics().setDepth(DEPTH.PREVIEW - 1);
    }
    this._redrawGuide(SCREEN.WIDTH / 2);
  }

  _redrawGuide(x) {
    if (!this.guideGfx) return;
    this.guideGfx.clear();
    this.guideGfx.lineStyle(2, 0xc9a574, 0.35);
    const startY = this.spawnY + 30;
    const endY = 760;
    for (let y = startY; y < endY; y += 12) {
      this.guideGfx.lineBetween(x, y, x, Math.min(y + 6, endY));
    }
  }

  _refreshPreview() {
    const data = getAnimalByTier(this.currentTier);
    const texKey = this.scene.textures.exists(data.spriteKey)
      ? data.spriteKey
      : `placeholder_tier${this.currentTier}`;
    this.previewSprite.setTexture(texKey);
    this.previewSprite.setDisplaySize(data.radius * 2, data.radius * 2);
  }

  _bindInput() {
    const containerLeft = CONTAINER.X_OFFSET + CONTAINER.WALL_THICKNESS;
    const containerRight = CONTAINER.X_OFFSET + CONTAINER.WIDTH - CONTAINER.WALL_THICKNESS;

    this._onPointerMove = (pointer) => {
      if (this.disabled) return;
      const data = getAnimalByTier(this.currentTier);
      const minX = containerLeft + data.radius;
      const maxX = containerRight - data.radius;
      const clamped = Math.max(minX, Math.min(maxX, pointer.x));
      this.previewSprite.x = clamped;
      this._redrawGuide(clamped);
    };
    this._onPointerUp = (pointer) => {
      if (this.disabled) return;
      const now = performance.now();
      if (now - this.lastDropAt < this.cooldownMs) return;
      // 물리체 수 가드 — 35개 초과 시 드롭 거부
      const cfg = getPhysicsConfig();
      const maxBodies = cfg.engine?.maxBodies ?? 35;
      if (this.physics.getCount() >= maxBodies) return;
      this.lastDropAt = now;
      this._dropAt(this.previewSprite.x);
    };
    this.scene.input.on('pointermove', this._onPointerMove);
    this.scene.input.on('pointerdown', this._onPointerMove);
    this.scene.input.on('pointerup', this._onPointerUp);
  }

  _dropAt(x) {
    const animal = new Animal(this.scene, x, this.spawnY, this.currentTier);
    this.physics.add(animal);
    AudioManager.drop();
    EventBus.emit('animal:dropped', { tier: this.currentTier, x, y: this.spawnY });

    // 큐 진행
    this.currentTier = this.nextTier;
    this.nextTier = this._randomTier();
    this._refreshPreview();
    EventBus.emit('drop:queue-updated', { current: this.currentTier, next: this.nextTier });
  }

  setDisabled(v) {
    this.disabled = !!v;
    if (this.previewSprite) this.previewSprite.setVisible(!v);
  }

  destroy() {
    if (this._onPointerMove) {
      this.scene.input.off('pointermove', this._onPointerMove);
      this.scene.input.off('pointerdown', this._onPointerMove);
    }
    if (this._onPointerUp) this.scene.input.off('pointerup', this._onPointerUp);
    if (this.previewSprite) { this.previewSprite.destroy(); this.previewSprite = null; }
    if (this.guideGfx) { this.guideGfx.destroy(); this.guideGfx = null; }
  }
}
