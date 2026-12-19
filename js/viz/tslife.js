// Thunderstorm life cycle, side view (PHAK 12, Fig 12-28): cumulus (updrafts), mature (updrafts and downdrafts, rain or
// hail, the most violent stage), dissipating (downdrafts). Hold a stage with
// the controls, or loop through the three stages when motion is enabled.
import { chips, row, sceneClock } from "./base.js?v=e1feb68ba6";
import { pxScene, T, L, P, INK, GRAY } from "./kit.js?v=e1feb68ba6";
import { selectedInk as GOLD } from "./wire-palette.js?v=e1feb68ba6";
import { s, reduced } from "../core/util.js?v=e1feb68ba6";
const ST = {
  cu: ["Cumulus stage", "Updrafts build the cloud", "Warm, moist, unstable air rises in continuous updrafts and the cloud towers upward. There's little or no rain yet, because the updrafts hold the drops aloft."],
  ma: ["Mature stage", "Rain or hail and downdrafts: the most violent", "Drops grow too heavy to hold up and rain or hail falls, dragging air down with it. Updrafts and downdrafts now sit side by side: severe turbulence, lightning, and a gust front where the downdraft spreads out along the ground. This is the most violent stage."],
  di: ["Dissipating stage", "Downdrafts take over", "Downdrafts spread through the whole cell and cut off the warm, moist inflow. The rain tapers off and the cloud collapses, leaving the anvil top spread out by the winds aloft. It can still hold turbulence and hail."],
};
const ORDER = ["cu", "ma", "di"], STAGE_S = 5;
// Side profiles share a 300 × 200 grid. A broken cloud base and a few fine
// internal contours give each stage depth without a filled silhouette.
const CLOUDS = {
  cu: [
    "M92 140 C74 134 80 109 96 108 Q87 84 113 83 C103 61 130 43 147 52 C165 34 196 52 190 75 Q217 78 208 105 C228 113 226 136 205 140 Z",
    "M96 108 Q116 99 133 113 M113 83 Q130 69 149 85 M147 52 Q167 55 166 74 M190 75 Q180 76 175 86 M208 105 Q190 97 169 108 M92 140 Q115 128 144 136 M205 140 Q185 129 163 134",
  ],
  ma: [
    "M71 140 C49 136 56 108 75 108 Q61 87 86 75 Q68 59 84 43 C38 40 31 18 65 17 Q75 0 112 10 Q144 -4 176 10 C211 10 240 18 280 10 Q256 40 197 43 Q220 58 210 76 Q237 83 227 110 C247 116 242 140 221 140 Z",
    "M84 43 Q130 39 153 50 M197 43 Q169 39 145 45 M86 75 Q112 61 132 80 M75 108 Q89 97 112 106 M210 76 Q191 69 166 85 M227 110 Q202 93 184 109 M65 17 Q105 16 114 29 M112 10 Q138 11 150 24 M176 10 Q209 17 236 17 M71 140 Q96 127 134 137 M221 140 Q192 130 166 136",
  ],
  di: [
    "M104 140 C85 137 87 116 105 112 Q96 99 121 84 Q113 65 130 48 C95 50 48 42 26 24 Q67 24 87 16 Q125 10 161 17 C202 10 244 28 286 16 Q266 41 178 47 Q192 61 178 80 Q207 94 194 115 C219 125 207 140 194 140 Z",
    "M130 48 Q151 40 178 47 M121 84 Q133 75 148 85 M178 80 Q164 74 152 87 M105 112 Q126 108 139 118 M194 115 Q176 105 161 114 M87 16 Q107 18 118 29 M161 17 Q185 22 205 23 M104 140 Q146 127 194 140",
  ],
};

