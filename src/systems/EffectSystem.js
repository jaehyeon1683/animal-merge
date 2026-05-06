import EventBus from '../managers/EventBus.js';
import { COLORS, DEPTH } from '../config/constants.js';

// 폴리시 — 합체 파티클, 화면 흔들림, 새 동물 등장 펄스
export default class EffectSystem {
  constructor(scene) {
    this.scene = scene;
    this.activeEmitters = []; // 누수 방지용

    this._onMerge = (p) => this._mergeFx(p);
    this._onCombo = (p) => this._comboFx(p);
    EventBus.on('merge:resolved', this._onMerge, this);
    EventBus.on('score:updated', this._onCombo, this);
  }

  _mergeFx({ toTier, x, y }) {
    // 1. 화면 흔들림 (티어 높을수록 강하게)
    const intensity = Math.min(0.005 * toTier, 0.02);
    const duration = 80 + toTier * 10;
    this.scene.cameras.main.shake(duration, intensity);

    // 2. 원형 파티클 8~12개
    const color = COLORS.TIER_COLORS[Math.min(toTier - 1, COLORS.TIER_COLORS.length - 1)] || 0xffffff;
    const count = 8 + Math.min(toTier, 4);
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 60 + Math.random() * 40;
      const dx = Math.cos(angle) * speed;
      const dy = Math.sin(angle) * speed;
      const p = this.scene.add.circle(x, y, 3, color, 1).setDepth(DEPTH.EFFECT);
      this.scene.tweens.add({
        targets: p,
        x: x + dx,
        y: y + dy,
        alpha: 0,
        scale: 0,
        duration: 300,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }

    // 3. 새 동물 등장 펄스 — Animal sprite 의 scale 0→1 펄스
    // (Animal entity 가 아직 sprite 만들기 전이라 onMerge 후 scene 의 새 sprite 찾기 필요)
    // 대신 흰색 원 펄스로 임팩트
    const ring = this.scene.add.circle(x, y, 4, 0xffffff, 0.8).setDepth(DEPTH.EFFECT);
    this.scene.tweens.add({
      targets: ring,
      radius: 40,
      alpha: 0,
      duration: 350,
      ease: 'Cubic.easeOut',
      onUpdate: () => ring.setRadius && ring.setRadius(ring.radius),
      onComplete: () => ring.destroy(),
    });
  }

  _comboFx({ chain, x, y }) {
    if (chain < 2) return;
    // 콤보 시 추가 흔들림
    const intensity = 0.003 + chain * 0.001;
    this.scene.cameras.main.shake(120, intensity);
  }

  destroy() {
    EventBus.off('merge:resolved', this._onMerge, this);
    EventBus.off('score:updated', this._onCombo, this);
  }
}
