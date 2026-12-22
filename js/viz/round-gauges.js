// Faces are simplified from the PHAK Ch 8 figures and a round-gauge C172S panel.
// Airspeed markings reuse the V-speeds dial (C172S POH Fig 2-2); tachometer markings are C172S POH Fig 2-3 (sea-level green arc).
// Reuse the same faces for the instrument lessons, failures and the six-pack.
import { tachAngle as tA, airspeedAngle as asA, verticalSpeedAngle as vsA } from "./dial-scales.js?v=d1044e3f4b";
import { FAINT, FAINT2 } from "./base.js?v=d1044e3f4b";
import { s } from "../core/util.js?v=d1044e3f4b";
const INK = "#F2F1EC", DIM = "#adbed1", FACE = "#09121d";
const COL = { white: "#F2F1EC", green: "#3FA66B", yellow: "#D9B23A", red: "#D9493E", sky: "#2E4D6B", ground: "#634631" };
const P = (a, r) => { const t = (a * Math.PI) / 180; return [+(Math.sin(t) * r).toFixed(2), +(-Math.cos(t) * r).toFixed(2)]; };
const arc = (a0, a1, r) => { const [x1, y1] = P(a0, r), [x2, y2] = P(a1, r); return `M${x1},${y1} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x2},${y2}`; };
const txt = (g, x, y, t, o = {}) => { const e = s("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central", fill: o.fill || DIM, "font-size": o.size || 14, "font-family": o.mono ? "IBM Plex Mono" : "Inter", "font-weight": o.w || 600, ...(o.attrs || {}) }, g); e.textContent = t; return e; };
// All tick marks of one weight can share a path. Keep the same coordinates
// as individual marks, including on rotating cards.
function ticks(g, draw) {
  const paths = new Map();
  draw((a, r1, r2, w) => {
    const d = `M${P(a, r1)}L${P(a, r2)}`;
    paths.set(w, (paths.get(w) || "") + d);
  });
  for (const [width, d] of paths) s("path", { d, fill: "none", stroke: FAINT2, "stroke-width": width }, g);
}
const tick = (g, a, r1, r2, w, col) => { const [x1, y1] = P(a, r1), [x2, y2] = P(a, r2); s("line", { x1, y1, x2, y2, stroke: col, "stroke-width": w }, g); };
function base(label) { const el = s("svg", { viewBox: "-100 -100 200 200", role: "img", "aria-label": label, class: "ip-svg" });
  // A matte case around the existing 92-unit dial. Keep the movement and
  // its scale entirely inside the bezel so the readings stay unchanged.
  s("rect",{x:-99,y:-99,width:198,height:198,rx:20,fill:"#142131",stroke:"#374c63","stroke-width":1.5},el);
  for(const x of [-83,83])for(const y of [-83,83]){
    s("circle",{cx:x,cy:y,r:6,fill:"#0b131d",stroke:"#5d7389","stroke-width":1.2},el);
    s("path",{d:`M${x-3} ${y+2}l6 -4`,stroke:"#8298ae","stroke-width":1.3},el);
  }
  s("circle",{r:97,fill:"#233346",stroke:"#70879e","stroke-width":1.2},el);
  s("circle",{r:92,fill:FACE,stroke:"#060b12","stroke-width":3},el);
  return el;
}
const hub = (g) => {
  s("circle",{r:6,fill:"#26394b",stroke:INK,"stroke-width":1.8},g);
  s("circle",{r:2,fill:INK},g);
};
// Numerals sit above the hands with a thin face-colored halo, so a hand pointing at a number never hides it.
const finish = (el) => { el.querySelectorAll(":scope > text").forEach((t) => { t.setAttribute("stroke", FACE); t.setAttribute("stroke-width", 3.2); t.setAttribute("paint-order", "stroke"); el.append(t); }); hub(el); return el; };
const needle = (g, a, len, w = 3.2) => { const n = s("g", { transform: `rotate(${a})` }, g); s("path", { d: `M${-w},14 L${-w * 0.7},${-len + 8} L0,${-len} L${w * 0.7},${-len + 8} L${w},14 Z`, fill: INK }, n); return n; };

