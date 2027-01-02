// Night route planning: compare a direct leg over dark hills with a longer
// valley leg past lighted airports, at different eastbound cruise altitudes.
import { ink, dim, muted, gold, blue, green, red, bg, num, many, poly, line, path, box, dot, label, plane, side, cloud, choice, range, trial } from "./plot.js?v=026efb1c50";
import { steel, edge, shadow, halo, pine } from "./drafting.js?v=026efb1c50";

const S = 4;            // drawing units per NM
const FIELD = 500;      // every airport in the example
const MARGIN = 1000;    // this example's clearance above the highest obstacle
const CLOUDS = 7000;    // cloud base, ft MSL
const glide = alt => (alt - FIELD) / 1000 * 1.5;
const ft = n => num(n) + " ft";

const A = [36, 78], B = [324, 78], C = [84, 142], D = [276, 142];
const FIELDS = [A, B, [92, 142], [180, 142], [268, 142]];
const ROUTES = [
  { name: "Over the hills", pts: [A, B], top: 4800, what: "a tower on the ridge" },
  { name: "Along the valley", pts: [A, C, D, B], top: 2000, what: "a tower in the valley" },
];

// Dark hills between the two ends of the direct leg.
const HX = 180, HY = 70, RX = 92, RY = 46, PEAK = 4000;
function ground(x, y) {
  const r = Math.hypot((x - HX) / RX, (y - HY) / RY);
  return r >= 1 ? FIELD : FIELD + (PEAK - FIELD) * (1 - r * r);
}
function reaches([x, y], [fx, fy], alt) {
  const d = Math.hypot(fx - x, fy - y) / S;
  if (d > glide(alt) + 1e-9) return false;
  for (let i = 1; i < 20; i++) {
    const t = i / 20;
    if (alt - d * t / 1.5 * 1000 < ground(x + (fx - x) * t, y + (fy - y) * t)) return false;
  }
  return true;
}
function sample(pts) {
  const out = []; let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], len = Math.hypot(x1 - x0, y1 - y0) / S, n = Math.round(len * 2);
    for (let k = 0; k < n; k++) {
      const p = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
      out.push({ a: p(k / n), b: p((k + 1) / n), m: p((k + .5) / n), len: len / n });
    }
    total += len;
  }
  return { out, total };
}

const oval = (x, y, rx, ry, f, c = "none") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${c}"/>`;
const field = ([x, y], c = blue) => halo(x, y, 16, c) + dot(x, y, 6, bg, c, 2) + line(x - 3.5, y + 3.5, x + 3.5, y - 3.5, ink, 2);
const town = (x, y) => halo(x, y, 15) + [[-6, -2], [-2, 3], [2, -3], [6, 1], [0, 0], [-4, 5], [5, 5]].map(([a, b]) => dot(x + a, y + b, 1.3, gold)).join("");
const tower = (x, y) => path(`M${x - 4} ${y + 6}L${x} ${y - 5}L${x + 4} ${y + 6}`, ink, 1.2) + halo(x, y - 5, 9, red);
const hills = (x, y, rx, ry) => oval(x, y, rx, ry, "#141f2e", edge) + oval(x, y, rx * .68, ry * .66, "#1a2738", edge) + oval(x, y, rx * .36, ry * .36, "#213046", edge);
const road = pts => path(poly(pts), "#6b5a33", 5) + `<path d="${poly(pts)}" fill="none" stroke="${gold}" stroke-width="1.6" stroke-dasharray="1 7" stroke-linecap="round"/>`;
const tag = (x, y, t, c = dim, a = "middle") => `<g paint-order="stroke" stroke="${bg}" stroke-width="4" stroke-linejoin="round">${label(x, y, t, c, a, 13)}</g>`;
const clip = art => `<defs><clipPath id="nr-map"><rect x="6" y="26" width="348" height="166" rx="6"/></clipPath></defs>` +
  box(6, 26, 348, 166, "#070d16", edge, 6) + `<g clip-path="url(#nr-map)">${art}</g>`;