export function mount(host) {
  let pick = reduced() ? "cu" : "auto";
  const S = pxScene(host, { cls: "tsl", heading: true, corners: { tl: "Thunderstorm life cycle", tr: "PHAK 12" } }, draw);
  const clock = sceneClock(S.F);
  const options = [["cu", "Cumulus"], ["ma", "Mature"], ["di", "Dissipating"]];
  if (!reduced()) options.unshift(["auto", "Loop"]);
  chips(row(S.F.ctrl), options, pick, (v) => { pick = v || pick; clock.seconds = 0; S.redraw(); }, { label: "Stage" });
  const stageAt = (t) => pick === "auto" ? ORDER[Math.floor(t / STAGE_S) % 3] : pick;
  function draw(g, W, H, top) {
    const ph = W < 520, st = stageAt(clock.seconds);
    const gy = H - 36, h = gy - top, w = Math.min(W - 24, h * 1.7);
    const X = (x) => W / 2 + (x - 150) * w / 300, Y = (y) => top + h * y / 200;
    const label = { size: ph ? 11 : 13, mono: false };
    L(g, 12, Y(90), W - 12, Y(90), { stroke: GRAY, w: 1, op: 0.48, dash: "5 5" });
    T(g, W - 12, Y(90) - 6, "0 °C", { ...label, fill: GRAY, anchor: "end" });
    L(g, 12, gy, W - 12, gy, { stroke: GRAY, w: 1 });
    const cloud = s("g", { transform: `translate(${X(0)} ${top}) scale(${w / 300} ${h / 200})` }, g);
    CLOUDS[st].forEach((path, i) => {
      const edge = P(cloud, path, { stroke: i ? GRAY : "#c5dbf0", w: i ? 1.1 : 1.6, op: i ? 0.55 : 1 });
      edge.setAttribute("vector-effect", "non-scaling-stroke");
    });
    const motions = [];
    if (st !== "cu") {
      T(g, X(271), Y(56), "Anvil", { ...label, fill: GRAY, anchor: "middle" });
      const mature = st === "ma";
      const paths = Array.from({ length: mature ? 12 : 6 }, (_, i) => {
        const x = X((mature ? 150 : 123) + i * (mature ? 6 : 11));
        return `M${x} ${Y(141) + i % 3 * 4} L${x - 9} ${gy - 10}`;
      });
      const rain = P(g, paths.join(" "), { stroke: GRAY, w: 1, op: mature ? 0.55 : 0.32, dash: "4 9" });
      motions.push((t) => rain.setAttribute("stroke-dashoffset", -(t * 56 % 13)));
    }
    // Fixed arrowheads preserve the direction even in a paused frame. Only
    // the dash offsets change between stage boundaries.
    function draft(x, y1, y2, stroke) {
      const x0 = X(x), y = Y(y2), dir = Math.sign(y2 - y1);
      const trail = L(g, x0, Y(y1), x0, y, { stroke, w: 2, dash: "10 7" });
      P(g, `M${x0 - 5} ${y - 7 * dir} l5 ${7 * dir} l5 ${-7 * dir} M${x0} ${y} v${-10 * dir}`, { stroke, w: 2.3 });
      motions.push((t) => trail.setAttribute("stroke-dashoffset", -(t * 42 % 17)));
    }
    if (st !== "di") {
      T(g, 12, Y(121), "Updraft", { ...label, fill: GOLD });
      for (const x of st === "cu" ? [132, 165] : [106, 133]) draft(x, 181, st === "cu" ? 75 : 37, GOLD);
    }
    if (st !== "cu") {
      T(g, W - 12, Y(121), "Downdraft", { ...label, fill: INK, anchor: "end" });
      for (const x of st === "ma" ? [166, 193] : [132, 165]) draft(x, st === "ma" ? 48 : 68, 175, INK);
    }
    if (st === "ma") {
      T(g, W - 12, gy - 21, "Gust front", { ...label, fill: INK, anchor: "end" });
      for (const dx of [-1, 1]) {
        const x = X(180 + dx * 88);
        P(g, `M${X(180 + dx * 12)} ${gy - 10} H${x} m${-6 * dx} -5 l${6 * dx} 5 l${-6 * dx} 5`, { stroke: INK, w: 1.8 });
      }
    }
    ORDER.forEach((k, i) => {
      T(g, W * (0.18 + i * 0.32), gy + 23, ["1 Cumulus", "2 Mature", "3 Dissipating"][i],
        { ...label, fill: k === st ? GOLD : GRAY, anchor: "middle", weight: k === st ? 700 : 500 });
    });
    clock.update = (t) => {
      if (stageAt(t) !== st) return S.redraw();
      for (const move of motions) move(t);
    };
    clock.update(clock.seconds);
    const [title, summary, explanation] = ST[st];
    S.F.caption(summary, title);
    S.F.explain(`${explanation} Every thunderstorm needs moisture, an unstable lapse rate and a lifting force. Stay at least 20 NM from a severe one, and never fly under it. <span class="src">PHAK 12</span>`);
  }
  return { destroy() { S.F.destroy(); } };
}