// Airspeed: same geometry as the V-speeds dial (30–180 KIAS over ±150°)
export { asi, alt, vsi, ai };
export const airspeedBands = {
  white:[40,85,68,"#f2f1ec"], green:[48,129,76,"#57d398"],
  yellow:[129,163,76,"#ffda63"], red:[163,163,76,"#ff7064"]
};
export function airspeedGauge(v) {
  const el = base(`Airspeed indicator reading ${v} knots`);
  const scale = s("g",{class:"dial-arcs"},el);
  ticks(scale, mark => {
    for (let k = 30; k <= 180; k += 5) mark(asA(k), k%10 ? 86 : 81, 91, k%20===0 ? 2 : 1.3);
  });
  const arcs={};
  for(const [name,[low,high,r,color]] of Object.entries(airspeedBands)){
    const limit=low===high, a=asA(low);
    const d=limit ? `M${P(a,65)}L${P(a,91)}` : arc(a,asA(high),r);
    arcs[name]=s("path",{d,fill:"none",stroke:color,"stroke-width":limit?3.4:5.1},scale);
  }
  for (let k = 40; k <= 180; k += 20) {
    const [x,y] = P(asA(k), k<100?53.8:55);
    txt(el,x,y,k,{size:12.8,w:650,fill:INK});
  }
  txt(el,-2,25,"KNOTS",{size:11.5,mono:true,w:500,attrs:{"letter-spacing":.9}});
  const arm=needle(scale,asA(v),86,2.55);
  arm.setAttribute("data-pointer","speed");
  arm.setAttribute("pointer-events","none");
  return {el:finish(el),arm,arcs};
}
function asi(v) { return airspeedGauge(v).el; }

// Altimeter: 0–9 around the dial; 100-ft (long), 1,000-ft (short, wide) and 10,000-ft (thin, triangle tip) hands
function alt(ft, setting) { const el = base(`Altimeter reading ${ft.toLocaleString("en-US")} feet, set to ${setting}`);
  ticks(el, (mark) => {
    for (let i = 0; i < 50; i++) mark(i * 7.2, i % 5 ? 84 : 78, 91, i % 5 ? 1.2 : 2);
  });
  for (let i = 0; i < 10; i++) { const [x, y] = P(i * 36, 64); txt(el, x, y, i, { size: 16, fill: INK, w: 700 }); }
  s("rect", { x: 38, y: -7.5, width: 40, height: 15, rx: 2, fill: "#0A0A0B", stroke: FAINT, "stroke-width": 1 }, el);
  txt(el, 58, 0.5, setting, { size: 11.5, mono: true, w: 500, fill: INK });
  const g = s("g", { transform: `rotate(${(ft / 10000) * 36})` }, el); s("line", { x1: 0, y1: 10, x2: 0, y2: -80, stroke: INK, "stroke-width": 1.4 }, g); s("path", { d: "M-5,-80 L0,-90 L5,-80 Z", fill: INK }, g);
  const t = s("g", { transform: `rotate(${((ft % 10000) / 1000) * 36})` }, el); s("path", { d: "M-5,10 L-6,-34 L0,-46 L6,-34 L5,10 Z", fill: INK }, t);
  needle(el, ((ft % 1000) / 100) * 36, 82, 2.6); return finish(el); }

// Vertical speed: 0 at nine o'clock, up clockwise, down counterclockwise, ±2,000 fpm
function vsi(fpm) { const el = base(`Vertical speed indicator reading ${fpm} feet per minute`);
  ticks(el, (mark) => {
    for (let f = -2000; f <= 2000; f += 100) mark(vsA(f), f % 500 ? 85 : 79, 91, f % 500 ? 1.2 : 2);
  });
  for (const f of [500, 1000, 1500, 2000]) for (const sgn of [1, -1]) { const [x, y] = P(vsA(f * sgn), 64); txt(el, x, y, f / 100, { size: 14 }); }
  { const [x, y] = P(vsA(0), 64); txt(el, x, y, "0", { size: 14 }); }
  txt(el, -26, -28, "UP", { size: 11.5, mono: true, w: 500 }); txt(el, -26, 28, "DOWN", { size: 11.5, mono: true, w: 500 });
  txt(el, 30, 17, "100 FT", { size: 11.5, mono: true, w: 500 }); txt(el, 30, 34, "PER MIN", { size: 11.5, mono: true, w: 500 });
  needle(el, vsA(fpm), 82); return finish(el); }

// Compass card shared by the heading indicator and the course selector
const CARD = { 0: "N", 30: "3", 60: "6", 90: "E", 120: "12", 150: "15", 180: "S", 210: "21", 240: "24", 270: "W", 300: "30", 330: "33" };
function card(el, hdg, rT, rL, size) { const g = s("g", { transform: `rotate(${-hdg})` }, el);
  ticks(g, (mark) => {
    for (let a = 0; a < 360; a += 5) mark(a, a % 10 ? rT - 5 : rT - 9, rT, a % 30 === 0 ? 2 : 1.2);
  });
  for (const [a, t] of Object.entries(CARD)) { const [x, y] = P(+a, rL); txt(g, x, y, t, { size, fill: /[NESW]/.test(t) ? INK : DIM, w: 700, attrs: { transform: `rotate(${a} ${x} ${y})` } }); }
  return g; }
