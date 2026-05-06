// 동물합치기 — 진입점
// DEV 모드 에러 오버레이
if (import.meta.env.DEV) {
  const showError = (msg) => {
    const div = document.createElement('div');
    div.style.cssText =
      'position:fixed;top:0;left:0;right:0;background:#8b1c2c;color:#fff;padding:12px;font:12px monospace;white-space:pre-wrap;z-index:9999;max-height:50vh;overflow:auto';
    div.textContent = '⚠ ERROR: ' + msg;
    document.body.appendChild(div);
  };
  window.addEventListener('error', (e) => showError(e.error?.stack || e.message));
  window.addEventListener('unhandledrejection', (e) => showError('Promise: ' + (e.reason?.stack || e.reason)));
}

import Phaser from 'phaser';
import { createGameConfig } from './config/game-config.js';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import GameScene from './scenes/GameScene.js';
import GameOverScene from './scenes/GameOverScene.js';
import ResultScene from './scenes/ResultScene.js';
import CollectionScene from './scenes/CollectionScene.js';

const config = createGameConfig([
  BootScene,
  TitleScene,
  GameScene,
  GameOverScene,
  ResultScene,
  CollectionScene,
]);

let game;
try {
  game = new Phaser.Game(config);
} catch (e) {
  // eslint-disable-next-line no-console
  console.error(e);
}

if (import.meta.env.DEV) {
  window.game = game;
}