function map(r, alt, ok) {
  const other = ROUTES[1 - r].pts, { out } = sample(ROUTES[r].pts);
  let art = hills(HX, HY, RX, RY) + pine(120, 70, .7) + pine(238, 66, .7) + pine(150, 104, .6) + pine(214, 104, .6);
  art += road([[20, 70], [36, 86], [84, 152], [276, 152], [324, 86], [340, 70]]);
  art += town(100, 163) + town(153, 164) + town(207, 164) + town(260, 163);
  if (ok) art += FIELDS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${glide(alt) * S}" fill="${green}12" stroke="${green}66" stroke-dasharray="3 4"/>`).join("");
  art += `<path d="${poly(other)}" fill="none" stroke="${muted}" stroke-width="1.5" stroke-dasharray="4 5"/>`;
  art += out.map(s => {
    const c = !ok ? muted : FIELDS.some(f => reaches(s.m, f, alt)) ? green : red;
    return line(s.a[0].toFixed(1), s.a[1].toFixed(1), s.b[0].toFixed(1), s.b[1].toFixed(1), c, 3.5);
  }).join("");
  art += tower(180, 66) + tower(136, 130) + FIELDS.map(f => field(f)).join("");
  art += tag(180, 50, "Dark hills · top 4,800", r ? dim : ink);
  art += tag(180, 186, "Valley · top 2,000", r ? ink : dim);
  art += tag(14, 44, "West", dim, "start") + tag(346, 44, "East", dim, "end");
  return clip(art);
}

// ---- Practice exhibits ----
const frame = art => box(6, 6, 348, 228, "#070d16", edge, 6) + art;
const head = t => label(180, 28, t, ink, "middle", 14);
const letter = (x, y, t) => dot(x, y, 11, shadow, gold, 1.5) + label(x, y + 5, t, gold, "middle", 14);
const dashed = (pts, c = steel) => `<path d="${poly(pts)}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/>`;

function fork({ mid, midArt, low, lowArt, title }) {
  const L = [40, 125], R = [320, 125], up = [L, [110, 78], [250, 78], R], dn = [L, [110, 178], [250, 178], R];
  return frame(head(title) + midArt + lowArt + dashed(up) + dashed(dn) + field(L) + field(R) +
    letter(180, 78, "A") + letter(180, 178, "B") + label(180, 116, mid, dim, "middle", 13) + label(180, 222, low, dim, "middle", 13));
}
function profile(title, top, base, rows) {
  // Side view. Heights are schematic.
  const y = h => 200 - h * 15;
  let art = head(title) + path(`M8 228V${y(1)}L90 ${y(1.4)}L150 ${y(top - 1)}L180 ${y(top)}L215 ${y(top - 1.2)}L270 ${y(1.6)}L352 ${y(1)}V228Z`, steel, 1.2, "#1a2738");
  if (base) art += box(8, 40, 344, y(base) - 40, "#2b4159", "none", 0) + many(8, i => cloud(40 + i * 40, y(base) - 6, 1, "#2b4159", steel));
  art += side(70, y(rows.plane), 0, .6);
  return frame(art + rows.art(y));
}

function mast(title) {
  // Side view of a tall tower over flat ground. Heights in ft MSL.
  const y = h => 200 - (h - 2200) * .026, x = 170, g = y(2200), t = y(4000);
  let art = head(title) + path(`M8 228V${g}H352V228Z`, steel, 1.2, "#1a2738");
  art += line(x, t + 8, x - 34, g, steel, 1) + line(x, t + 8, x + 34, g, steel, 1) + path(`M${x - 7} ${g}L${x} ${t}L${x + 7} ${g}Z`, ink, 1.5) + halo(x, t, 11, red) + dot(x, t, 3, red);
  art += side(70, y(6000), 0, .6);
  art += label(x + 16, t + 5, "Top 4,000 MSL", ink, "start", 13) + label(180, 220, "Terrain 2,200 MSL", dim, "middle", 13);
  return frame(art + label(20, 56, "Your margin: 2,000 ft", gold, "start", 13) + label(340, 56, "Clear sky", dim, "end", 13));
}

