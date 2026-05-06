import EventBus from '../managers/EventBus.js';
import * as Save from '../managers/SaveManager.js';
import { SCREEN, COLORS, DEPTH } from '../config/constants.js';

// 점수 HUD — 좌측: 현재 점수, 우측: 최고 기록
export default class ScoreHUD {
  constructor(scene) {
    this.scene = scene;
    const save = Save.load();
    this.scoreText = scene.add
      .text(20, 30, '0', {
        fontFamily: 'sans-serif', fontSize: '32px', fontStyle: 'bold', color: '#4a3520',
      })
      .setDepth(DEPTH.HUD);
    scene.add.text(20, 12, '점수', {
      fontFamily: 'sans-serif', fontSize: '11px', color: '#8b6f47',
    }).setDepth(DEPTH.HUD);

    this.highText = scene.add
      .text(SCREEN.WIDTH - 20, 30, `${save.highScore || 0}`, {
        fontFamily: 'sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#c9a574',
      })
      .setOrigin(1, 0)
      .setDepth(DEPTH.HUD);
    scene.add.text(SCREEN.WIDTH - 20, 12, '🏆 최고', {
      fontFamily: 'sans-serif', fontSize: '11px', color: '#8b6f47',
    }).setOrigin(1, 0).setDepth(DEPTH.HUD);

    this._onScore = (p) => this._update(p);
    EventBus.on('score:updated', this._onScore, this);
  }

  _update({ score }) {
    // 카운트업 애니메이션 — 200ms
    const prev = parseInt(this.scoreText.text, 10) || 0;
    if (prev === score) return;
    if (this._countTween) this._countTween.stop();
    const obj = { val: prev };
    this._countTween = this.scene.tweens.add({
      targets: obj, val: score, duration: 200,
      onUpdate: () => this.scoreText.setText(`${Math.floor(obj.val)}`),
      onComplete: () => { this.scoreText.setText(`${score}`); this._countTween = null; },
    });
    // 점수 펄스
    this.scoreText.setScale(1.15);
    this.scene.tweens.add({
      targets: this.scoreText, scale: 1.0, duration: 180, ease: 'Cubic.easeOut',
    });
  }

  destroy() {
    EventBus.off('score:updated', this._onScore, this);
  }
}
