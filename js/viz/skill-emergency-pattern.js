import { ink, dim, muted, gold, blue, green, red, bg, num, many, poly, line, path, box, dot, label, arrow, tick, choice, range, trial } from "./plot.js?v=c2f8d58401";
import { overhead, badge } from "./drafting.js?v=c2f8d58401";

// Top view in nautical miles. The touchdown point is the origin; x grows
// along the landing direction and y grows toward the downwind leg.
const K = 180, TX = 200, TY = 84, W = 0.5, END = 0.8;
const CLEAN = 1000 / 1.5, FLAPS = 1000 / 1.2;
// With flaps down after the key position these legs use about 800, 1,000 and 1,200 ft.
const BASES = [0.29, 0.425, 0.56];
const TOL = 55, ROOM = 0.25;
const X = x => +(TX + x * K).toFixed(1), Y = y => +(TY + y * K).toFixed(1);
const ft = h => num(Math.round(h / 10) * 10) + " ft";

// Legs: [x0, y0, x1, y1, feet lost per NM]
function fly(h, legs) {
  const marks = [{ x: legs[0][0], y: legs[0][1], h }];
  const pts = [[X(legs[0][0]), Y(legs[0][1])]];
  let end = null;
  for (const [x0, y0, x1, y1, r] of legs) {
    const len = Math.hypot(x1 - x0, y1 - y0), cost = len * r;
    if (!end && cost >= h) {
      const f = h / cost;
      end = { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f };
      pts.push([X(end.x), Y(end.y)]);
    } else if (!end) pts.push([X(x1), Y(y1)]);
    h -= cost;
    marks.push({ x: x1, y: y1, h });
  }
  return { marks, pts, end };
}
const route = (b, late = CLEAN) =>
  [[0, W, -b, W, CLEAN], [-b, W, -b, W / 2, CLEAN], [-b, W / 2, -b, 0, late], [-b, 0, 0, 0, late], [0, 0, 3, 0, late]];

