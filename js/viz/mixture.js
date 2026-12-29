// Mixture and leaning. Pick an altitude, slide the mixture from full rich toward idle cutoff and watch EGT and RPM
// respond: EGT climbs to a peak and then falls; RPM peaks slightly rich of peak EGT; far too lean and the engine quits.
// Round-dial 172S: tach plus an EGT gauge (no numbers, a reference pointer). G1000: an EGT bar for each cylinder and the
// first cylinder to peak, with its difference from peak.
// One reference throughout: the first cylinder to peak in this illustrative
// fixed-pitch, ≤75% cruise comparison. Crossing to lean of peak demonstrates
// why the sign of ΔPEAK alone cannot identify the side. See 172SPHAUS-03 4-35.
// C172S POH 4 (Leaning Using EGT table): recommended lean 50 °F rich of peak EGT; best economy peak EGT. Standard-atmosphere density ratios.
// Curve shapes, RPM values and the per-cylinder spread are illustrative, not published numbers.
import { h } from "../core/util.js?v=826de2cfe4";
import { chips, slider, row } from "./base.js?v=826de2cfe4";
const ACC = "#79bcff"; // Distinguish RPM from the gold EGT curve.
import { pxScene, T, L, P, C, R, INK, GRAY, DIM } from "./kit.js?v=826de2cfe4";
import { dial, eisCell, COL } from "./dial.js?v=826de2cfe4";
const SIG = { 0: 1, 5000: 0.862, 10000: 0.738 }, OFF = [0.045, 0, 0.08, 0.025];
const FIRST = OFF.indexOf(Math.min(...OFF));
// Calibrate illustrative knob travel to integral slider positions. At every
// altitude the peak and both 50° comparison points are reachable on keys.
const peakAt=a=>Math.round(68*SIG[a]);
const richStep=a=>Math.round(peakAt(a)*.2);
const leanStep=a=>Math.round(peakAt(a)*Math.sqrt(.02));
export const dOf=(m,a)=>{
  const x=m-peakAt(a);
  return x>=0 ? x*.2/richStep(a) : x*Math.sqrt(.02)/leanStep(a);
};
export const mFor=(d,a)=>Math.max(0,Math.min(100,Math.round(peakAt(a)+
  (d>=0 ? richStep(a)*d/.2 : leanStep(a)*d/Math.sqrt(.02)))));
