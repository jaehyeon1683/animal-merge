import EventBus from '../managers/EventBus.js';
import { SCREEN, CONTAINER, GAMEOVER, COLORS, DEPTH } from '../config/constants.js';

// 게임오버 라인 — 점선 + 경고 시 깜빡임
export default class GameOverLine {
  constructor(scene) {
    this.scene = scene;
    const lineY = CONTAINER.TOP + GAMEOVER.LINE_Y_OFFSET;
    const x0 = CONTAINER.X_OFFSET + CONTAINER.WALL_THICKNESS;
    const x1 = CONTAINER.X_OFFSET + CONTAINER.WIDTH - CONTAINER.WALL_THICKNESS;

    // 점선 그래픽
    this.gfx = scene.add.graphics().setDepth(DEPTH.HUD);
    this.gfx.lineStyle(2, COLORS.GAMEOVER_LINE, 0.6);
    const dashLen = 8, gapLen = 6;
    for (let x = x0; x < x1; x += dashLen + gapLen) {
      this.gfx.lineBetween(x, lineY, Math.min(x + dashLen, x1), lineY);
    }
    this.lineY = lineY;

    this._onWarn = () => this._startBlink();
    this._onSafe = () => this._stopBlink();
    EventBus.on('gameover:warning-start', this._onWarn, this);
    EventBus.on('gameover:warning-end', this._onSafe, this);
  }

  _startBlink() {
    if (this.tween) return;
    this.tween = this.scene.tweens.add({
      targets: this.gfx,
      alpha: 0.3,
      duration: 300,
      yoyo: true,
      repeat: -1,
    });
  }

  _stopBlink() {
    if (this.tween) {
      this.tween.stop();
      this.tween = null;
    }
    this.gfx.setAlpha(1);
  }

  destroy() {
    EventBus.off('gameover:warning-start', this._onWarn, this);
    EventBus.off('gameover:warning-end', this._onSafe, this);
    if (this.tween) this.tween.stop();
    if (this.gfx) this.gfx.destroy();
  }
}
