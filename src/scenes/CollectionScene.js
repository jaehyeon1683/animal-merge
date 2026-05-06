import Phaser from 'phaser';
import { SCENE_KEYS, SCREEN, COLORS, DEPTH } from '../config/constants.js';
import * as Save from '../managers/SaveManager.js';
import { getAllAnimals, getAllSpecials } from '../managers/DataRegistry.js';

export default class CollectionScene extends Phaser.Scene {
  constructor() { super(SCENE_KEYS.COLLECTION); }

  create() {
    const cx = SCREEN.WIDTH / 2;
    this.cameras.main.setBackgroundColor(COLORS.BG);

    if (this.textures.exists('bg_collection')) {
      this.add.image(SCREEN.WIDTH / 2, SCREEN.HEIGHT / 2, 'bg_collection')
        .setDisplaySize(SCREEN.WIDTH, SCREEN.HEIGHT)
        .setAlpha(0.6).setDepth(-100);
    }

    this.add.text(cx, 60, '📖 동물 도감', {
      fontFamily: 'sans-serif', fontSize: '26px', fontStyle: 'bold', color: '#4a3520',
    }).setOrigin(0.5);

    const save = Save.load();
    const collected = save.collected || {};
    const list = getAllAnimals();
    const total = list.length;
    const owned = list.filter((a) => collected[a.id]).length;

    this.add.text(cx, 96, `${owned} / ${total} 종 발견`, {
      fontFamily: 'sans-serif', fontSize: '13px', color: '#8b6f47',
    }).setOrigin(0.5);

    // 그리드 (4 열)
    const cols = 4;
    const cellW = 80;
    const cellH = 90;
    const startX = (SCREEN.WIDTH - cols * cellW) / 2 + cellW / 2;
    const startY = 160;

    list.forEach((a, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * cellW;
      const y = startY + row * cellH;
      const found = !!collected[a.id];

      // 셀 배경
      this.add.rectangle(x, y, cellW - 8, cellH - 10, 0xffffff, found ? 0.95 : 0.5)
        .setStrokeStyle(1, found ? 0xc9a574 : 0xddd0b0);

      // PNG 가 있으면 PNG, 없으면 placeholder
      const texKey = this.textures.exists(a.spriteKey) ? a.spriteKey : `placeholder_tier${a.tier}`;
      if (found) {
        this.add.image(x, y - 12, texKey).setDisplaySize(48, 48);
        this.add.text(x, y + 22, a.name, {
          fontFamily: 'sans-serif', fontSize: '10px', color: '#4a3520',
        }).setOrigin(0.5);
      } else {
        const ph = this.add.image(x, y - 12, texKey).setDisplaySize(48, 48);
        ph.setTint(0x222222).setAlpha(0.45);
        this.add.text(x, y + 22, '???', {
          fontFamily: 'sans-serif', fontSize: '10px', color: '#a89e8c',
        }).setOrigin(0.5);
      }
    });

    // 특별 동물 섹션
    const specials = getAllSpecials();
    const specialOwned = save.specialUnlocked || {};
    const specialOwnedCount = specials.filter((s) => specialOwned[s.id]).length;
    const specY = startY + Math.ceil(list.length / cols) * cellH + 20;
    this.add.text(cx, specY, `🌟 특별 동물  ${specialOwnedCount}/${specials.length}`, {
      fontFamily: 'sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#c9a574',
    }).setOrigin(0.5);
    specials.forEach((s, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * cellW;
      const y = specY + 30 + row * cellH;
      const found = !!specialOwned[s.id];
      this.add.rectangle(x, y, cellW - 8, cellH - 10, 0xfff8e0, found ? 0.95 : 0.5)
        .setStrokeStyle(1, found ? 0xffd86b : 0xddd0b0);
      const tex = this.textures.exists(s.spriteKey) ? s.spriteKey : `placeholder_tier${s.baseTier}`;
      const ico = this.add.image(x, y - 12, tex).setDisplaySize(48, 48);
      if (!found) { ico.setTint(0x555555).setAlpha(0.5); }
      this.add.text(x, y + 22, found ? s.name : '???', {
        fontFamily: 'sans-serif', fontSize: '9px',
        color: found ? '#4a3520' : '#a89e8c',
      }).setOrigin(0.5);
    });

    // 뒤로
    const back = this.add.rectangle(cx, SCREEN.HEIGHT - 60, 200, 44, COLORS.ACCENT_GOLD, 1)
      .setStrokeStyle(2, 0xc9a574)
      .setInteractive({ useHandCursor: true });
    this.add.text(cx, SCREEN.HEIGHT - 60, '◁ 타이틀로', {
      fontFamily: 'sans-serif', fontSize: '15px', fontStyle: 'bold', color: '#4a3520',
    }).setOrigin(0.5);
    back.on('pointerdown', () => this.scene.start(SCENE_KEYS.TITLE));
  }
}