export const dEgt = (d) => d>=0 ? -250*d : -2500*d*d; // °F relative to peak
const QUIT = -.32;
export function power(d) { if(d<QUIT)return 0; return d>.22 ? 1-.15*(d-.22)**2 : 1-.8*(d-.22)**2; }
export function zone(d,a,m) {
  if(d<QUIT)return "quit";
  if(d<-.2)return "toolean";
  if(d<0)return "lop";
  if(d===0)return "peak";
  if(Math.round(dEgt(d))===-50)return "rec";
  if(d<=.3)return "rop";
  if(a===0&&m>=95)return "fullrich";
  return d<=.6?"rich":"toorich";
}
const SAY = {
  toorich: ["Rich at altitude", "The same fuel meets less air. Extra fuel can mean lost power, rough running and fouled plugs."],
  fullrich: ["Full rich", "Keep the same knob position and change altitude. What happens to the air available for each unit of fuel?"],
  rich: ["Rich side", "As you lean toward peak, less excess fuel cools the charge. Follow the gold EGT trace."],
  rop: ["Rich of peak", "In this example RPM peaks while EGT is still rising. The two peaks measure different things."],
  rec: ["50 °F rich of peak", "Coming back from peak by adding fuel gives the recommended lean setting for this example."],
  peak: ["Peak EGT", "This is the best economy setting in the example if the engine runs smoothly. Now move toward rich."],
  lop: ["Lean side · comparison only", "The EGT difference is negative on either side of peak. This handbook does not approve operating leaner than the first cylinder’s peak."],
  toolean: ["Too lean", "There is too little fuel to sustain smooth power. This part of the curve is for comparison only."],
  quit: ["No sustained power", "This model has run out of usable mixture. In flight follow the applicable power-loss procedure."]
};
export function mount(host,{initial}={}) {
  const preset=initial?.setting??"rich";
  const mixture=(k,alt)=>k==="rich"?100:mFor({peak:0,rec:.2,lean:-Math.sqrt(.02)}[k],alt);
  let panel=initial?.panel??"round",alt=5000,m=mixture(preset,alt),peaked=preset!=="rich";
  const S=pxScene(host,{cls:"xtall mixture", corners:{tl:"Cruise · ≤75%",tr:"Rich side"}},draw);
  const r0 = row(S.F.ctrl, "Panel"); chips(r0, [["round", "Round dials"], ["g1000", "G1000"]], panel, (v) => { panel = v || "round"; S.redraw(); }, { label: "Panel" });
  const r1 = row(S.F.ctrl, "Altitude"); chips(r1, [["0", "Sea level"], ["5000", "5,000 ft"], ["10000", "10,000 ft"]], String(alt), (v) => { alt = +(v || 0); peaked = false; pre.set(null); S.redraw(); }, { label: "Altitude" });
  const r2 = row(S.F.ctrl, "Mixture");
  const sm = slider(r2,{label:"Pull to lean",min:0,max:100,value:100-m,
    fmt:x=>x===0?"Full rich":x===100?"Cutoff":x+"% out",
    oninput:x=>{m=100-x;pre.set(null);S.redraw();}});
  // Relative flow is a teaching aid, separate from the simulated instruments.
  // The actual G1000 reports GPH. These curves aren't fuel planning data.
  const relative=h("strong",{});
  r2.append(h("div",{class:"mixture-flow"},h("span",{},"Fuel flow"),relative));
  const pre=chips(row(S.F.ctrl,"Try"),[
    ["rich","Full rich"],["peak","Peak EGT"],["rec","50° rich"],["lean","50° lean"]
  ],preset,k=>{
    m=mixture(k,alt);
    peaked=k!=="rich";
    sm.set(100-m,false);
    S.redraw();
  },{label:"Compare EGT"});
  function draw(g, W, H, top) {
    const wide=W>=600, d=dOf(m,alt), z=zone(d,alt,m), pw=power(d);
    if(d<=0)peaked=true;
    if(m>=95||!pw)peaked=false;
    const base=2450-alt*.015, rpm=pw?base-(1-pw)*900:0, egtV=x=>.88+dEgt(x)/540;
    const delta=Math.round(dEgt(d));
    const side=!pw?"No power":d===0?"Peak":d<0?"Lean":"Rich";
    const diff=delta===0?"0":"−"+Math.abs(delta);
    const readout=pw?diff+" °F · "+side:side;
    S.F.corner("tr",readout);
    const flow=m===0?"Cut off":!pw?"No sustained power":
      d<0?"Lower than at peak":d>0?"Higher than at peak":"At peak EGT";
    if(relative.textContent!==flow)relative.textContent=flow;
    sm.input.setAttribute("aria-valuetext",sm.el.querySelector("output").textContent+". Fuel flow. "+flow+".");
    S.F.root.dataset.mixture=z;
    S.el.setAttribute("aria-label",pw?
      `Cruise illustration. ${Math.round(rpm/10)*10} RPM. EGT ${Math.abs(delta)} degrees Fahrenheit below peak. ${side}.`:
      "No power in the mixture model.");
    // Use separate lanes and scales. RPM and temperature must not appear to
    // be equal at a crossover. The gold and blue cursors share a knob position.
    const cx0=48, cx1=wide?W*.565:W-15,cy0=top+18,cy1=wide?H-34:top+(H-top)*.46;
    const X=mm=>cx0+(100-mm)*(cx1-cx0)/100;
    const half=(cy1-cy0)/2, mid=cy0+half;
    const YE=e=>cy0+9+Math.min(1,-e/285)*(half-18);
    const YR=r=>mid+9+(base-r)/235*(half-18);
    const mp=peakAt(alt),mr=mFor(.2,alt),mq=Math.ceil(mp+leanStep(alt)*QUIT/Math.sqrt(.02));
    R(g,cx0,cy0,cx1-cx0,cy1-cy0,{fill:"#08131f",stroke:"#33445a",rx:6});
    R(g,X(mp),cy0+1,cx1-X(mp)-1,cy1-cy0-2,{fill:"#2a2025",rx:4});
    for(let j=1;j<10;j++)L(g,X(j*10),cy0,X(j*10),cy1,{stroke:"#314053",op:.48,w:.8});
    for(let j=1;j<4;j++)L(g,cx0,cy0+half*j/2,cx1,cy0+half*j/2,{stroke:"#39495f",op:j===2?1:.45,w:1});
    T(g,cx0-9,cy0+half*.5+4,"EGT",{size:12,anchor:"end",fill:COL.yellow,weight:600});
    T(g,cx0-9,mid+half*.5+4,"RPM",{size:12,anchor:"end",fill:ACC,weight:600});
    for(const [v,label,at] of [[mp,"Peak EGT","start"],[mr,"50° rich","end"]]){
      L(g,X(v),cy0,X(v),cy1,{stroke:GRAY,op:.7,w:1,dash:"3 4"});
      T(g,X(v)+(at==="start"?4:-4),cy0-6,label,{size:12,anchor:at,fill:v===m?INK:GRAY});
    }
    const trace=(y,color,floor)=>{
      let path="";
      for(let mm=100;mm>=mq;mm--){
        path+=(mm===100?"M":"L")+X(mm).toFixed(1)+","+y(dOf(mm,alt)).toFixed(1);
      }
      P(g,path+`V${floor}H${cx0}Z`,{fill:color,op:.08,stroke:"none"});
      P(g,path,{stroke:color,w:2.1});
    };
    trace(dd=>YE(dEgt(dd)),COL.yellow,mid);
    trace(dd=>YR(base-(1-power(dd))*900),ACC,cy1);
    T(g,cx0,cy1+17,"Full rich",{size:12,fill:GRAY});
    T(g,cx1,cy1+17,"Lean →",{size:12,anchor:"end",fill:GRAY});
    if(cx1-X(mq)>56)T(g,(cx1+X(mq))/2,mid-9,"No power",{size:11,anchor:"middle",fill:pw?GRAY:INK});
    L(g,X(m),cy0+1,X(m),cy1-1,{stroke:pw?INK:COL.red,op:.66,w:1.4});
    if(pw)for(const [y,color] of [[YE(dEgt(d)),COL.yellow],[YR(rpm),ACC]]){
      C(g,X(m),y,10,{fill:color,op:.19}); C(g,X(m),y,5,{fill:color,stroke:INK,sw:1.4});
    }
    // instruments
    const ix0 = wide ? W * 0.6 + 24 : 16, ix1 = W - 16, iy0 = wide ? top + 4 : cy1 + 34, iy1 = H - 14, iw = ix1 - ix0, ih = iy1 - iy0;
    // the red mixture knob: pushed in = full rich, pulled out = lean (idle cutoff all the way out)
    const knob = (kx, ky, len) => { const out = (100 - m) / 100 * len; R(g, kx, ky - 9, len + 14, 18, { fill: "#0d0d10", stroke: "rgba(242,241,236,.14)", sw: 1, rx: 4 });
      R(g, kx + 4, ky - 2.5, out + 6, 5, { fill: "#8c8c90" }); C(g, kx + out + 14, ky, 11, { fill: COL.red, stroke: "#f2a39c", sw: 1 }); for (let j = -1; j <= 1; j++) L(g, kx + out + 9, ky + j * 4.5, kx + out + 19, ky + j * 4.5, { stroke: "rgba(0,0,0,.35)", w: 1.2 });
      T(g, kx, ky + 26, "MIXTURE", { size: 11, fill: GRAY }); T(g, kx + len + 14, ky + 26, m >= 100 ? "Full rich" : m <= 0 ? "Cutoff" : "pulled " + (100 - m) + "%", { size: 11, anchor: "end", fill: INK }); };
    if (panel === "round") {
      const kH = wide ? 58 : 0, r = Math.min(wide ? (ih - kH) * 0.22 : iw * 0.2, wide ? iw * 0.4 : ih * 0.42, 70), ax = wide ? ix0 + iw / 2 : ix0 + iw * 0.27, ay = wide ? iy0 + r + 8 : iy0 + ih / 2, bx = wide ? ax : ix0 + iw * 0.73, by = wide ? iy0 + (ih - kH) - r - 4 : ay;
      dial(g, ax, ay, r, { min: 0, max: 3500, arcs: [[2100, 2500 + alt / 50, "green"]], reds: [2700], ticks: [0, 500, 1000, 1500, 2000, 2500, 3000, 3500], nums: [[1000, "10"], [2000, "20"], [3000, "30"]], title: "RPM ×100", focus: true, value: rpm, fmt: (v) => String(Math.round(v / 10) * 10) });
      const eg = dial(g, bx, by, r, { min: 0, max: 1, ticks: [0.25, 0.5, 0.75], title: "EGT", focus: true, value: pw ? egtV(d) : 0.15 });
      const a = eg.ang(0.85) * Math.PI / 180; L(g, bx + Math.sin(a) * (r - 18), by - Math.cos(a) * (r - 18), bx + Math.sin(a) * (r - 2), by - Math.cos(a) * (r - 2), { stroke: COL.yellow, w: 3 });
      if (wide) knob(ix0 + 6, iy1 - 30, iw - 30);
    } else {
      // a G1000 engine strip: dark screen in a bezel, RPM cell, then a bar per cylinder with the first to peak in cyan
      const sw2 = Math.min(iw, 470), sx = ix0+(iw-sw2)*.5, sy = iy0, sh = (wide ? ih - 62 : ih);
      R(g, sx - 6, sy - 2, sw2 + 12, sh + 4, { fill: "#1b1b1f", stroke: "rgba(242,241,236,.18)", sw: 1, rx: 10 }); R(g, sx, sy + 4, sw2, sh - 8, { fill: "#050506", rx: 4 });
      const ix = sx + 12, iwx = sw2 - 24; T(g, sx + sw2 / 2, sy + 22, "ENGINE", { size: 11, anchor: "middle", fill: COL.cyan, weight: 600 });
      eisCell(g, ix, sy + 46, iwx, { label: "RPM", min: 0, max: 3000, bands: [[2100, 2500 + alt / 50, "green"], [2700, 3000, "red"]], value: rpm, fmt: (v) => String(Math.round(v / 10) * 10), focus: true });
      const ds = OFF.map((o) => d + o), first = FIRST, past = peaked, bw = Math.min(12, iwx / 14), gap = (iwx - 48 - 4 * bw) / 3, bx0 = ix + 24, bTop = sy + 96, bBot = sy + sh - 34;
      T(g, ix, sy + 86, "EGT °F", { size: 11, fill: GRAY });
      ds.forEach((dd, i) => { const v = pw ? Math.max(0.1, Math.min(1, egtV(dd))) : 0.1, x = bx0 + i * (bw + gap), hh = (bBot - bTop) * v, hot = i === first;
        R(g, x, bTop, bw, bBot - bTop, { stroke: "rgba(242,241,236,.12)", sw: 1, rx: 2 }); R(g, x + 2, bBot - hh, bw - 4, hh, { fill: hot && past ? COL.cyan : "rgba(242,241,236,.34)", rx: 1 }); L(g, x - 3, bBot - hh, x + bw + 3, bBot - hh, { stroke: hot && past ? COL.cyan : INK, w: 2 }); T(g, x + bw / 2, bBot + 16, String(i + 1), { size: 11, anchor: "middle", fill: hot && past ? COL.cyan : GRAY }); });
      T(g, ix + iwx, sy + 86, pw && past ? `ΔPEAK ${diff} °F` : pw ? "Find peak" : "", { size: 12, anchor: "end", fill: past ? COL.cyan : GRAY, weight: 600 });
      if (wide) knob(ix0 + 6, iy1 - 30, iw - 30);
    }
    S.F.caption(SAY[z][0],SAY[z][1]);
  }
  S.F.explain(`<p>Watch <strong>EGT</strong> in gold and <strong>RPM</strong> in blue. In the G1000 view, compare 50° rich with 50° lean. Cylinder 2 peaks first here. Both readings show −50 °F. Check the fuel flow. The airplane displays gallons per hour. Here you can see whether flow is higher or lower than it was at peak EGT. The lean side is for comparison only. <span class="src">172SPHAUS-03 POH 4 · Illustrative curves, RPM and knob travel</span></p>`);
  return { destroy: () => S.F.destroy() };
}
