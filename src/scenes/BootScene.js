import Phaser from 'phaser';
import { SCENE_KEYS, COLORS } from '../config/constants.js';

// BootScene — placeholder 텍스처 + 모든 PNG 에셋 프리로드.
// 코드 전반 textures.exists() 가드 덕분에 PNG 없으면 폴백 도형으로 자동 동작.
export default class BootScene extends Phaser.Scene {
  constructor() { super(SCENE_KEYS.BOOT); }

  preload() {
    this.createPlaceholderTextures();
    this.buildLoaderUI();
    this.preloadAnimals();
    this.preloadSpecials();
    this.preloadBackgrounds();
    this.preloadUI();
    this.preloadEffects();
    // 진행도 + 에러 핸들러
    this.load.on('progress', (v) => {
      if (this.progressBar) this.progressBar.setSize(Math.max(1, 200 * v), 8);
      if (this.progressText) this.progressText.setText(`${Math.round(v * 100)}%`);
    });
    this.load.on('loaderror', (file) => {
      // eslint-disable-next-line no-console
      console.warn('[BootScene] load fail (skip):', file.key, file.src);
    });
  }

  create() {
    this.scene.start(SCENE_KEYS.TITLE);
  }

  buildLoaderUI() {
    const cx = 195;
    const cy = 422;
    this.add.text(cx, cy - 40, 'Loading…', {
      fontFamily: 'serif', fontSize: '18px', color: '#4a3520',
    }).setOrigin(0.5);
    this.add.rectangle(cx, cy, 200, 8, 0xddd0b0, 1).setOrigin(0.5);
    this.progressBar = this.add.rectangle(cx - 100, cy, 0, 8, 0xc9a574, 1).setOrigin(0, 0.5);
    this.progressText = this.add.text(cx, cy + 18, '0%', {
      fontFamily: 'sans-serif', fontSize: '11px', color: '#8b6f47',
    }).setOrigin(0.5);
  }

  // 폴백 텍스처 — PNG 없을 때 placeholder 색깔 원
  createPlaceholderTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 1, 1);
    g.generateTexture('pixel_white', 1, 1);
    g.clear();
    for (let t = 1; t <= 11; t += 1) {
      const color = COLORS.TIER_COLORS[t - 1];
      const radius = 64;
      const size = radius * 2;
      g.clear();
      g.fillStyle(color, 1);
      g.fillCircle(radius, radius, radius - 2);
      g.lineStyle(2, 0x000000, 0.4);
      g.strokeCircle(radius, radius, radius - 2);
      g.fillStyle(0x000000, 1);
      g.fillCircle(radius - radius * 0.25, radius - radius * 0.1, radius * 0.08);
      g.fillCircle(radius + radius * 0.25, radius - radius * 0.1, radius * 0.08);
      g.generateTexture(`placeholder_tier${t}`, size, size);
    }
    g.destroy();
  }

  // 기본 동물 11종 — animals.json 의 spriteKey 와 매핑
  preloadAnimals() {
    const animals = [
      'animal_hamster', 'animal_baby_rabbit', 'animal_baby_cat', 'animal_baby_dog',
      'animal_rabbit', 'animal_cat', 'animal_dog', 'animal_fox',
      'animal_bear', 'animal_lion', 'animal_legend',
    ];
    for (const k of animals) {
      this.load.image(k, `assets/animals/${k}.png`);
    }
  }

  // 특별 동물 12종 — special-animals.json 의 spriteKey 와 매핑
  preloadSpecials() {
    const specials = [
      'placeholder_golden_hamster', 'placeholder_rainbow_rabbit', 'placeholder_starlit_cat',
      'placeholder_legendary_dragon', 'placeholder_fire_bear', 'placeholder_angel_rabbit',
      'placeholder_ghost_hamster', 'placeholder_demon_cat', 'placeholder_crowned_lion',
      'placeholder_snowflake_fox', 'placeholder_cherry_dog', 'placeholder_triple_lion',
    ];
    for (const k of specials) {
      this.load.image(k, `assets/specials/${k}.png`);
    }
  }

  // 배경 3종
  preloadBackgrounds() {
    const bgs = ['bg_title', 'bg_game', 'bg_collection'];
    for (const k of bgs) this.load.image(k, `assets/bg/${k}.png`);
  }

  // UI 5종
  preloadUI() {
    const uis = [
      'ui_button_primary', 'ui_button_secondary', 'ui_score_panel',
      'ui_sound_toggle', 'ui_pause_button',
    ];
    for (const k of uis) this.load.image(k, `assets/ui/${k}.png`);
  }

  // 이펙트 3종
  preloadEffects() {
    const fx = ['fx_star', 'fx_heart', 'fx_sparkle'];
    for (const k of fx) this.load.image(k, `assets/effects/${k}.png`);
  }
}
