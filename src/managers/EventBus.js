// Phaser 의존 없는 lightweight pub/sub 이벤트 버스
class EventBusSingleton {
  constructor() {
    this.listeners = new Map();
  }

  on(event, fn, ctx) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push({ fn, ctx });
  }

  off(event, fn, ctx) {
    if (!this.listeners.has(event)) return;
    const arr = this.listeners.get(event).filter((l) => !(l.fn === fn && l.ctx === ctx));
    this.listeners.set(event, arr);
  }

  emit(event, payload) {
    const arr = this.listeners.get(event);
    if (!arr) return;
    for (const { fn, ctx } of arr.slice()) {
      try { fn.call(ctx, payload); }
      catch (e) { /* eslint-disable-next-line no-console */ console.error(`[EventBus] ${event}`, e); }
    }
  }

  clear() { this.listeners.clear(); }
}

const EventBus = new EventBusSingleton();
export default EventBus;