export { base as instrumentCase };
export function headingGauge(hdg=0,magnetic=false){
  const el=base(`${magnetic?"Vertical card magnetic compass":"Heading indicator"} reading ${hdg} degrees`);
  const compass=card(el,hdg,90,65,16);
  for(const a of [45,135,225,315]){
    const [x,y]=P(a,94);
    s("circle",{cx:x,cy:y,r:2,fill:FAINT2},el);
  }
  s("circle",{r:45,stroke:"#233344","stroke-width":1.5,fill:"#0c1826"},el);
  // Top index and airplane stay on the case as the card turns.
  s("path",{d:"M0 -76L-5.5 -90H5.5Z",fill:"#ffcc68",stroke:FACE,"stroke-width":1},el);
  s("path",{d:"M0 -39Q3 -38 3 -31L4 -12L36 -3V2L4 -2L2.5 23L14 29V32L2 30L0 36L-2 30L-14 32V29L-2.5 23L-4 -2L-36 2V-3L-4 -12L-3 -31Q-3 -38 0 -39Z",fill:magnetic?INK:"#ffcb62",stroke:FACE,"stroke-width":1.2,"stroke-linejoin":"round"},el);
  return {el,compass};
}
const hi = hdg => headingGauge(hdg).el;

// Turn rate in degrees per second, positive to the right. Ball travel
// is schematic. On a two-minute face the low wing meets the 3°/s index.
// This miniature airplane is independent of the attitude indicator.
function tc(rate=0,ball=0) {
  const side=ball<0?"left":ball>0?"right":"centered";
  const turn=rate?Math.abs(rate).toFixed(1)+" degrees per second "+(rate>0?"right":"left"):"no turn";
  const el=base("Turn coordinator, "+turn+", ball "+side);
  const stroke=(d,color,w)=>s("path",{d,stroke:color,"stroke-width":w,"stroke-linecap":"round",fill:"none"},el);
  for(const sign of [-1,1]){
    tick(el,90*sign,70,88,4.2,INK);
    tick(el,110*sign,70,88,4.2,INK);
    txt(el,63*sign,42,sign>0?"R":"L",{size:14,fill:INK,w:700});
  }
  txt(el,0,-70,"TURN",{size:11.4,w:600});
  txt(el,0,-52,"COORDINATOR",{size:11.4,w:600});
  // Thin slots in the case help distinguish the fixed references.
  stroke("M-24 -70H-35M24 -70H35","#546d85",1.3);
  const tilt=Math.max(-36,Math.min(36,rate*20/3));
  const miniature=s("g",{transform:`rotate(${tilt})`,"data-pointer":"turn"},el);
  s("path",{d:"M-66 -2L-9 -4Q-7 -8 -3 -9L-2 -23H2L3 -9Q7 -8 9 -4L66 -2V2L9 4Q0 16 -9 4L-66 2Z",fill:INK,stroke:"#fff","stroke-width":.9,"stroke-linejoin":"round"},miniature);
  s("rect",{x:-17,y:-13,width:34,height:3,rx:1,fill:INK},miniature);
  const tube="M-44 46Q0 64 44 46";
  stroke(tube,"#324658",23);
  stroke(tube,"#89969f",20);
  stroke(tube,"#e5e6df",16);
  const x=Math.max(-1,Math.min(1,ball))*32,y=55-9*(x/44)**2;
  s("circle",{cx:x,cy:y,r:7.5,fill:"#071019",stroke:"#1d2431","data-pointer":"ball"},el);
  s("circle",{cx:x-2.6,cy:y-3.4,r:1.65,fill:"#798594"},el);
  stroke("M-44 42Q0 60 44 42","rgba(255,255,255,.6)",2);
  stroke("M-10 46V62M10 46V62","#192332",1.75);
  txt(el,0,78,"2 MIN",{size:12,mono:true,fill:INK,w:600});
  return el;
}

