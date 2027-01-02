// Wind streaks, top view, north up. Group similar opacities so a frame
// writes four paths, regardless of how many streaks the exercise uses.
import { loop } from "./base.js?v=026efb1c50";
import { s } from "../core/util.js?v=026efb1c50";

export function windField(F, parent, { x = 0, y = 0, w = 1600, h = 900, n = 60, from = 270, kt = 10, op = 0.55 } = {}) {
  const g = s("g", { opacity: op, fill: "none", stroke: "#ffad42", "stroke-width": 2.2, "stroke-linecap": "round" }, parent);
  let seed = 7;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const bands = [0.34, 0.53, 0.72, 0.91].map(opacity => ({ path: s("path", { opacity }, g), points: [] }));
  for (let i = 0; i < n; ++i) {
    const point = { x: x + w * random(), y: y + h * random() };
    bands[Math.floor(bands.length * random())].points.push(point);
  }

  let vx = 0, vy = 0, pending = 0, trail = "";
  const run = loop(F, (_, dt) => {
    pending += dt;
    if (pending < 33) return;
    draw(pending);
    pending = 0;
  }, { ambient: 16000, quiet: true });
  function set(f, speed) {
    const to = (f + 180) * Math.PI / 180;
    const tail = 8 + speed * 1.6;
    trail = `l${(-Math.sin(to) * tail).toFixed(2)} ${(Math.cos(to) * tail).toFixed(2)}`;
    vx = Math.sin(to) * speed * 0.06;
    vy = -Math.cos(to) * speed * 0.06;
    g.style.display = speed > 0 ? "" : "none";
    pending = 0;
    if (speed <= 0) return run.stop();
    draw(0);
    run.start();
  }
  function draw(dt) {
    for (const {path, points} of bands) {
      let d = "";
      for (const p of points) {
        p.x = x + (p.x - x + vx * dt + w) % w;
        p.y = y + (p.y - y + vy * dt + h) % h;
        d += `M${p.x.toFixed(1)} ${p.y.toFixed(1)}${trail}`;
      }
      path.setAttribute("d", d);
    }
  }
  set(from, kt);
  return { set, g };
}