const CASES = [
  () => trial(
    fork({ title: "Two night routes, same airports", mid: "30 NM across a dark bay", low: "40 NM past towns and airports",
      midArt: oval(180, 100, 112, 34, "#0d2a44", "#2f5d86"), lowArt: road([[40, 135], [110, 190], [250, 190], [320, 135]]) + town(130, 198) + town(232, 198) + field([110, 178]) + field([250, 178]) }),
    "Map. Route A crosses a dark bay in 30 NM. Route B goes 40 NM around the bay past towns and two lighted airports.",
    "You’re flying a single-engine trainer home at night at 100 kt. Which plan leaves you the best options?",
    "Route B, about 6 minutes longer",
    "Ten extra miles at 100 kt cost 6 minutes. In return you keep ground lights for a horizon and lighted runways nearby if the engine quits.",
    ["Route A, to spend less time in the dark", "The shorter leg saves only minutes and puts you over water with no horizon and nowhere to glide."],
    ["Route A, descending low over the bay", "Flying lower shortens your glide and still leaves you over dark water."]),
  () => trial(
    mast("Eastbound night leg"),
    "Side view of an eastbound leg over flat terrain at 2,200 ft MSL. The highest obstacle is a tower topping out at 4,000 ft MSL. Your margin is 2,000 ft.",
    "Over terrain at 2,200 ft MSL, a tower tops out at 4,000 ft MSL. On this eastbound leg, what is the lowest VFR cruising altitude that keeps your 2,000 ft margin?",
    "7,500 ft",
    "4,000 + 2,000 = 6,000 ft. More than 3,000 ft above the surface, eastbound VFR cruise uses odd thousands plus 500, so the next one up is 7,500 ft.",
    ["6,500 ft", "6,500 ft clears the tower, but at 4,300 ft above the surface the cruising rule applies. Even thousands plus 500 are for westbound flight."],
    ["5,500 ft", "That leaves only 1,500 ft above the tower."]),
  () => trial(
    profile("Clouds ahead at night", 5, 7.2, { plane: 6.2, art: y =>
      line(110, y(6.2), 340, y(6.2), gold, 1.5, "5 4") + label(344, y(6.2) + 17, "Your minimum", gold, "end", 13) + label(180, 60, "Lowering cloud base", ink, "middle", 13) }),
    "Side view. You are cruising at your planned minimum night altitude toward high terrain. The cloud base ahead is lowering toward that altitude.",
    "Clouds ahead will soon keep you from holding the minimum altitude you planned for this night leg. What should you do?",
    "Turn back early and land at an alternate",
    "Decide early. Turn around while the way behind is still clear and land at an airport with better weather.",
    ["Descend and follow the valley through", "Descending below your planned minimum puts you among terrain and towers you can’t see."],
    ["Hold altitude and press on a few miles", "Holding altitude into cloud leaves a VFR pilot without outside references."]),
  () => trial(
    frame(head("Gliding to an airport") + field([50, 130]) + field([310, 130]) + dashed([[50, 130], [310, 130]]) + plane(180, 130, 90, .8) +
      label(180, 170, "20 NM between airports", ink, "middle", 13) + label(180, 192, "Glide 1.5 NM per 1,000 ft", dim, "middle", 13) +
      label(180, 70, "Midpoint · still air", dim, "middle", 13)),
    "Two lighted airports 20 NM apart with the airplane at the midpoint. Still-air glide is 1.5 NM per 1,000 ft.",
    "From the midpoint, which height above the airports is the lowest listed that could reach one in a still-air glide?",
    "7,000 ft",
    "Each airport is 10 NM away. 7,000 ft × 1.5 gives 10.5 NM, which barely reaches with almost nothing left to maneuver. A closer route is the better fix.",
    ["5,000 ft", "5 × 1.5 = 7.5 NM, short of the 10 NM you need."],
    ["6,000 ft", "6 × 1.5 = 9 NM, one mile short of either airport."]),
  () => trial(
    frame(head("Choosing a night alternate") +
      [[70, "A", "Grass strip", "No lights", "8 NM off"], [180, "B", "Paved", "Lights out", "5 NM off"], [290, "C", "Paved", "Lights on", "12 NM off"]]
        .map(([x, l, a, b, c], i) => field([x, 80], i === 2 ? blue : muted) + letter(x, 112, l) + label(x, 150, a, ink, "middle", 13) + label(x, 172, b, ink, "middle", 13) + label(x, 194, c, dim, "middle", 13)).join("")),
    "Three airports. A is an unlit grass strip 8 NM off route. B is paved with its lights out of service, 5 NM off. C is paved with working lights, 12 NM off.",
    "You’re picking a backup airport for tonight’s leg and have ample fuel. Which one belongs in the plan?",
    "Airport C",
    "A backup has to be usable after dark. Check the Chart Supplement for lighting and the NOTAMs to confirm it works.",
    ["Airport A", "An unlit grass strip is nearly impossible to find and land on at night."],
    ["Airport B", "B is closest, but with its lights out of service you can’t count on seeing the runway."]),
  () => trial(
    frame(head("Tonight’s forecast") + cloud(110, 80, 1.6) + cloud(250, 80, 1.6) +
      label(180, 130, "Ceiling 2,500 ft · 5 miles", ink, "middle", 14) +
      label(180, 165, "Day limits: 2,000 ft, 4 mi", dim, "middle", 13) + label(180, 190, "Night limits: 5,000 ft, 8 mi", gold, "middle", 13)),
    "Forecast ceiling 2,500 ft and visibility 5 miles. Your day limits are 2,000 ft and 4 miles. Your night limits are 5,000 ft and 8 miles.",
    "Your afternoon departure has slipped to 9 p.m. The flight would be legal VFR. What does your plan call for?",
    "Postpone the flight",
    "The forecast is below both of your night limits. Legal VFR at night can still be too risky, which is why you set stricter limits in advance.",
    ["Go, since it meets your day limits", "Day limits assume you can see clouds and terrain. After dark you can’t."],
    ["Go and stay low under the clouds", "Staying low under a 2,500 ft ceiling at night cuts your obstacle clearance and glide range."]),
];

