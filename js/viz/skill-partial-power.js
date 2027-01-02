import { ink, dim, muted, gold, green, red, bg, num, many, line, path, box, dot, label, side, choice, trial } from "./plot.js?v=c2f8d58401";
import { pine, hangar } from "./drafting.js?v=c2f8d58401";

// Side profile. Start 3,000 ft up. Glide 1.5 NM per 1,000 ft.
const G = 176, X0 = 34, PX = 24, ALT = 3000, PY = 120 / ALT;
const X = d => X0 + d * PX, Y = h => G - h * PY;
const SITES = [
  { d: 3, name: "Field", long: "the nearby field" },
  { d: 7, name: "Airstrip", long: "the airstrip" },
  { d: 12, name: "Home", long: "your home airport" },
];
const POWER = [
  { per: 0, name: "Holds alt" },
  { per: 400, name: "Slow sink" },
  { per: 1000 / 1.5, name: "Quits" },
];

function terrain(sel = -1, c = ink) {
  let a = box(0, G, 360, 10, "#1a2a22", "none", 0) + line(0, G, 360, G, muted, 1.5);
  a += many(7, i => pine(X(4.1) + 4 + i * 7, G, 0.8 + (i % 2) * 0.25)) + many(8, i => pine(X(8.2) + i * 9, G, 0.8 + (i % 3) * 0.2));
  SITES.forEach((s, i) => {
    const k = i === sel ? c : dim, x = X(s.d);
    a += box(x - 16, G - 2, 32, 6, i ? "#8a9bb0" : "#5fae7f", "none", 1);
    if (i) a += hangar(x - 4, G - 2, 0.5);
    a += label(Math.min(x, 322), G + 26, s.name, k, "middle", 14) + label(Math.min(x, 322), G + 43, s.d + " NM", k, "middle", 13);
  });
  return a;
}
const glide = () => line(X(0), Y(ALT), X(4.5), G, dim, 1.5, "5 5");
const start = () => label(12, 22, "Start: 3,000 ft", dim, "start", 14);

function panel(rows, title) {
  let a = label(12, 24, title, dim, "start", 14);
  rows.forEach(([k, v, c], i) => {
    const y = 40 + i * 44;
    a += box(20, y, 320, 36, "#13202f", muted, 6) + label(34, y + 23, k, dim, "start", 15) + label(326, y + 23, v, c || ink, "end", 15);
  });
  return a;
}
const CASES = [
  () => trial(panel([["Fuel flow", "Dropped suddenly", gold], ["Fuel tanks", "Half full"], ["RPM", "Falling", gold]], "172S in cruise"),
    "Engine readings: fuel flow dropped suddenly, tanks half full, RPM falling.",
    "In your 172S the fuel flow suddenly drops and the engine loses power, though both tanks are half full. What should you do right away?",
    "Turn the auxiliary fuel pump on",
    "That pattern points to a failed engine-driven fuel pump. The auxiliary pump restores fuel flow.",
    ["Switch to a single magneto", "A magneto problem doesn’t make fuel flow drop first."],
    ["Pull the mixture to idle cutoff", "That shuts the engine down."]),
  () => trial(panel([["Ignition BOTH", "Sudden misfire", gold], ["Ignition L", "Much worse", red], ["Ignition R", "Smoother", green]], "172S magneto check in flight"),
    "Sudden misfire on both magnetos, much worse on left, smoother on right.",
    "Sudden misfiring in your 172S. Other power settings and a richer mixture don’t help on BOTH. What next?",
    "Use R and go to the nearest airport",
    "The left magneto is the faulty one. Run on the good magneto and land at the nearest airport for repairs.",
    ["Use L and go to the nearest airport", "L is the side that runs worse."],
    ["Use R and continue to your destination", "You’re down to one magneto, so the handbook says nearest airport."]),
  () => trial(panel([["Fuel flow", "Swings of 2 gal/hr", gold], ["Outside air", "Very hot"], ["Engine", "Surging", gold]], "172S on a hot day"),
    "Fuel flow swinging by about 2 gallons per hour on a very hot day, engine surging.",
    "On a very hot day your 172S fuel flow fluctuates by more than 1 gallon per hour and power surges. Which action fits?",
    "Fuel pump on and adjust the mixture",
    "Fluctuations over 1 gallon per hour suggest fuel vapor. The auxiliary pump and a mixture adjustment help stabilize it.",
    ["Select one magneto", "Switching magnetos doesn’t address unstable fuel flow."],
    ["Close the fuel shutoff briefly", "Shutting off fuel would stop the engine."]),
  () => trial(start() + terrain() + glide() + side(X0 + 10, Y(ALT) - 6, -4, 0.7) + label(348, 22, "Can’t hold altitude", gold, "end", 14),
    "Side view from 3,000 ft. A field 3 NM ahead, an airstrip at 7 NM and home at 12 NM, with forest between.",
    "Your engine is losing power and the airplane keeps descending at best glide speed. Where do you head?",
    "The field 3 NM ahead",
    "From 3,000 ft you can glide about 4.5 NM with no power. The field is in reach even if the engine quits.",
    ["The airstrip 7 NM ahead", "Reaching it depends on an engine that may quit over the forest."],
    ["Home, 12 NM ahead", "Home is far beyond gliding range."]),
  () => trial(panel([["Engine", "Slight roughness", gold], ["One magneto", "Clear power loss", gold], ["Mixture", "Full rich"]], "172S in cruise"),
    "Slight roughness in cruise, clear power loss on one magneto, mixture full rich.",
    "Slight roughness in cruise and an obvious power loss when you check one magneto. Suspecting fouled plugs, what does the 172S handbook suggest first?",
    "Lean to the normal cruise setting",
    "Fouled plugs are the more likely cause of slight roughness. Lean to the recommended cruise setting and give it several minutes.",
    ["Shut the engine down and glide", "The engine is still producing power, and this may clear."],
    ["Turn the fuel pump on for the rest of the flight", "The pump is for fuel flow problems."]),
];

