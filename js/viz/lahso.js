// Land and hold short (AIM 4-3-11): plan view of a runway with a crossing runway. Set the landing distance your POH gives
// for today and who's flying; see whether it fits the Available Landing Distance (ALD) to the hold-short point.
// Schematic, not to scale; the 2,800 ft ALD is an example (real ALDs are in the Chart Supplement). Static scene.
import { slider, chips } from "./base.js?v=c7741bf882";
import { pxScene, T, L, R, P, planeTop, ACC, INK, GRAY, DIM, ACCF } from "./kit.js?v=c7741bf882";
const ALD = 2800, RWY = 6000;
export function mount(host) {
  let dist = 1900, who = "stu";
  const S = pxScene(host, { cls: "tall lahso", corners: { tl: "Land and hold short", tr: "Example ALD 2,800 ft" } }, draw);
  slider(S.F.ctrl, { label: "Stop distance", min: 1200, max: 4000, step: 100, value: dist, fmt: (v) => v.toLocaleString() + " ft", oninput: (v) => { dist = v; S.redraw(); } });
  chips(S.F.ctrl, [["stu", "Student pilot"], ["pvt", "Rated pilot familiar with LAHSO"]], who, (v) => { who = v; S.redraw(); }, { label: "Who's flying" });
  function draw(g, W, H, top) {
    const ph = W < 520, rw = ph ? 40 : 52, rx = ph ? W * 0.3 : W * 0.32, y1 = H - 20, y0 = top + 6, Y = (ft) => y1 - (ft / RWY) * (y1 - y0);
    const stu = who === "stu", fits = dist < ALD, margin = ALD - dist, hy = Y(ALD), xy = Math.min(hy - rw/2 - 25, Y(ALD + 450));
    // crossing runway, then the landing runway on top
    R(g, 16, xy - rw / 2, W - 32, rw, { fill: "#141416", stroke: INK, sw: 1.3 });
    R(g, rx - rw / 2, y0, rw, y1 - y0, { fill: "#141416", stroke: INK, sw: 1.5 });
    for (let f = 300; f < RWY - 200; f += 400) if (Math.abs(Y(f) - xy) > rw / 2 + 8) L(g, rx, Y(f), rx, Y(f + 200), { stroke: DIM, w: 2 });
    T(g, rx + rw / 2 + 10, y1 - 4, "LANDING RWY", { size: 11, fill: GRAY }); T(g, W - 20, xy - rw / 2 - 8, "CROSSING RWY", { size: 11, anchor: "end", fill: GRAY });
    // taxiway exit before the hold-short point
    const ty = Y(2000); P(g, `M${rx + rw / 2},${ty + 14} L${rx + rw / 2 + 56},${ty - 10} M${rx + rw / 2},${ty - 4} L${rx + rw / 2 + 50},${ty - 26}`, { stroke: GRAY, w: 1.4 }); T(g, rx + rw / 2 + 62, ty - 12, "TWY", { size: 11, fill: GRAY });
    // hold-short bar (blue = the focus) and the ALD bracket
    R(g, rx - rw / 2, hy - 4, rw, 8, { fill: ACC });
    T(g, rx + rw / 2 + 10, hy + 4, "HOLD SHORT", { size: 11, fill: ACC, weight: 700 });
    const bx = rx - rw / 2 - 14; L(g, bx, y1 - 4, bx, hy, { stroke: ACC, w: 1.5 }); L(g, bx - 5, hy, bx + 5, hy, { stroke: ACC, w: 1.5 }); L(g, bx - 5, y1 - 4, bx + 5, y1 - 4, { stroke: ACC, w: 1.5 });
    const ly = (hy + y1) / 2; T(g, bx - 8, ly, "ALD", { size: 11, anchor: "end", fill: ACC, weight: 700 }); T(g, bx - 8, ly + 15, "2,800", { size: 11, anchor: "end", fill: ACC });
    // the landing: touchdown near the threshold, roll to the stop point
    const td = 300, sy = Y(dist);
    L(g, rx, Y(td), rx, sy, { stroke: stu ? DIM : fits ? INK : GRAY, w: 2.5, dash: fits ? null : "6 5" });
    planeTop(g, rx, sy - 4, 0, ph ? 26 : 32, { stroke: stu ? DIM : fits ? INK : GRAY, fill: "#0A0A0B" });
    planeTop(g, W - 50, xy, -90, ph ? 24 : 30, { stroke: GRAY, fill: "#0A0A0B" });
    // Arithmetic alone doesn't establish that it is safe to accept a clearance.
    const difference = Math.abs(margin).toLocaleString("en-US") + " ft";
    const label = margin > 0 ? difference + " remaining" : margin < 0 ? difference + " shortfall" : "No margin";
    const action = stu || !fits ? "Unable, request full length" : "Evaluate the margin";
    const why = stu ? "Student pilots and pilots unfamiliar with LAHSO should decline. Ask for the full length or another runway." :
      !fits ? "The planned stop reaches or passes the hold-short point. Tell the controller early and request another option." :
      "The chart leaves " + difference + " before the hold-short point. Consider the actual wind, surface, touchdown point and your ability to stop. Decline whenever you are unsure.";
    S.F.caption(label, action);
    S.F.explain(`${why} <br>Find the available landing distance (ALD) in the Chart Supplement or ask ATC. A pilot accepting LAHSO reads back the hold-short restriction and must comply unless cleared otherwise or an emergency occurs. A go-around remains an option. Tell ATC promptly and avoid the other traffic. <span class="src">AIM 4-3-11 · PHAK 11</span>`);
  }
  return { destroy() { S.F.destroy(); } };
}
