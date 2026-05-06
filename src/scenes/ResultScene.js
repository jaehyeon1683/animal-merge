import Phaser from 'phaser';
import { SCENE_KEYS, SCREEN, COLORS } from '../config/constants.js';
import * as Save from '../managers/SaveManager.js';

export default class ResultScene extends Phaser.Scene {
  constructor() { super(SCENE_KEYS.RESULT); }
  init(data) { this.runData = data || {}; }

  create() {
    const cx = SCREEN.WIDTH / 2;
    this.cameras.main.setBackgroundColor(COLORS.BG);

    // 슬라이드 인 — 카메라 fade
    this.cameras.main.fadeIn(400, 255, 245, 230);

    const score = this.runData.score || 0;
    const highest = this.runData.highestTier || 0;
    const newRecord = Save.setHighScore(score);
    Save.recordRun(score);
    const save = Save.load();

    this.add
      .text(cx, 120, '결과', {
        fontFamily: 'sans-serif', fontSize: '32px', fontStyle: 'bold', color: '#4a3520',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 240, `점수\n${score}`, {
        fontFamily: 'sans-serif', fontSize: '22px', color: '#4a3520', align: 'center',
      })
      .setOrigin(0.5);

    if (newRecord) {
      this.add
        .text(cx, 320, '🎉 신기록!', {
          fontFamily: 'sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#ff6b6b',
        })
        .setOrigin(0.5);
    }

    this.add
      .text(cx, 380, `🏆 최고 ${save.highScore}\n🐾 도감 ${Object.keys(save.collected || {}).length}/11`, {
        fontFamily: 'sans-serif', fontSize: '14px', color: '#8b6f47', align: 'center',
      })
      .setOrigin(0.5);

    // 다시 시작
    const retryBtn = this.add
      .rectangle(cx, 540, 220, 56, COLORS.ACCENT_GOLD, 1)
      .setStrokeStyle(3, 0xc9a574)
      .setInteractive({ useHandCursor: true });
    this.add.text(cx, 540, '🔄 다시 시작', {
      fontFamily: 'sans-serif', fontSize: '18px', fontStyle: 'bold', color: '#4a3520',
    }).setOrigin(0.5);
    retryBtn.on('pointerdown', () => this.scene.start(SCENE_KEYS.GAME));

    // 타이틀
    const homeBtn = this.add
      .text(cx, 620, '🏠 타이틀로', {
        fontFamily: 'sans-serif', fontSize: '14px', color: '#8b6f47',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    homeBtn.on('pointerdown', () => this.scene.start(SCENE_KEYS.TITLE));

    // 도감
    const colBtn = this.add
      .text(cx, 660, '📖 도감', {
        fontFamily: 'sans-serif', fontSize: '14px', color: '#8b6f47',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    colBtn.on('pointerdown', () => this.scene.start(SCENE_KEYS.COLLECTION));
  }
}
