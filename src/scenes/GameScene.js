import Phaser from 'phaser';
import { SCENE_KEYS, SCREEN, CONTAINER, COLORS, DEPTH } from '../config/constants.js';
import EventBus from '../managers/EventBus.js';
import AudioManager from '../managers/AudioManager.js';
import * as Save from '../managers/SaveManager.js';
import PhysicsSystem from '../systems/PhysicsSystem.js';
import DropSystem from '../systems/DropSystem.js';
import MergeSystem from '../systems/MergeSystem.js';
import ScoreSystem from '../systems/ScoreSystem.js';
import GameOverSystem from '../systems/GameOverSystem.js';
import EffectSystem from '../systems/EffectSystem.js';
import CollectionSystem from '../systems/CollectionSystem.js';
import ScoreHUD from '../ui/ScoreHUD.js';
import NextPreview from '../ui/NextPreview.js';
import GameOverLine from '../ui/GameOverLine.js';

// 메인 게임 — 드롭/합체/점수/게임오버 통합
export default class GameScene extends Phaser.Scene {
  constructor() { super(SCENE_KEYS.GAME); }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.BG);

    // 안전 — 이전 씬에서 등록된 게임 이벤트 잔재 정리 (singletone EventBus 보호)
    EventBus.clear();

    // 배경 PNG
    if (this.textures.exists('bg_game')) {
      this.add.image(SCREEN.WIDTH / 2, SCREEN.HEIGHT / 2, 'bg_game')
        .setDisplaySize(SCREEN.WIDTH, SCREEN.HEIGHT)
        .setAlpha(0.6).setDepth(-100);
    }

    // 컨테이너 (벽/바닥)
    this.buildContainer();

    // 시스템
    this.physicsSystem = new PhysicsSystem(this);
    this.scoreSystem = new ScoreSystem(this);
    this.mergeSystem = new MergeSystem(this, this.physicsSystem);
    this.dropSystem = new DropSystem(this, this.physicsSystem);
    this.gameOverSystem = new GameOverSystem(this, this.physicsSystem);
    this.effectSystem = new EffectSystem(this);
    this.collectionSystem = new CollectionSystem(this.scoreSystem, this.physicsSystem);

    // UI
    this.scoreHUD = new ScoreHUD(this);
    this.nextPreview = new NextPreview(this, this.dropSystem.nextTier);
    this.gameOverLine = new GameOverLine(this);

    // 콤보 팝업
    this._floatingTexts = [];
    this._onScore = (p) => this._showComboPopup(p);
    EventBus.on('score:updated', this._onScore, this);

    // 합체 알림 (작은 텍스트)
    this._onMerge = (p) => this._showMergeFlash(p);
    EventBus.on('merge:resolved', this._onMerge, this);

    // 신규 도감 해금 검사
    this._onMergeForCollection = (p) => this._checkUnlock(p);
    EventBus.on('merge:resolved', this._onMergeForCollection, this);

    // 게임오버
    this._onGameOver = () => this._goGameOver();
    EventBus.on('gameover:fire', this._onGameOver, this);

    // 특별 동물 해금
    this._onSpecial = (p) => this._showSpecialUnlock(p);
    EventBus.on('special:unlocked', this._onSpecial, this);

    // 백그라운드 자동 일시정지 (모바일 안전)
    this._onVisibility = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden) {
        this.matter.world.enabled = false;
        if (this.dropSystem) this.dropSystem.setDisabled(true);
      } else {
        this.matter.world.enabled = true;
        if (this.dropSystem && !this.gameOverSystem.over) this.dropSystem.setDisabled(false);
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibility);
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this._cleanup());
  }

  buildContainer() {
    const { X_OFFSET, TOP, WIDTH: CW, HEIGHT: CH, WALL_THICKNESS: T } = CONTAINER;
    const leftX = X_OFFSET + T / 2;
    const rightX = X_OFFSET + CW - T / 2;
    const bottomY = TOP + CH - T / 2;

    // 컨테이너 배경
    this.add
      .rectangle(SCREEN.WIDTH / 2, TOP + CH / 2, CW, CH, COLORS.CONTAINER_BG, 0.6)
      .setDepth(DEPTH.CONTAINER);

    // Matter static walls
    this.matter.add.rectangle(leftX, TOP + CH / 2, T, CH, { isStatic: true, label: 'wall_left' });
    this.matter.add.rectangle(rightX, TOP + CH / 2, T, CH, { isStatic: true, label: 'wall_right' });
    this.matter.add.rectangle(SCREEN.WIDTH / 2, bottomY, CW, T, { isStatic: true, label: 'floor' });

    // 시각용 벽
    this.add.rectangle(leftX, TOP + CH / 2, T, CH, COLORS.WALL).setDepth(DEPTH.CONTAINER);
    this.add.rectangle(rightX, TOP + CH / 2, T, CH, COLORS.WALL).setDepth(DEPTH.CONTAINER);
    this.add.rectangle(SCREEN.WIDTH / 2, bottomY, CW, T, COLORS.WALL).setDepth(DEPTH.CONTAINER);
  }

  _showComboPopup({ gained, chain, label, x, y }) {
    if (!gained) return;
    const px = x || SCREEN.WIDTH / 2;
    const py = y || (CONTAINER.TOP + CONTAINER.HEIGHT / 2);
    const fontSize = chain >= 4 ? '32px' : (chain >= 3 ? '24px' : (chain >= 2 ? '20px' : '16px'));
    const color = chain >= 4 ? '#ff4444' : (chain >= 3 ? '#ff8800' : (chain >= 2 ? '#ffd86b' : '#4a3520'));
    const text = label ? `${label} +${gained}` : `+${gained}`;
    const t = this.add
      .text(px, py - 20, text, {
        fontFamily: 'sans-serif', fontSize, fontStyle: 'bold', color, stroke: '#000', strokeThickness: 2,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.EFFECT);
    this.tweens.add({
      targets: t,
      y: py - 60,
      alpha: 0,
      duration: 700,
      onComplete: () => t.destroy(),
    });
  }

  _showMergeFlash({ toTier, x, y }) {
    Save.recordMerge(toTier);
  }

  _checkUnlock({ toTier }) {
    const tierId = `tier${toTier}`;
    if (Save.unlockTier(tierId)) {
      AudioManager.unlockNew();
      EventBus.emit('collection:unlocked', { tierId, tier: toTier });
      // 큰 카드 팝업 — 화면 중앙 + 어두운 오버레이 + 동물 크게 + 별 파티클
      const cx = SCREEN.WIDTH / 2;
      const cy = SCREEN.HEIGHT / 2;
      const overlay = this.add.rectangle(cx, cy, SCREEN.WIDTH, SCREEN.HEIGHT, 0x000000, 0.5)
        .setDepth(DEPTH.OVERLAY);
      const ring = this.add.circle(cx, cy, 80, 0xffd86b, 1).setDepth(DEPTH.OVERLAY + 1);
      const animalImg = this.add.image(cx, cy, `placeholder_tier${toTier}`)
        .setDisplaySize(120, 120).setDepth(DEPTH.OVERLAY + 2);
      const newBadge = this.add.text(cx + 60, cy - 60, 'NEW!', {
        fontFamily: 'sans-serif', fontSize: '24px', fontStyle: 'bold',
        color: '#ff4444', stroke: '#fff', strokeThickness: 4,
      }).setOrigin(0.5).setDepth(DEPTH.OVERLAY + 3).setRotation(-0.2);
      // 별 파티클 6개 방사
      const stars = [];
      for (let i = 0; i < 6; i += 1) {
        const angle = (Math.PI * 2 * i) / 6 + Math.PI / 6;
        const sx = cx + Math.cos(angle) * 70;
        const sy = cy + Math.sin(angle) * 70;
        const s = this.add.text(sx, sy, '⭐', { fontFamily: 'sans-serif', fontSize: '20px' })
          .setOrigin(0.5).setDepth(DEPTH.OVERLAY + 1);
        stars.push(s);
        this.tweens.add({
          targets: s, x: cx + Math.cos(angle) * 130, y: cy + Math.sin(angle) * 130,
          alpha: 0, duration: 800, ease: 'Cubic.easeOut',
        });
      }
      // 등장 펄스
      animalImg.setScale(0);
      this.tweens.add({ targets: animalImg, scale: 1, duration: 300, ease: 'Back.easeOut' });
      // 1.6s 후 페이드 아웃
      this.time.delayedCall(1600, () => {
        this.tweens.add({
          targets: [overlay, ring, animalImg, newBadge, ...stars],
          alpha: 0, duration: 300,
          onComplete: () => {
            overlay.destroy(); ring.destroy(); animalImg.destroy(); newBadge.destroy();
            stars.forEach((s) => s.destroy());
          },
        });
      });
    }
  }

  _showSpecialUnlock({ special }) {
    AudioManager.unlockNew();
    const cx = SCREEN.WIDTH / 2;
    const overlay = this.add
      .rectangle(cx, SCREEN.HEIGHT / 2, SCREEN.WIDTH, 120, 0x000000, 0.7)
      .setDepth(DEPTH.OVERLAY);
    const titleText = this.add
      .text(cx, SCREEN.HEIGHT / 2 - 24, `🌟 특별 동물 해금!`, {
        fontFamily: 'sans-serif', fontSize: '14px', color: '#ffd86b',
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.OVERLAY + 1);
    const nameText = this.add
      .text(cx, SCREEN.HEIGHT / 2 + 4, special.name, {
        fontFamily: 'sans-serif', fontSize: '22px', fontStyle: 'bold',
        color: '#ffffff', stroke: '#000', strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(DEPTH.OVERLAY + 1);
    this.time.delayedCall(2200, () => {
      this.tweens.add({
        targets: [overlay, titleText, nameText],
        alpha: 0, duration: 300,
        onComplete: () => { overlay.destroy(); titleText.destroy(); nameText.destroy(); },
      });
    });
  }

  _goGameOver() {
    AudioManager.gameOver();
    if (this.dropSystem) this.dropSystem.setDisabled(true);
    const score = this.scoreSystem.score;
    const highestTier = this.scoreSystem.highestTier;
    Save.setBestChain(this.scoreSystem.maxChain);
    this.time.delayedCall(800, () => {
      this.scene.start(SCENE_KEYS.GAMEOVER, { score, highestTier });
    });
  }

  update() {
    if (this.physicsSystem) this.physicsSystem.syncAll();
    if (this.gameOverSystem) this.gameOverSystem.update();
  }

  _cleanup() {
    EventBus.off('score:updated', this._onScore, this);
    EventBus.off('merge:resolved', this._onMerge, this);
    EventBus.off('merge:resolved', this._onMergeForCollection, this);
    EventBus.off('gameover:fire', this._onGameOver, this);
    EventBus.off('special:unlocked', this._onSpecial, this);
    if (this._onVisibility && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibility);
      this._onVisibility = null;
    }
    if (this.dropSystem) this.dropSystem.destroy();
    if (this.mergeSystem) this.mergeSystem.destroy();
    if (this.scoreSystem) this.scoreSystem.destroy();
    if (this.gameOverSystem) this.gameOverSystem.destroy();
    if (this.scoreHUD) this.scoreHUD.destroy();
    if (this.nextPreview) this.nextPreview.destroy();
    if (this.gameOverLine) this.gameOverLine.destroy();
    if (this.effectSystem) this.effectSystem.destroy();
    if (this.collectionSystem) this.collectionSystem.destroy();
    if (this.physicsSystem) this.physicsSystem.destroy();
    this.matter.world.enabled = true;
  }
}