function ground(wind = 0) {
  let s = box(4, 30, 352, 190, "#101d1c", "none", 8);
  s += many(9, i => line(20 + i * 40, 34, 20 + i * 40, 216, "#17282a", 1));
  s += box(X(-0.15), Y(-0.09), (END + 0.15) * K, 0.18 * K, "#23402f", green + "90", 3);
  s += many(3, i => line(X(-0.12), Y(-0.05 + i * 0.05), X(END - 0.03), Y(-0.05 + i * 0.05), "#2f5540", 1));
  s += tick(X(0), Y(0), 6, ink);
  s += label(X(0.36), Y(-0.09) - 8, "Field", green, "middle", 14);
  if (wind) s += label(250, 20, `Wind ${wind} kt`, blue, "end", 14) + arrow(340, 15, 262, 15, blue, 2.5);
  else s += label(348, 20, "Calm", blue, "end", 14);
  return s;
}
const cross = (x, y, c) => path(`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, c, 3.5);
const tag = (x, y, t, c = gold) => badge(x, y, t, c, t.length * 8.6 + 12);

function draw(b, r, { show = true, c = gold, wind = 0, flaps = false, at = 0 } = {}) {
  const [s, k1, k2, k3] = r.marks;
  let a = ground(wind) + label(12, 20, "Top view", dim, "start", 14);
  a += `<path d="${poly([[X(0), Y(W)], [X(-b), Y(W)], [X(-b), Y(0)], [X(0), Y(0)]])}" fill="none" stroke="${muted}" stroke-width="1.5" stroke-dasharray="4 5"/>`;
  const pts = r.pts.map(([x, y]) => [Math.min(x, 352), y]);
  a += path(poly(show ? pts : [[X(0), Y(W)], [X(-b), Y(W)], [X(-b), Y(0)], [X(0), Y(0)]]), c, 3);
  if (flaps && pts.length > 3) a += path(poly(pts.slice(2)), blue, 3);
  a += tick(X(0), Y(0), 6, ink);
  a += dot(X(k2.x), Y(k2.y), 5, bg, ink, 2);
  a += at ? overhead(X(r.marks[at].x), Y(r.marks[at].y), 34, at === 3 ? 45 : 0) : overhead(X(s.x) + 4, Y(W), 34, 270);
  a += label(X(0) + 26, Y(W) + 5, "Downwind", dim, "start", 14);
  a += label(X(-b) - (at === 2 ? 18 : 10), Y(W / 2) + 5, "Key", ink, "end", 14);
  if (show) {
    a += tag(X(0) + 62, Y(W) + 32, ft(s.h));
    if (k1.h > 0) a += tag(Math.max(44, X(-b)), Y(W) + 32, ft(k1.h));
    if (k2.h > 0) a += tag(X(-b) + 50, Y(W / 2) + 4, ft(k2.h));
    if (k3.h > 0) a += tag(Math.max(44, X(-b)), Y(0) - 26, ft(k3.h));
    if (r.end && r.end.x <= END && Math.abs(r.marks[4].h) > TOL) a += cross(X(r.end.x), Y(r.end.y), c);
  }
  return a;
}

const CASES = [
  () => {
    const r = fly(1000, route(BASES[1], FLAPS));
    return trial(draw(BASES[1], r, { show: false, wind: 20 }) + tag(X(0) + 30, Y(W) + 32, "1,000 ft"),
      "Top view of a planned power-off pattern that works in calm air from 1,000 ft. Today a 20 kt wind blows straight down the field.",
      "This pattern, flown with flaps, works from 1,000 ft in calm air. Today a 20 kt wind blows straight down the field. How should you change the plan?",
      "Turn base sooner, closer to the field",
      "The headwind steepens your glide over the ground on final, so a shorter final keeps the field in reach.",
      ["Extend downwind to get a longer final", "A longer final into the wind costs more height than you have."],
      ["Fly the same pattern and add flaps early", "Early flaps shorten the glide further."]);
  },
  () => {
    const r = fly(1000, route(0.65));
    const a = draw(0.65, r, { show: false, at: 2 }) + tag(X(-0.65) + 54, Y(W / 2) + 4, "300 ft");
    return trial(a, "Top view. The airplane is at the base key position, far from the field, with 300 ft left.",
      "You stretched the downwind too far and have 300 ft left at the base key position, flaps up. What gives you the best chance of reaching the field?",
      "Angle in toward the field and hold off on flaps",
      "A dogleg toward the field shortens the path. Keep the flaps up until you’re sure of making it.",
      ["Raise the nose to slow below best glide", "Slowing below best glide steepens the descent and brings you closer to a stall."],
      ["Lower full flaps now to descend more slowly", "Flaps add drag and shorten the glide."]);
  },
  () => {
    const r = fly(1300, route(0.6));
    const a = draw(0.6, r, { show: false, at: 3 }) + tag(X(-0.6), Y(0) - 30, "500 ft");
    return trial(a, "Top view. The airplane turns final 0.6 NM from the touchdown point with 500 ft of height.",
      "You roll out on final 0.6 NM from your touchdown point with 500 ft. At 1.5 NM per 1,000 ft, what should you expect with flaps up?",
      "You’ll pass over the point about 100 ft high",
      "That distance costs 400 ft, leaving about 100 ft. Use flaps or a forward slip to lose it.",
      ["You’ll touch down right on the point", "That would take 400 ft at the start of final."],
      ["You’ll land short of the point", "500 ft is enough for 0.75 NM of glide."]);
  },
  () => {
    let a = box(4, 30, 352, 190, "#101d1c", "none", 8) + label(12, 20, "Top view", dim, "start", 14) + label(348, 20, "3,500 ft", gold, "end", 14);
    a += box(150, 110, 130, 36, "#23402f", green + "90", 3) + label(215, 133, "Field", green, "middle", 14);
    a += overhead(90, 128, 40, 90) + arrow(116, 128, 142, 128, gold, 2.5);
    return trial(a, "Top view. The airplane is 3,500 ft up, just reaching the field it chose.",
      "You reach your chosen field with 3,500 ft of height. What is the best way to use the extra altitude?",
      "Circle down over the field to a key position",
      "Staying over the landing area keeps it in reach while you descend to about pattern altitude, then fly a normal power-off approach.",
      ["Dive straight at the near edge of the field", "Diving builds speed, and you’ll float far down the field."],
      ["Fly a long straight final from five miles out", "Flying away from the field leaves you exposed if you misjudge the wind or the glide."]);
  },
  () => {
    const r = fly(1000, route(BASES[1]));
    const a = draw(BASES[1], r, { show: false }) + line(X(0), Y(0.09), X(0), Y(0.09) + 10, ink, 1.5) + label(X(0), Y(0.09) + 26, "Target", ink, "middle", 14);
    return trial(a, "Top view of a field with a touchdown point marked partway into it.",
      "Why plan your touchdown point partway into a long field when gliding without power?",
      "It leaves a cushion if you come up a little short",
      "Aiming at the very edge leaves no margin for a misjudged glide or a stronger headwind.",
      ["It makes the glide angle shallower", "The glide angle depends on the airplane, its speed and the wind."],
      ["It lets you lower full flaps on downwind", "Full flaps still wait until the landing is assured."]);
  },
];

export default {
  name: "Plan the power-off pattern",
  source: "AFH 9 · 1.5 NM per 1,000 ft flaps up. Pattern size and the 1.2 NM per 1,000 ft with flaps are examples.",
  height: 250,
  controls: [
    range("h", "Height abeam the touchdown point", 800, 1400, 100, 1000, v => num(v) + " ft"),
    choice("b", "Where to turn base", ["Close", "Normal", "Wide"], 1),
    choice("f", "Flaps after the key position", ["Up", "Down"]),
  ],
  scene({ h, b, f }) {
    const d = BASES[b], r = fly(h, route(d, f ? FLAPS : CLEAN));
    const left = r.marks[4].h, over = r.end ? r.end.x : 9;
    const withFlaps = fly(h, route(d, FLAPS)).marks[4].h;
    const closer = b > 0, next = BASES[b + 1];
    const wider = next !== undefined && fly(h, route(next, f ? FLAPS : CLEAN)).marks[4].h >= -TOL;
    let c, title, why, foot;
    if (Math.abs(left) <= TOL) {
      c = green; title = "On target"; foot = "Touchdown at the target";
      why = f ? "The flaps used up your spare height. From here, concentrate on a good landing." : "The path uses up just the height you had, with nothing spare for flaps. From here, concentrate on a good landing.";
    } else if (left > 0 && END - over >= ROOM) {
      c = gold; title = `${ft(left)} high over the target`; foot = `${ft(left)} high at the target`;
      if (f) why = wider ? "You’re still high with flaps down. A wider base or a forward slip would take off the rest." : "You’re still high with flaps down. Angle away on base or use a forward slip to take off the rest.";
      else if (Math.abs(withFlaps) <= TOL) why = "Some extra height is useful. Lower flaps or use a forward slip to bring it down on target.";
      else why = wider ? "Flaps alone won’t use up this much. Turn base farther out, or add a forward slip." : "Flaps alone won’t use up this much. Add a forward slip, or angle away a little on base.";
    } else if (left > 0) {
      c = red; title = `${ft(left)} too high`; foot = over > END ? "Overshoots the field" : "Lands long, little room left";
      why = next !== undefined ? "You’ll run out of field. Turn base farther out, or angle away on base, and add drag early enough to use it." : "You’ll run out of field. Lose height over the field before you start the approach, and add drag early enough to use it.";
    } else {
      c = red; title = "Short of the target"; foot = over > -0.15 ? "Touches down short of target" : "Lands short of the field";
      why = f && fly(h, route(d)).marks[4].h > -TOL ? "The flaps went down too soon. Keep them up until you’re sure of reaching the field." : (closer ? "This path is too long for your height. Turn base sooner and angle in toward the field. Pulling back won’t stretch the glide." : "This path is too long for your height. Angle in toward the field. Pulling back won’t stretch the glide.");
    }
    const art = draw(d, r, { c, flaps: !!f }) + label(180, 242, foot, c, "middle", 15);
    const m = r.marks.map(p => p.h > 0 ? ft(p.h) : "on the ground");
    return { art, title, why, desc: `Top view of a power-off pattern. Start ${m[0]}. Base turn ${m[1]}. Key position ${m[2]}. Final turn ${m[3]}. ${foot}.` };
  },
  check: n => CASES[n % CASES.length](),
};