// A fixed miniature airplane against a rotating horizon. The sky pointer
// rotates with the horizon but never translates with pitch. Smaller cockpit
// inserts and the full-size instrument share this drawing and pitch scale.
let faceId=0;
export function drawAI(parent,cx,cy,r,pitch,bank) {
  const root=s("g",{transform:`translate(${cx} ${cy}) scale(${r/100})`},parent);
  s("circle",{r:99,fill:FACE,stroke:"#718aa3","stroke-width":1.3},root);
  const id="attitude-window-"+(++faceId);
  s("circle",{r:84},s("clipPath",{id},s("defs",{},root)));
  const inner=s("g",{"clip-path":"url(#"+id+")"},root);
  const card=s("g",{"data-pointer":"sky"},inner);
  const scene=s("g",{transform:`translate(0 ${pitch*3.2})`,"data-pointer":"pitch"},card);
  s("rect",{x:-90,y:-200,width:180,height:200,fill:"#315f88"},scene);
  s("rect",{x:-90,y:0,width:180,height:200,fill:"#69482e"},scene);
  const stroke=(g,d,color,width)=>s("path",{d,stroke:color,"stroke-width":width,"stroke-linecap":"round","stroke-linejoin":"round",fill:"none"},g);
  for(let j=0;j<4;j++){
    s("rect",{x:-90,y:-12*(j+1),width:180,height:12,fill:"#99d4ff",opacity:.19-j*.048},scene);
    s("rect",{x:-90,y:12*j,width:180,height:12,fill:"#ffcc93",opacity:.18-j*.046},scene);
  }
  stroke(scene,"M-91 0H91",INK,2.4);
  for(const a of [5,10,15,20,25,30])for(const side of [1,-1]){
    const y=-side*a*3.2,w=a%10?10:a===10?22:29;
    stroke(scene,`M-${w} ${y}H${w}`,"#f5f4eb",a%10?1.5:2.1);
  }
  s("path",{d:"M0 -84L-7 -72H7Z",fill:INK,stroke:"#101e2d","stroke-width":1},card);
  s("circle",{r:84,fill:"none",stroke:"#bccddd","stroke-width":1.25},root);
  for(const a of [-90,-60,-30,-20,-10,10,20,30,60,90]){
    tick(root,a,86,a%30?92:97,a%30?1.8:3,INK);
  }
  s("path",{d:"M0 -85L-6 -96H6Z",fill:"#ffcd69"},root);
  const symbol="M-62 0H-22L-12 10M62 0H22L12 10";
  stroke(root,symbol,"#0d1925",8);
  stroke(root,symbol,"#ffcb62",4.8);
  s("circle",{r:4.7,fill:"#ffcb62",stroke:"#0d1925","stroke-width":2},root);
  const setBank=b=>card.setAttribute("transform",`rotate(${-b})`);
  setBank(bank);
  return setBank;
}
function ai(pitch=0,bank=0) {
  const roll=bank?Math.abs(bank)+" degrees "+(bank<0?"left":"right"):"wings level";
  const note=pitch?Math.abs(pitch)+" degrees "+(pitch<0?"down":"up"):"level";
  const el=base(`Attitude indicator, ${roll}, pitch ${note}`);
  drawAI(el,0,0,91,pitch,bank);
  return el;
}

// Tachometer: RPM x 100, green arc 2,100–2,500 (sea level), red line 2,700 (POH Fig 2-3)
function tach(rpm) { const el = base(`Tachometer reading ${rpm} RPM`);
  ticks(el, (mark) => {
    for (let r = 0; r <= 3500; r += 100) mark(tA(r), r % 500 ? 85 : 79, 91, r % 500 ? 1.2 : 2);
  });
  for (let r = 0; r <= 3500; r += 500) { const [x, y] = P(tA(r), 64); txt(el, x, y, r / 100, { size: 13 }); }
  s("path", { d: arc(tA(2100), tA(2500), 76), stroke: COL.green, "stroke-width": 5, fill: "none", opacity: 0.6 }, el);
  { const [x1, y1] = P(tA(2700), 70), [x2, y2] = P(tA(2700), 91); s("line", { x1, y1, x2, y2, stroke: COL.red, "stroke-width": 3, opacity: 0.75 }, el); }
  txt(el, 0, 35, "RPM", { size: 11.5, mono: true, w: 500, attrs: { "letter-spacing": 2 } }); txt(el, 0, 49, "×100", { size: 11.5, mono: true, w: 500 });
  needle(el, tA(rpm), 84); return finish(el); }

// Course deviation indicator (VOR): course card under the top index, needle centered, five dots each side, TO flag
function cdi(crs) { const el = base(`Course deviation indicator, course ${crs}, needle centered, TO`); card(el, crs, 91, 76, 11);
  s("path", { d: "M0,-62 L-5,-70 L5,-70 Z", fill: INK }, el);
  s("circle", { r: 58, fill: "#0A0A0B", stroke: FAINT, "stroke-width": 1 }, el);
  for (let i = 1; i <= 5; i++) for (const sgn of [-1, 1]) s("circle", { cx: sgn * i * 9.5, cy: 0, r: 2, fill: "none", stroke: DIM, "stroke-width": 1.2 }, el);
  s("circle", { r: 5, fill: "none", stroke: DIM, "stroke-width": 1.2 }, el);
  s("line", { x1: 0, y1: -52, x2: 0, y2: 52, stroke: INK, "stroke-width": 3, "stroke-linecap": "round" }, el);
  s("path", { d: "M26,-22 L19,-12 L33,-12 Z", fill: INK }, el); txt(el, 26, -32, "TO", { size: 11.5, mono: true, w: 500 });
  return el; }
export {hi,tc,tach,cdi};
