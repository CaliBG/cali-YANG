// The folder opens with CSS. Only load the zero-gravity simulation after the
// entrance finishes, so neither Matter nor its animation loop blocks the hero.
import Matter from "matter-js";

const { Bodies, Body, Composite, Engine } = Matter;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function floatCards(list: HTMLElement, cards: HTMLButtonElement[]) {
  const engine = Engine.create({ gravity: { x: 0, y: 0 } });
  const width = list.clientWidth;
  const height = list.clientHeight;
  const homes = cards.map((el) => {
    const slot = el.parentElement!;
    return { x: slot.offsetLeft + slot.offsetWidth / 2, y: slot.offsetTop + slot.offsetHeight / 2,
      w: el.offsetWidth, h: el.offsetHeight };
  });
  const bodies = homes.map(({ x, y, w, h }) => Bodies.rectangle(x, y, w + 5, h + 10, {
    chamfer: { radius: 14 }, restitution: .55, friction: 0, frictionAir: .11, inertia: Infinity,
  }));
  Composite.add(engine.world, bodies);

  let frame = 0, last = 0, held = -1;
  const start = performance.now();
  function position(i: number, x: number, y: number) {
    const { w, h } = homes[i];
    const body = bodies[i];
    const bx = clamp(x, w / 2 + 5, width - w / 2 - 5);
    const by = clamp(y, h / 2 - 4, height - h / 2 + 4);
    if (x !== bx || y !== by || i === held) Body.setPosition(body, { x: bx, y: by });
    if (x !== bx || y !== by) Body.setVelocity(body, { x: x !== bx ? 0 : body.velocity.x, y: y !== by ? 0 : body.velocity.y });
  }
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / 32) return;
    last = now;
    const t = (now - start) / 1000;
    // Weak springs bring dragged cards back to their own slots. Keep the small
    // drift in phase with time rather than frame rate.
    bodies.forEach((body, i) => {
      if (i === held) return;
      const home = homes[i], phase = i * 2.4;
      const drift = Math.min(1, t * 2) * (width < 520 ? 2 : 4);
      const k = body.mass * .000065;
      Body.applyForce(body, body.position, {
        x: (home.x + Math.sin(t * .88 + phase) * drift - body.position.x) * k,
        y: (home.y + Math.cos(t * 1.13 + phase) * drift - body.position.y) * k,
      });
    });
    Engine.update(engine, 1000 / 60);
    Engine.update(engine, 1000 / 60);
    bodies.forEach((body, i) => {
      position(i, body.position.x, body.position.y);
      const x = (body.position.x - homes[i].x).toFixed(2);
      const y = (body.position.y - homes[i].y).toFixed(2);
      cards[i].style.translate = `${x}px ${y}px`;
    });
  }
  frame = requestAnimationFrame(tick);

  return {
    grab(i: number) {
      held = i;
      Body.setStatic(bodies[i], true);
      return { ...bodies[i].position };
    },
    move(x: number, y: number) {
      if (held >= 0) position(held, x, y);
    },
    release() {
      if (held >= 0) Body.setStatic(bodies[held], false);
      held = -1;
    },
    destroy() {
      cancelAnimationFrame(frame);
      Composite.clear(engine.world, false, true);
      Engine.clear(engine);
      cards.forEach((el) => { el.style.removeProperty("translate"); el.removeAttribute("data-drag"); });
    },
  };
}