export default {
  name: "Where to go on partial power",
  source: "AFH 18 · C172S POH 3 · Example distances and sink rate. No-power glide is 1.5 NM per 1,000 ft.",
  height: 228,
  controls: [
    choice("p", "What the engine can do", POWER.map(p => p.name), 1),
    choice("s", "Destination", SITES.map(s => s.name), 1),
  ],
  scene({ p, s }) {
    const { per } = POWER[p], site = SITES[s];
    const reach = per ? ALT / per : Infinity, ok = reach >= site.d - 0.01;
    const stop = ok ? site.d : reach, h = ALT - per * stop;
    let c, title, why;
    if (p === 0) {
      if (s === 2) { c = red; title = "Passing up a closer runway"; why = "The engine is holding altitude for now. For persistent roughness the 172S handbook says to go to the nearest airport, and every extra mile is time for the problem to worsen."; }
      else if (s === 1) { c = green; title = "Land at the nearest airport"; why = "With steady power and altitude to spare, head for the nearest suitable airport. If the route crosses ground with nowhere to land, consider the field instead."; }
      else { c = gold; title = "A precautionary landing in the field"; why = "Reasonable if the engine is getting worse or the route ahead is hostile. If power is steady, the nearby airstrip is the better choice."; }
    } else if (p === 1) {
      if (s === 0) { c = green; title = "In reach even without power"; why = `You’d arrive with ${num(h)} ft to spare, and you could glide here if the engine stopped now. Use the remaining power to set up a good approach.`; }
      else if (ok) { c = gold; title = "Only if the engine keeps running"; why = `You’d just reach the airstrip with ${num(h)} ft left. If the engine quits on the way, you’re over forest. Treat this like a failure and take the field.`; }
      else { c = red; title = "Out of reach"; why = `At this sink rate you’d be down in about ${reach.toFixed(1)} NM. Turn toward a landing area inside gliding range.`; }
    } else if (ok) { c = green; title = "Glide to the field"; why = `The field is inside your 4.5 NM glide. You arrive with about ${num(h)} ft to set up the approach.`; }
    else { c = red; title = "Beyond gliding range"; why = "Without power, 3,000 ft gives about 4.5 NM. Choose the field while you still have the height to reach it."; }
    let a = start() + terrain(s, c) + glide() + line(236, 17, 258, 17, dim, 1.5, "5 5") + label(350, 22, "Glide only", dim, "end", 14);
    a += p === 0 ? path(`M${X(0)} ${Y(ALT)}L${X(Math.max(0.5, stop - 2.5))} ${Y(ALT)}L${X(stop)} ${G}`, c, 3) : line(X(0), Y(ALT), X(stop), Y(h), c, 3);
    a += ok ? dot(X(stop), p === 0 ? G : Y(h), 5, c, bg, 1.5) : path(`M${X(stop) - 7} ${G - 12}l14 14M${X(stop) + 7} ${G - 12}l-14 14`, red, 3.5);
    a += side(X0 + 6, Y(ALT) - 4, per ? -6 : 0, 0.7);
    return { art: a, title, why, desc: `Side view from 3,000 ft. ${POWER[p].name}, heading for ${site.long} ${site.d} NM away. ${title}.` };
  },
  check: n => CASES[n % CASES.length](),
};
