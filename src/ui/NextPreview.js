import EventBus from '../managers/EventBus.js';
import { SCREEN, DEPTH } from '../config/constants.js';
import { getAnimalByTier } from '../managers/DataRegistry.js';

// 다음 동물 미리보기 — HUD 가운데
export default class NextPreview {
  constructor(scene, initialNextTier) {
    this.scene = scene;
    const cx = SCREEN.WIDTH / 2;
    this.label = scene.add.text(cx, 20, '다음', {
      fontFamily: 'sans-serif', fontSize: '11px', color: '#8b6f47',
    }).setOrigin(0.5).setDepth(DEPTH.HUD);
    this.iconBg = scene.add.circle(cx, 50, 22, 0xffffff, 0.7)
      .setStrokeStyle(2, 0xc9a574)
      .setDepth(DEPTH.HUD);
    this.icon = scene.add.image(cx, 50, `placeholder_tier${initialNextTier}`)
      .setDisplaySize(32, 32)
      .setDepth(DEPTH.HUD + 1);

    this._onUpdate = (p) => this._refresh(p.next);
    EventBus.on('drop:queue-updated', this._onUpdate, this);
  }

  _refresh(nextTier) {
    const data = getAnimalByTier(nextTier);
    const texKey = this.scene.textures.exists(data.spriteKey) ? data.spriteKey : `placeholder_tier${nextTier}`;
    this.icon.setTexture(texKey);
  }

  destroy() {
    EventBus.off('drop:queue-updated', this._onUpdate, this);
  }
}
