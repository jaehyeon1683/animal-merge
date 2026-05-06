import Phaser from 'phaser';
import { SCENE_KEYS, SCREEN, COLORS } from '../config/constants.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() { super(SCENE_KEYS.GAMEOVER); }

  init(data) { this.runData = data || {}; }

  create() {
    this.add.rectangle(0, 0, SCREEN.WIDTH, SCREEN.HEIGHT, 0x000000, 0.7).setOrigin(0, 0);
    this.add.text(SCREEN.WIDTH / 2, SCREEN.HEIGHT / 2 - 40, 'GAME OVER', {
      fontFamily: 'sans-serif', fontSize: '40px', fontStyle: 'bold',
      color: '#ff6b6b', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5);
    this.time.delayedCall(1500, () => {
      this.scene.start(SCENE_KEYS.RESULT, this.runData);
    });
  }
}
