import { ink, dim, muted, gold, blue, green, red, many, line, path, box, dot, label, arrow, side, choice, trial } from "./plot.js?v=026efb1c50";
import { ridges, overhead } from "./drafting.js?v=026efb1c50";

const G = 180;
// Smooth curve through [x, height above runway] points.
function curve(p) {
  const q = p.map(([x, h]) => [x, G - h]);
  let d = `M${q[0][0]} ${q[0][1]}`;
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i - 1] || q[i], b = q[i], c = q[i + 1], e = q[i + 2] || c;
    const f = n => n.toFixed(1);
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(Math.min(G, b[1] + (c[1] - a[1]) / 6))} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(Math.min(G, c[1] - (e[1] - b[1]) / 6))} ${c[0]} ${c[1]}`;
  }
  return d;
}
const NORMAL = [[10, 120], [90, 50], [130, 16], [170, 5], [200, 0]];
const runway = (third = false) => ridges(G, 46) + box(0, G, 360, 14, "#2a3644", "none", 0) + line(0, G, 360, G, dim, 1.5) +
  many(11, i => line(50 + i * 30, G + 7, 64 + i * 30, G + 7, muted, 2)) + box(0, G, 36, 14, "#16281f", "none", 0) +
  (third ? line(150, G - 4, 150, G + 14, ink, 2) + label(156, G + 30, "End of first third", dim, "end", 13) : "");
const craft = (x, h, pitch, c) => {
  const a = pitch * Math.PI / 180, low = Math.max(14 * Math.cos(a), 14 * Math.cos(a) - 26 * Math.sin(a));
  return side(x, +(G - h - low * 0.9).toFixed(1), pitch, 0.9, c);
};
const burst = x => path(`M${x - 10} ${G + 3}l-9 9M${x} ${G + 4}v12M${x + 10} ${G + 3}l9 9`, red, 3);
const head = (t, c = ink) => label(12, 22, t, c, "start", 15);
const foot = (t, c) => label(180, 234, t, c, "middle", 15);

// Each side-view fault: the approach up to the fault, then three outcomes.
const F = [
  { name: "High flare", pre: [[10, 120], [80, 72], [120, 58]],
    out: [
      { p: [[150, 58], [180, 52]], pl: [170, 54, 10], c: gold, t: "Level too high above the runway", w: "You rounded out too fast or too early, often from looking too close to the nose. The airplane is flying level with too much air beneath it." },
      { p: [[150, 60], [180, 56], [205, 0]], pl: [205, 0, 12], hit: 205, c: red, t: "Keep pulling: stall and drop in", w: "Pulling more bleeds off the remaining speed until the wing stalls and the airplane drops hard. Shoving the nose down is no better, because the nosewheel can hit first." },
      { p: [[160, 54], [210, 30], [250, 8], [280, 0]], pl: [280, 0, 9], c: green, t: "Hold the attitude, then finish", w: "With enough airspeed, hold pitch steady until the airplane starts down again, then finish the roundout. Add a little power if needed. If you’d have to lower the nose a lot, go around." }] },
  { name: "Late flare", pre: [[10, 130], [90, 70], [150, 22]],
    out: [
      { p: [[165, 12]], pl: [160, 16, -6], c: gold, t: "Still descending close to the ground", w: "Looking too far ahead hides how close the ground is. The roundout starts late, and the temptation is to yank back." },
      { p: [[175, 4], [185, 0], [215, 26], [245, 0]], pl: [215, 26, 16], hit: 185, c: red, t: "Yank back: hard hit and bounce", w: "A sudden pull loads the wing and can cause an accelerated stall. The mains hit hard and the airplane bounces back up." },
      { p: [[180, 10], [220, 10], [270, 30], [320, 62]], pl: [310, 56, 10], c: green, t: "Add power promptly", w: "Apply power promptly and positively before the stall. With plenty of runway you may then land normally. Otherwise go around." }] },
  { name: "Floating", pre: [[10, 120], [80, 50], [110, 14]], third: true,
    out: [
      { p: [[160, 12], [220, 12]], pl: [220, 12, 4], c: gold, t: "Floating past the touchdown point", w: "Too much speed on final, often from diving at the aiming point, keeps the airplane flying just above the runway." },
      { p: [[170, 10], [200, 0]], pl: [200, 0, -5], hit: 222, c: red, t: "Force it on: nosewheel first", w: "Pushing a fast airplane onto the runway puts the nosewheel down early and invites a bounce or wheelbarrowing." },
      { p: [[160, 12], [210, 16], [270, 45], [320, 78]], pl: [310, 72, 10], c: green, t: "Past the first third: go around", w: "For a short float, raise the nose gradually as speed decays. If you can’t land in the first third of the runway, or you start drifting, go around." }] },
  { name: "Ballooning", pre: [[10, 120], [80, 50], [115, 14], [150, 34]],
    out: [
      { p: [[170, 44]], pl: [165, 42, 14], c: gold, t: "Climbing away from the runway", w: "You thought you were sinking faster than you were and pulled too quickly. Height is increasing while speed runs out." },
      { p: [[175, 46], [205, 0]], pl: [205, 0, -6], hit: 227, c: red, t: "Push over: nosewheel strike", w: "Lowering the nose dumps lift just as the airplane is slow. It can arrive nosewheel first." },
      { p: [[180, 42], [230, 22], [270, 6], [295, 0]], pl: [295, 0, 9], c: green, t: "Slight balloon: cushion with power", w: "For a slight balloon, add some power to cushion the landing, use rudder to stay straight and close the throttle after touchdown. For a large one, go around before the stall." }] },
  { name: "Wheelbarrow", pre: [[10, 120], [80, 50], [120, 12], [150, 0]],
    out: [
      { p: [[200, 0]], pl: [200, 0, -5], mark: 222, c: gold, t: "Weight riding on the nosewheel", w: "A fast, flat touchdown followed by forward pressure loads the nosewheel. Braking gets weak and the airplane tends to swerve or pivot." },
      { p: [[240, 0]], pl: [240, 0, -6], hit: 262, c: red, t: "Keep pushing: control gets worse", w: "More forward pressure keeps the mains light. In a crosswind the airplane can pivot on the nosewheel." },
      { p: [[240, 0]], pl: [240, 0, 7], c: green, t: "Smooth back pressure", w: "Smoothly apply back pressure to put weight back on the mains. If runway and conditions permit, the FAA advises a prompt go-around." }] },
  { name: "Hard landing", pre: [[10, 130], [80, 80], [130, 40]],
    out: [
      { p: [[150, 22]], pl: [150, 22, 11], c: gold, t: "Slow, nose high and sinking fast", w: "A slow approach or closing the throttle abruptly lets the sink rate build. There’s little energy left to arrest it." },
      { p: [[172, 0]], pl: [172, 0, 10], hit: 172, c: red, t: "Pull harder: heavy impact", w: "Pulling alone can’t stop the sink when you’re already slow. The gear may take three or four times the airplane’s weight." },
      { p: [[165, 16], [210, 6], [245, 0]], pl: [245, 0, 9], c: green, t: "Add power to slow the sink", w: "Power adds lift without raising the angle of attack and slows the descent. Hold the landing attitude and close the throttle after touchdown." }] },
];

function sideView(f, i, bare = false) {
  const o = f.out[i], c = bare ? gold : o.c;
  let a = runway(f.third && !bare);
  if (!bare) a += `<path d="${curve(NORMAL)}" fill="none" stroke="${dim}" stroke-width="1.3" stroke-dasharray="4 5" opacity=".7"/>`;
  const all = curve([...f.pre, ...o.p]), cut = all.split("C"), k = f.pre.length;
  a += path(cut.slice(0, k).join("C"), gold, 2.5);
  const [jx, jh] = f.pre.at(-1);
  a += path(`M${jx} ${G - jh}C` + cut.slice(k).join("C"), c, 3);
  if (o.hit && !bare) a += burst(o.hit);
  if (o.mark && !bare) a += dot(o.mark, G, 7, "none", gold, 2);
  a += craft(...o.pl, c);
  return a;
}

// Top view for drift. Wind from the left.
function topView(i, bare = false) {
  let a = box(120, 34, 120, 176, "#2a3644", "none", 0) + line(124, 34, 124, 210, dim, 1.5) + line(236, 34, 236, 210, dim, 1.5) +
    line(180, 40, 180, 206, muted, 2, "12 10") + label(60, 70, "Wind", blue, "middle", 14) +
    many(3, k => arrow(24, 90 + k * 36, 100, 90 + k * 36, blue, 2.5));
  if (bare || i === 0) return a + path("M160 208L196 110", gold, 3) + overhead(196, 104, 64, 0) + (bare ? "" : arrow(232, 104, 262, 104, gold, 2.5));
  if (i === 1) return a + path("M160 208L200 130Q206 112 192 96", red, 3) + overhead(190, 94, 64, -35) + path("M252 112Q270 84 254 62", red, 2.5) + arrow(258, 68, 252, 59, red, 2.5);
  return a + path("M170 208L180 170V110", green, 3) + overhead(180, 104, 64, 0) + label(300, 100, "Left", green, "middle", 14) + label(300, 118, "wing low", green, "middle", 14);
}
const DRIFT = [
  ["Drifting across the centerline", "The crosswind correction was released or is too weak. The runway markings slide sideways beneath you.", gold],
  ["Touch down drifting: side load", "The tires resist the sideways motion. That loads the gear sideways, can tip the airplane onto one wheel and can start a swerve.", red],
  ["Wing low, nose straight", "Lower the upwind wing to stop the drift and hold the nose straight with opposite rudder. If you can’t stop the drift, go around.", green],
];

const CASES = [
  [3, "After a slightly fast approach you raise the nose quickly and the airplane climbs several feet. What is this called?", "Ballooning", "Raising the nose too quickly turns speed into a climb during the roundout.", ["Floating", "A floating airplane stays level just above the runway."], ["Wheelbarrowing", "Wheelbarrowing happens on the ground with weight on the nosewheel."]],
  [2, "You dove at your aiming point and now skim along just above a short runway. You’re well past the first third. What now?", "Go around", "The FAA advises a go-around when you can’t land in the first third of the runway.", ["Push forward to plant the wheels", "Forcing it on risks a nosewheel strike or a bounce."], ["Retract the flaps to drop it on", "Raising flaps in the air dumps lift suddenly."]],
  [4, "You touch down fast and flat, hold forward pressure, and the airplane starts to wander with weak braking. What is happening?", "Wheelbarrowing", "Weight has shifted onto the nosewheel, unloading the mains.", ["Ballooning", "Ballooning is a climb during the roundout."], ["A high roundout", "A high roundout leaves you flying level above the runway."]],
  [0, "You level off well above the runway with adequate airspeed. What should you do with the pitch attitude?", "Hold it until the descent resumes", "Holding the attitude lets the airplane slow and start down again. Then continue the roundout.", ["Keep raising the nose steadily", "More pitch now can stall the airplane above the runway."], ["Lower the nose to get down quickly", "Lowering the nose close to the ground risks hitting nosewheel first."]],
  [1, "You notice very late that the ground is close and you’re about to haul back on the yoke. What does the FAA recommend?", "Apply power promptly", "Prompt, positive power before a stall is the recovery for a late or rapid roundout.", ["Pull back sharply and hold it", "An abrupt pull can cause an accelerated stall and a hard landing."], ["Hold the nose down until the wheels touch", "An uncorrected late roundout can put the nosewheel down first."]],
  [6, "Just before touchdown in a crosswind from the left, the centerline slides away to your left. What is the main danger of landing like this?", "Side loads on the landing gear", "Touching down while moving sideways puts extreme side loads on the gear.", ["A longer float down the runway", "Float comes mainly from excess speed."], ["A tail strike on touchdown", "Drift loads the gear sideways."]],
];

export default {
  name: "Landing faults and fixes",
  source: "AFH 9 · Illustrative, not to scale. Dashed line shows a normal roundout.",
  height: 240,
  controls: [
    choice("f", "Fault", [...F.map(f => f.name), "Drift"], 3),
    choice("r", "Response", ["The fault", "Wrong move", "Right move"]),
  ],
  scene({ f, r }) {
    if (f === 6) {
      const [title, why, c] = DRIFT[r];
      return { art: head("Top view", dim) + topView(r) + foot(["Moving sideways", "Side load on the gear", "Aligned, no drift"][r], c), desc: `Top view with wind from the left. ${title}.`, title, why };
    }
    const o = F[f].out[r];
    const tagline = ["Recognize it", "What makes it worse", "How to correct it"][r];
    return { art: head(tagline, o.c) + sideView(F[f], r) + foot(F[f].name === "Wheelbarrow" ? "Wheelbarrowing" : F[f].name, o.c), desc: `Side view over a runway. ${o.t}.`, title: o.t, why: o.w };
  },
  check(n) {
    const [f, ...q] = CASES[n % CASES.length];
    const art = f === 6 ? head("Top view", dim) + topView(0, true) : head("Side view", dim) + sideView(F[f], 0, true);
    const desc = ["Side view: the airplane has leveled off high above the runway.", "Side view: the airplane is descending steeply close to the runway.", "Side view: the airplane is flying level just above the runway.", "Side view: the flight path dips toward the runway and then rises.", "Side view: the airplane is rolling on the runway in a flat attitude.", "", "Top view: wind from the left, the airplane moving right across the centerline."][f];
    return trial(art, desc, ...q);
  },
};
