import Phaser from 'phaser';
import { SCENE_KEYS, SCREEN, COLORS } from '../config/constants.js';
import AudioManager from '../managers/AudioManager.js';
import { getSoundOn, setSoundOn, load as loadSave } from '../managers/SaveManager.js';

export default class TitleScene extends Phaser.Scene {
  constructor() { super(SCENE_KEYS.TITLE); }

  create() {
    const cx = SCREEN.WIDTH / 2;
    this.cameras.main.setBackgroundColor(COLORS.BG);

    // 배경 PNG (있으면 깔기)
    if (this.textures.exists('bg_title')) {
      this.add.image(SCREEN.WIDTH / 2, SCREEN.HEIGHT / 2, 'bg_title')
        .setDisplaySize(SCREEN.WIDTH, SCREEN.HEIGHT)
        .setAlpha(0.7).setDepth(-100);
    }

    // 사운드 초기 적용
    AudioManager.setMuted(!getSoundOn());

    // 사운드 토글 (우상단)
    const sndBg = this.add
      .rectangle(SCREEN.WIDTH - 32, 36, 44, 44, 0xffffff, 0.6)
      .setStrokeStyle(2, COLORS.TEXT_DIM)
      .setInteractive({ useHandCursor: true });
    const sndLabel = this.add
      .text(SCREEN.WIDTH - 32, 36, getSoundOn() ? '🔊' : '🔇', {
        fontFamily: 'sans-serif', fontSize: '20px',
      })
      .setOrigin(0.5);
    sndBg.on('pointerdown', () => {
      const muted = AudioManager.toggleMute();
      setSoundOn(!muted);
      sndLabel.setText(muted ? '🔇' : '🔊');
      AudioManager.uiClick();
    });

    // 타이틀
    this.add
      .text(cx, 220, '동물합치기', {
        fontFamily: 'sans-serif',
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#4a3520',
      })
      .setOrigin(0.5);

    this.add
      .text(cx, 280, '같은 동물끼리 합쳐서\n전설을 만들어보자!', {
        fontFamily: 'sans-serif',
        fontSize: '14px',
        color: '#8b6f47',
        align: 'center',
      })
      .setOrigin(0.5);

    // 최고 점수
    const save = loadSave();
    this.add
      .text(cx, 360, `🏆 최고 ${save.highScore || 0}    🐾 ${Object.keys(save.collected || {}).length}/11`, {
        fontFamily: 'sans-serif',
        fontSize: '14px',
        color: '#c9a574',
      })
      .setOrigin(0.5);

    // 시작 버튼
    const startBtn = this.add
      .rectangle(cx, 540, 240, 64, COLORS.ACCENT_GOLD, 1)
      .setStrokeStyle(3, 0xc9a574)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(cx, 540, '게임 시작', {
        fontFamily: 'sans-serif', fontSize: '22px', fontStyle: 'bold', color: '#4a3520',
      })
      .setOrigin(0.5);
    startBtn.on('pointerdown', () => {
      AudioManager.uiClick();
      this.scene.start(SCENE_KEYS.GAME);
    });

    // 도감 버튼
    const colBtn = this.add
      .rectangle(cx, 620, 200, 48, 0xffffff, 0.9)
      .setStrokeStyle(2, COLORS.TEXT_DIM)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(cx, 620, '📖 도감', {
        fontFamily: 'sans-serif', fontSize: '16px', color: '#8b6f47',
      })
      .setOrigin(0.5);
    colBtn.on('pointerdown', () => {
      AudioManager.uiClick();
      this.scene.start(SCENE_KEYS.COLLECTION);
    });

    this.add
      .text(cx, SCREEN.HEIGHT - 40, 'v0.1 — Phase 0 (Boot)', {
        fontFamily: 'sans-serif', fontSize: '11px', color: '#c9a574',
      })
      .setOrigin(0.5);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.removeAllListeners();
    });
  }
}