export default {
  name: "Choose a night route",
  source: "PHAK 2, 17 · AIM 5-1-2 · Example terrain and airports (all at 500 ft). Example margin 1,000 ft above obstacles. Still-air glide 1.5 NM per 1,000 ft.",
  height: 262,
  controls: [
    choice("r", "Route", ["Over hills", "Valley"]),
    range("alt", "Cruise altitude (eastbound)", 3500, 9500, 2000, 7500, v => ft(v) + " MSL"),
    choice("wx", "Sky", ["Clear", "Clouds"]),
  ],
  scene({ r, alt, wx }) {
    const R = ROUTES[r], { out, total } = sample(R.pts), floor = R.top + MARGIN;
    const low = alt < floor, high = wx && alt > CLOUDS - 500, ok = !low && !high;
    const covered = out.reduce((s, q) => s + (FIELDS.some(f => reaches(q.m, f, alt)) ? q.len : 0), 0);
    const pct = Math.round(covered / total * 100), gap = Math.round(total - covered);
    const mins = Math.round(total / 100 * 60);
    const art = label(10, 18, `${total} NM · ${mins} min`, ink, "start", 14) +
      label(350, 18, wx ? `Cloud base ${num(CLOUDS)}` : "Clear sky", wx ? blue : dim, "end", 14) +
      map(r, alt, ok) +
      label(12, 212, "Your floor", dim, "start", 14) + label(348, 212, ft(floor), low ? red : ink, "end", 14) +
      label(12, 232, "Glide reach", dim, "start", 14) + label(348, 232, ok ? `${glide(alt)} NM` : "—", ink, "end", 14) +
      label(12, 252, "Airport in reach", dim, "start", 14) + label(348, 252, ok ? `${pct}% of route` : "Don’t fly this", ok ? (pct >= 60 ? green : red) : red, "end", 14);
    const desc = `${R.name}, ${total} NM. Highest obstacle ${ft(R.top)}, so the lowest safe altitude is ${ft(floor)}. Cruise ${ft(alt)}. ` +
      (wx ? `Cloud base ${ft(CLOUDS)}. ` : "Clear sky. ") + (ok ? `Glide reach ${glide(alt)} NM. An airport is within glide reach on ${pct}% of the route.` : "This altitude doesn’t work.");
    let title, why;
    if (low && wx && !r) {
      title = "No usable altitude over the hills";
      why = `You need at least ${ft(floor)} to clear ${R.what}, and no more than ${ft(CLOUDS - 500)} to stay 500 ft under the clouds. No eastbound cruising altitude fits. Take the valley route or wait.`;
    } else if (low) {
      title = alt <= R.top ? "At or below the highest obstacle" : `Only ${ft(alt - R.top)} above ${R.what}`;
      why = `You won’t see the ridge or a dark tower in time. In this example, stay at least ${ft(MARGIN)} above the highest obstacle, so ${ft(floor)} or higher. Climb, or choose lower ground.`;
    } else if (high) {
      title = r ? "Inside the cloud layer" : "No usable altitude over the hills";
      why = r ? `With the cloud base at ${ft(CLOUDS)}, stay at or below ${ft(CLOUDS - 500)}. Over the valley, 5,500 ft still clears the obstacles.`
        : `You need at least ${ft(floor)} to clear ${R.what}, and no more than ${ft(CLOUDS - 500)} to stay 500 ft under the clouds. Don’t squeeze under. Take the valley route or wait.`;
    } else if (!r) {
      title = `${gap} NM with no airport in reach`;
      why = `This altitude clears the hills. But on the red stretch an engine failure means landing on dark, rough ground, and there are few lights to mark a horizon. The valley route adds about 10 minutes.`;
    } else {
      title = pct >= 95 ? (pct === 100 ? "A runway within reach the whole way" : "A runway within reach nearly all the way") : pct >= 60 ? "Runways within reach on most of the leg" : "Gaps remain between the airports";
      why = `Town and highway lights give you a horizon and checkpoints. ` + (pct >= 95 ? "From this height a lighted airport is within still-air gliding distance along the route. Wind and maneuvering will shorten that reach." : `About ${gap} NM of the route is beyond gliding distance of an airport. Climbing widens each circle${wx ? ", as far as the clouds allow" : ""}.`) +
        (alt > 5000 ? " Above 5,000 ft at night, consider supplemental oxygen." : "");
    }
    return { art, desc, title, why };
  },
  check: n => CASES[n % CASES.length](),
};
