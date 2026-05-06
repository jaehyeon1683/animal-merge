import { getPhysicsConfig } from '../managers/DataRegistry.js';

// 물리 환경 설정 + 동물 인스턴스 추적
export default class PhysicsSystem {
  constructor(scene) {
    this.scene = scene;
    this.animals = new Set(); // Animal 인스턴스 집합
    this._applyConfig();
  }

  _applyConfig() {
    const cfg = getPhysicsConfig();
    if (cfg.world?.gravity) {
      this.scene.matter.world.engine.gravity.x = cfg.world.gravity.x ?? 0;
      this.scene.matter.world.engine.gravity.y = cfg.world.gravity.y ?? 1;
    }
    if (cfg.engine) {
      const eng = this.scene.matter.world.engine;
      if (cfg.engine.positionIterations) eng.positionIterations = cfg.engine.positionIterations;
      if (cfg.engine.velocityIterations) eng.velocityIterations = cfg.engine.velocityIterations;
      if (cfg.engine.enableSleeping !== undefined) eng.enableSleeping = cfg.engine.enableSleeping;
    }
  }

  add(animal) {
    this.animals.add(animal);
  }

  remove(animal) {
    this.animals.delete(animal);
    animal.destroy();
  }

  getCount() { return this.animals.size; }

  syncAll() {
    for (const a of this.animals) a.syncSprite();
  }

  destroy() {
    for (const a of this.animals) a.destroy();
    this.animals.clear();
  }
}
