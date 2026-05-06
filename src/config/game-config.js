import Phaser from 'phaser';
import { SCREEN, COLORS } from './constants.js';

// Phaser.Game config — Matter.js 물리 엔진 사용
export function createGameConfig(scenes) {
  return {
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: COLORS.BG,
    width: SCREEN.WIDTH,
    height: SCREEN.HEIGHT,
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: SCREEN.WIDTH,
      height: SCREEN.HEIGHT,
    },
    physics: {
      default: 'matter',
      matter: {
        // 기본 중력 (씬에서 physics-config 로 덮어씀)
        gravity: { x: 0, y: 1 },
        debug: false,
        // 합체/충돌 감지를 위해 sleep 비활성 (성능 영향 시 재검토)
        enableSleeping: false,
        positionIterations: 8,
        velocityIterations: 6,
      },
    },
    input: {
      activePointers: 2,
      touch: { capture: true },
    },
    fps: {
      target: 60,
      forceSetTimeOut: false,
    },
    render: {
      antialias: false,
    },
    scene: scenes,
  };
}
