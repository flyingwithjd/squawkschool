// Segmented circle at an example airport, seen from above. Set the wind; the wind sock swings and fills, the runway most
// nearly into the wind lights up with its traffic pattern indicator, and an airplane flies that runway's pattern.
// Facts: AIM 4-3-4 (sock, tetrahedron, segmented circle, landing strip + traffic pattern indicators, "mentally enlarge"),
// AIM 4-3-3 (legs), AC 90-66C (6/6/23) 9.11 traffic flow, 11.4 base turn, 11.5 runway most nearly into the wind,
// AC 150/5345-27F 3.2.2 (sock fully extends at 15 kt) and 3.5 (swings to the wind within 5 deg at 3 kt or more).
// Both fields have 9-27. A keeps both patterns north and B keeps them south.
import { paintNumber } from "./number-paint.js?v=c2f8d58401";
import { path,box,group,line,dot,many } from "./plot.js?v=c2f8d58401";
// Runway choice has a dead band: within 5 deg of a direct crosswind the shown runway is kept (no flip-flop at 360/180).
import { frame, chips, slider, svg, defUrl, loop, ACC, FAINT, FAINT2, INK } from "./base.js?v=c2f8d58401";
import { h, s, reduced } from "../core/util.js?v=c2f8d58401";
import { T,topPlane } from "./shapes.js?v=c2f8d58401";
const D2R = Math.PI / 180, BAND = 5;
// two compositions: wide (16:9 stage) and narrow (phones, taller stage); everything is placed from these numbers
const LAY = {
  wide: { W: 1600, H: 900, rx0: 440, rx1: 1160, ry: 400, rw: 56, dy: 130, bx0: 230, bx1: 1370, cr: 70, cx: 800, cy: 713, R: 111, gap: 23, lsi: 76, tpi: 54, iw: 14, lab: 30, leg: 30, vs: 5.5, sockL: 91, tetS: 1.33 },
  narrow: { W: 1000, H: 880, rx0: 250, rx1: 750, ry: 375, rw: 52, dy: 135, bx0: 70, bx1: 930, cr: 56, cx: 500, cy: 692, R: 103, gap: 21, lsi: 69, tpi: 48, iw: 13, lab: 34, leg: 34, vs: 4.95, sockL: 86, tetS: 1.27 },
};
const n180 = (a) => ((a % 360) + 540) % 360 - 180;           // -180..180
const pt = (b, r) => [Math.sin(b * D2R) * r, -Math.cos(b * D2R) * r];   // compass bearing -> screen vector
// pure logic, exported for tests: which runway to show, given the one shown now
export function choose(wdir, wkt, cur = "27") {
  const d27 = n180(wdir - 270), d9 = n180(wdir - 90);
  let use = cur, state = "into";
  if (wkt <= 0) state = "calm";
  else if (Math.abs(d27) < 90 - BAND) use = "27";
  else if (Math.abs(d9) < 90 - BAND) use = "9";
  else state = Math.abs(d27) === 90 ? "direct" : "near";
  const d = use === "27" ? d27 : d9; const head = wkt * Math.cos(d * D2R), cross = wkt * Math.sin(d * D2R); // cross > 0: from the right
  return { use, state, head, cross, hd: Math.round(head) || 0, xd: Math.round(Math.abs(cross)), side: cross > 0 ? "right" : "left" };
}
export function mount(host, opts = {}) {
  const F = frame(host, { heading:true, cls: "segc capin", corners: { tl: "Example airport", tr: "AIM 4-3-4" } });
  let wdir = ((opts.wind ?? 240) % 360) || 360, wkt = opts.speed ?? 12, showTet = !!opts.initial?.tetrahedron, use = choose(wdir, wkt, "27").use, st = null;
  let south = opts.initial?.field==="B";
  // Only the runway-choice lesson asks for a prediction. The segmented
  // circle lesson and the related examples remain live demonstrations.
  const draft=opts.draft || {};
  let asking=!!opts.predict && !draft.picked;
  let feedback="";

  const turn = k => (k==="27")!==south ? "right" : "left";
  let compact,L=null,el=null,E={};
  // ---------- scene ----------
  function build() {
    const layout=compact?LAY.narrow:LAY.wide;
    F.stage.style.aspectRatio=layout.W+"/"+layout.H;
    L=south?{...layout,ry:layout.H-layout.ry,dy:layout.H-layout.dy,cy:layout.H-layout.cy}:layout;
    if(el)el.remove();
    el = svg(F.stage, `0 0 ${L.W} ${L.H}`); el.classList.add("seg-svg"); E = {};
    const cid = "segclip" + Math.random().toString(36).slice(2, 7);
    const cut=s("clipPath", { id: cid }, el.querySelector("defs"));
    const root = s("g", {}, el);
    const pad=s("g",{},root),mid=L.W/2,band=L.rw*.67;
    // Clear of the flight path, a parallel taxiway helps anchor the plan view.
    const pavement=(south?-1:1), apronY=L.ry+pavement*L.rw*1.7;
    const a=L.rx0+24,b=L.rx1-24;
    const center=`M${a} ${L.ry} V${apronY-pavement*20} q0 ${pavement*20} 20 ${pavement*20} H${b-20}q20 0 20 ${-pavement*20} V${L.ry}M${mid} ${apronY}V${L.ry}`;
    const turnOff=pavement*L.rw;
    const split=L.ry+pavement*L.rw*2.53;
    const ramp=box(a+46,apronY-26,b-a-92,52,"#274056","#41586e",5)+
      many(4,i=>group(
        box(-17,-10,34,20,"#415973","#64819a",1)+line(-16,-1,16,-1,"#91a4b4",2)+
        line(-13,8,12,8,"#162537",4),
        a+70+i*42,apronY+pavement*20,south?0:180))+
      many(3,i=>group(path("M-9 -7V6H9V-7M0 6V12","#ac935b",2),b-68-i*32,apronY+pavement*15,south?180:0));
    const hold=path("M-12 3H12M-12 8H12","#eac570",2)+
      many(2,i=>line(-12,-2-i*5,12,-2-i*5,"#eac570",2,"4 3"));
    pad.innerHTML=box(L.rx0-25,L.ry-band,L.rx1-L.rx0+50,band*2,"#192934","#2c4355",18)+
      path(center,"#32495d",22)+ramp+path(center,"#b19660",2)+
      [a,mid,b].map(x=>group(hold,x,L.ry+turnOff,south?180:0)).join("")+
      box(0,south?0:split,L.W,south?split:L.H-split,"#0c1826","none",0)+line(0,split,L.W,split,"#31455a",2);
    // Clip the drifting wind arrows to the airport, leaving the enlarged
    // segmented circle undisturbed on the other side of the rule.
    s("rect",{x:0,y:south?split:0,width:L.W,height:south?L.H-split:split},cut);
    const wg = s("g", { "clip-path": `url(#${cid})` }, root); E.wrot = s("g", {}, wg); E.wmov = s("g", {}, E.wrot);
    const span = Math.hypot(L.W, L.H) / 2 + 240;
    let dd = ""; for (let y = -span; y <= span; y += 140) for (let x = -span - 220; x <= span; x += 220) { const o = (Math.round(y / 140) % 2) * 110 + x;
      dd += `M${o},${y}L${o + 64},${y}M${o + 54},${y - 7}L${o + 64},${y}L${o + 54},${y + 7}`; }
    s("path", { d: dd, fill: "none", stroke: INK, "stroke-opacity": 0.12, "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }, E.wmov);
    // runway 9-27: edges, threshold bars, numbers read by the pilot landing on each end, dashed centerline
    const { rx0, rx1, ry, rw } = L, g = s("g", {}, root);
    s("rect", { class:"seg-runway", x: rx0, y: ry - rw / 2, width: rx1 - rx0, height: rw, fill: "#1d2f42", stroke: "#7a93aa", "stroke-width": 2 }, g);
    for (const [x, k] of [[rx0 + 10, 1], [rx1 - 10, -1]]) for (let i = 0; i < 4; i++) { const yy = ry - rw / 2 + 7 + i * (rw - 14) / 3; s("line", { x1: x, y1: yy, x2: x + k * 18, y2: yy, stroke: FAINT2, "stroke-width": 3 }, g); }
    for(const [number,x,angle] of [["9",rx0+38,90],["27",rx1-38,-90]]){
      const panel = s("g",{},g);
      panel.innerHTML=paintNumber(number,x,ry,angle,.68,"currentColor");
      E["n"+number]=panel;
    }
    s("line", { x1: rx0 + 96, y1: ry, x2: rx1 - 96, y2: ry, stroke: FAINT2, "stroke-width": 3, "stroke-dasharray": "34 26" }, g);
    // traffic pattern (active runway), leg labels, airplane
    E.pat = s("path", { d: "", fill: "none", stroke: "#a2bbd3", "stroke-width": 4, "stroke-opacity": 0.85, "stroke-dasharray": "8 13", "stroke-linecap": "round" }, root);
    root.insertBefore(E.pat,g);
    E.trace=s("g",{"aria-hidden":"true"},root);
    E.legs = {}; for (const k of ["downwind", "base", "final"]) E.legs[k] = T(root, 0, 0, k, { anchor: "middle", size: L.leg, op: 0.6 });
    // The projected wind triangle fits inside the circuit. It never
    // obscures the runway or crosses the moving airplane.
    E.wind=s("g",{class:"seg-wind","aria-hidden":"true"},root);
    E.windName=T(root,mid-95,(L.dy+L.ry)/2+L.lab*.35,"Wind",{anchor:"end",size:L.lab,op:.9});
    E.plane = s("g", {class:"seg-aircraft"}, root);
    const icon=topPlane(E.plane,{stroke:"#fff1c9",fill:ACC,w:29});
    icon.setAttribute("transform","rotate(90) scale(.087)");
    // segmented circle: 12 segments, landing strip indicators in line with the runway, L-shaped traffic pattern indicators at the outer ends
    const { cx, cy, R } = L, c = s("g", {}, root);
    // Individual rectangular panels, with air between them as seen
    // from above. Keep the outline separate from both L-shaped arms.
    c.innerHTML=dot(cx,cy,R-13,"#122334","#2c4256",1.6)+many(16,i=>{
      const a=i*22.5+11.25,[x,y]=pt(a,R);
      return group(box(-12,-5.5,24,11,"#a0b6c8","none",0),cx+x,cy+y,a);
    });
    // AC 150/5340-5D Fig. 1: each landing strip indicator (16-24 ft) sits 4-12 ft outside the circle in line with the runway; the
    // traffic pattern indicator (12-20 ft, shorter) is joined at its outer end at a right angle, making an L. Mentally enlarged
    // (AIM 4-3-4), the long in-line arm is final and the short arm is base. 27's approach end is east and its base arm points
    // north (right traffic); 9's approach end is west and its base arm also points north (left traffic).
    E.ind = {}; for (const [k, sg] of [["27", 1], ["9", -1]]) { const gg = s("g", { "data-ind": k }, c), xi = cx + sg * (R + L.gap), xe = xi + sg * L.lsi, w = L.iw;
      E.ind[k] = [s("line", { x1: xi, y1: cy, x2: xe, y2: cy, stroke: FAINT2, "stroke-width": w, "data-arm": "lsi" }, gg), s("line", { x1: xe - sg * w / 2, y1: cy + (south?1:-1) * w / 2, x2: xe - sg * w / 2, y2: cy + (south?1:-1) * L.tpi, stroke: FAINT2, "stroke-width": w, "data-arm": "tpi" }, gg)];
      const xe2 = xe;
      E.ind[k].t = T(c, xe2 + sg * 42, cy + L.lab * 0.35, k+" · "+turn(k), { anchor: sg > 0 ? "start" : "end", size: L.lab, op: 0.73 }); }
    // wind sock (big end into the wind, fills with speed) and tetrahedron (small end toward the landing direction)
    E.sock = s("g", {class:"seg-sock"}, root);
    E.limp = s("g", {class:"seg-limp"}, E.sock);
    E.limp.innerHTML=dot(0,0,15,"#945533",INK,3)+dot(0,0,9,"#452c20")+
      path("M-10 9L-6 17L1 14L7 18L12 10","#ee8c49",4);
    E.cone = s("g", {class:"seg-cone"}, E.sock); E.coneP = s("path", { d: "", fill: "#ee8c49", stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, E.cone); E.stripes = s("path", { d: "", stroke: INK, "stroke-width": 2, "stroke-opacity": 0.6 }, E.cone);
    s("circle", { r: 5, fill: INK }, E.sock);
    E.tet = s("g", {class:"seg-tet"}, root);
    E.tet.innerHTML=path("M-38 -32L52 0L-38 32Z",INK,3,"#ce914c")+
      path("M-38 32L-16 0L52 0Z",INK,2,"#804e28")+path("M-38 -32L-16 0L-38 32Z",INK,2,"#593f2c");
    E.tetT = T(root, 0, 0, "Landing", { anchor: "middle", size: L.lab, op: 0.88 });
    // north arrow
    const nx = L.W - 50, ny = L.H - 60; s("line", { x1: nx, y1: ny + 30, x2: nx, y2: ny - 26, stroke: INK, "stroke-opacity": 0.5, "stroke-width": 3, "marker-end": defUrl(root,"ahw") }, root); T(root, nx - 22, ny + 12, "N", { anchor: "end", size: L.lab, op: 0.5 });
    E.path = null; E.legNow = "";
    if(opts.predict){
      E.ends=s("g",{"aria-hidden":"true"},root);
      const arrow=path("M-64 0H55M35 -18L55 0 35 18","#94b6d3",5);
      E.ends.innerHTML=group(arrow,rx0-104,ry)+group(arrow,rx1+104,ry,180);
      T(E.ends,mid-97,L.dy+L.lab*.35,"Wind",{anchor:"end",size:L.lab,op:.9});
    }
  }
  // closed pattern for the active runway: final -> runway -> upwind -> crosswind -> downwind -> base, rounded corners
  function pattern(u) {
    const { bx0, bx1, ry, dy, cr } = L, P = u === "27" ? [[bx1, ry], [bx0, ry], [bx0, dy], [bx1, dy]] : [[bx0, ry], [bx1, ry], [bx1, dy], [bx0, dy]];
    const seg = []; let d = "";
    for (let i = 0; i < 4; i++) { const p0 = P[i], p1 = P[(i + 1) % 4], p2 = P[(i + 2) % 4]; const u1 = norm(p0, p1), v = norm(p1, p2);
      const a = [p0[0] + u1[0] * cr, p0[1] + u1[1] * cr], b = [p1[0] - u1[0] * cr, p1[1] - u1[1] * cr], e = [p1[0] + v[0] * cr, p1[1] + v[1] * cr], C = [b[0] + v[0] * cr, b[1] + v[1] * cr];
      seg.push({ t: "l", a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]), i });
      const t0 = Math.atan2(b[1] - C[1], b[0] - C[0]), t1 = Math.atan2(e[1] - C[1], e[0] - C[0]); let dt = t1 - t0; if (dt > Math.PI) dt -= 2 * Math.PI; if (dt < -Math.PI) dt += 2 * Math.PI;
      seg.push({ t: "a", C, t0, dt, len: Math.abs(dt) * cr, i });
      d += (i ? "L" : "M") + a.join(",") + "L" + b.join(",") + `A${cr},${cr} 0 0 ${dt > 0 ? 1 : 0} ${e.join(",")}`; }
    return { seg, d: d + "Z", len: seg.reduce((q, x) => q + x.len, 0), ax: u === "27" ? L.rx1 : L.rx0, dx: u === "27" ? L.rx0 : L.rx1, sg: u === "27" ? -1 : 1 };
  }
  function norm(p, q) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }
  function at(pth, dist) { dist = ((dist % pth.len) + pth.len) % pth.len;
    for (const sg of pth.seg) { if (dist <= sg.len) { let x, y, hd;
        if (sg.t === "l") { const f = dist / sg.len; x = sg.a[0] + (sg.b[0] - sg.a[0]) * f; y = sg.a[1] + (sg.b[1] - sg.a[1]) * f; hd = Math.atan2(sg.b[1] - sg.a[1], sg.b[0] - sg.a[0]); }
        else { const t = sg.t0 + sg.dt * (dist / sg.len); x = sg.C[0] + L.cr * Math.cos(t); y = sg.C[1] + L.cr * Math.sin(t); hd = t + Math.sign(sg.dt) * Math.PI / 2; }
        let leg = ["final", "crosswind", "downwind", "base"][sg.i];
        if (sg.i === 0) { const past = (x - pth.ax) * pth.sg; leg = past < 0 ? "final" : (x - pth.dx) * pth.sg <= 0 ? "runway" : "upwind"; }
        return { x, y, hd: hd / D2R, leg }; } dist -= sg.len; }
    return { x: 0, y: 0, hd: 0, leg: "" }; }
  // ---------- controls: fixed rows (readouts, sliders, chips) so nothing reflows as values change ----------
  const rowR = h("div", { class: "seg-ro" }), rowS = h("div", { class: "seg-sl" }), rowC = h("div", { class: "seg-ch" }); F.ctrl.append(rowR, rowS, rowC);
  const RO = {}; for (const k of ["rw", "hw", "xw", "tp"]) { const b = h("b", {}, "–"), sp = h("span", {}, ""); rowR.append(h("div", { "data-k": k }, b, sp)); RO[k] = (v, lab) => { if (b.textContent !== v) b.textContent = v; if (sp.textContent !== lab) sp.textContent = lab; }; }
  const sDir = slider(rowS, { label: "Wind from", min: 10, max: 360, step: 5, value: wdir, fmt: (v) => String(v).padStart(3, "0") + "°", oninput: (v) => { wdir = v; feedback=""; update(); } });
  const sSpd = slider(rowS, { label: "Wind speed", min: 0, max: 25, value: wkt, fmt: (v) => v + " kt", oninput: (v) => { wkt = v; feedback=""; update(); } });
  sDir.el.dataset.k = "dir"; sSpd.el.dataset.k = "spd";
  rowC.append(h("span", { class: "seg-lab" }, "Indicators"));
  chips(rowC, [["0", "Wind sock"], ["1", "+ Tetrahedron"]], showTet?"1":"0", (v) => { showTet = v === "1"; update(); }, { label: "Indicators" });
  const airports=h("div",{class:"seg-ch"});
  rowC.after(airports);
  airports.append(h("span",{class:"seg-lab"},"Pattern"));
  chips(airports,[["A","Field A"],["B","Field B"]],south?"B":"A",v=>{
    south=v==="B";
    build();
    update();
  },{label:"Airfield pattern layout"});
  const predict=opts.predict?predictionControls():null;
  function predictionControls(){
    const prediction=h("div",{class:"seg-predict"});
    const prompt=h("strong",{}), answer=h("div",{class:"seg-ch"});
    const response=h("div",{class:"seg-response",role:"status"});
    const reverse=h("button",{type:"button",class:"chip"},"Reverse wind");
    const choices=h("div",{class:"chips",role:"group","aria-label":"Which runway has a headwind?"});
    for(const end of ["9","27"]){
      choices.append(h("button",{type:"button",class:"chip",onclick:()=>{
        feedback=end===use?`Yes. Runway ${end} gives you a ${st.hd} kt headwind.`:
          `Runway ${end} has a ${st.hd} kt tailwind. On ${use} it’s a headwind.`;
        asking=false;
        draft.picked=true;
        update();
        reverse.focus({preventScroll:true});
      }},"Runway "+end));
    }
    answer.append(choices);
    const hint=h("span",{class:"dim"},"The wide end of the windsock faces the wind. The white wind arrow shows which way the air moves.");
    prediction.append(prompt,answer,hint,response,reverse);
    F.ctrl.prepend(prediction);
    reverse.onclick=()=>{
      asking=true;
      draft.picked=false;
      // Use the two winds in the worked example, even after exploring
      // calm air, the direct crosswind or the landing direction indicator.
      sDir.set(wdir===120?300:120,false);
      sSpd.set(12,false);
      wdir=sDir.value;
      wkt=sSpd.value;
      update();
      choices.firstElementChild.focus({preventScroll:true});
    };
    return wind=>{
      F.root.classList.toggle("seg-asking",asking);
      for(const node of [rowR,rowS,rowC,airports,reverse])node.hidden=asking;
      prompt.hidden=answer.hidden=hint.hidden=!asking;
      response.textContent=asking?"":feedback||wind;
      prompt.textContent=`Wind from ${wdir}° at ${wkt} kt. Which runway gives you a headwind?`;
      reverse.textContent=(wdir===120||wdir===300)&&wkt===12?"Reverse wind":wdir===120?"Try 300° at 12 kt":"Try 120° at 12 kt";
      for(const node of [E.pat,E.trace,E.plane,...Object.values(E.legs)])node.style.display=asking?"none":"";
      E.ends.style.display=asking?"":"none";
      if(asking){
        el.setAttribute("aria-label",wind+" Runway 9 heads east. Runway 27 heads west.");
        F.caption("","");
        F.explain("");
      }
    };
  }
  // ---------- update (on change only) ----------
  function update() {
    st = choose(wdir, wkt, use); use = st.use; const lab = turn(use);
    F.root.dataset.field=south?"B":"A";
    const wind=wkt?`Wind from ${wdir} degrees at ${wkt} knots.`:"Calm wind. The sock hangs limp.";
    const tetra=showTet && !asking;
    const direction=tetra?` Tetrahedron pointing ${use==="27"?"west":"east"}.`:"";
    el.setAttribute("aria-label",`Field ${south?"B":"A"}. ${wind} Showing Runway ${use}, ${lab} traffic, downwind on the ${south?"south":"north"} side.${direction}`);
    F.root.dataset.rw = use; F.root.dataset.state = st.state; F.root.dataset.hd = st.hd; F.root.dataset.xd = st.xd;
    predict?.(wind);
    const selected=asking?null:use;
    // highlight: active runway number + its indicator; everything else stays white
    E.n27.setAttribute("color", selected === "27" ? ACC : INK); E.n9.setAttribute("color", selected === "9" ? ACC : INK);
    for (const k of ["27", "9"]) { const on = k === selected; E.ind[k].forEach((l) => { l.setAttribute("stroke", on ? ACC : FAINT2); on ? l.setAttribute("filter", defUrl(l,"gw")) : l.removeAttribute("filter"); }); E.ind[k].t.setAttribute("fill", on ? ACC : INK); E.ind[k].t.setAttribute("opacity", on ? 1 : 0.6); }
    if (!E.path || E.path.u !== use) { E.path = pattern(use); E.path.u = use; E.pat.setAttribute("d", E.path.d); placeLegs(); E.legNow = ""; }
    // sock + tetrahedron placement (tetrahedron takes the circle's center when shown)
    const sockAt = tetra ? [L.cx-115,(L.ry+L.dy)/2] : [L.cx,L.cy];
    E.sock.setAttribute("transform", `translate(${sockAt[0]} ${sockAt[1]})`); drawSock(0);
    E.tet.style.display = E.tetT.style.display = tetra ? "" : "none";
    E.tet.setAttribute("transform", `translate(${L.cx} ${L.cy}) rotate(${use === "27" ? 180 : 0}) scale(${L.tetS})`); E.tetT.setAttribute("x", L.cx); E.tetT.setAttribute("y", L.cy + (south?-L.R-L.lab*.72:L.R+L.lab*1.52));
    // Wind and the matching sock move toward the same end of the airport.
    E.wrot.style.display = wkt > 0 ? "" : "none"; E.wrot.setAttribute("transform", `translate(${L.W / 2} ${L.H / 2}) rotate(${wdir + 90})`);
    vectors();
    if(!asking){readouts(lab);words(lab);}
    frameFn(performance.now(),!running||reduced());
  }
  function placeLegs() { const { bx0, bx1, ry, dy, rx0, rx1 } = L, east = use === "27";
    const bx = east ? bx1 : bx0, ax = east ? rx1 : rx0;
    const along=east?-1:1, travel=south?-1:1;
    const arrow=path("M-11 -10L4 0 -11 10",ACC,6);
    const axSign=east?1:-1;
    const end=L.cx+axSign*(L.R+L.gap+L.lsi);
    // Enlarge the selected L into the actual base and final. Follow the
    // airplane's circular turn, including when either axis is mirrored.
    const baseStart=dy+travel*L.cr,baseEnd=ry-travel*L.cr;
    const arcEnd=bx+along*L.cr,clockwise=turn(use)==="right"?1:0;
    E.trace.innerHTML=
      path(`M${bx} ${baseStart}V${baseEnd}A${L.cr} ${L.cr} 0 0 ${clockwise} ${arcEnd} ${ry}H${ax}`,ACC,6)+
      group(arrow,bx,(dy+ry)/2,travel*90)+
      group(arrow,(bx+ax)/2,ry,along<0?180:0)+
      group(arrow,bx0+(bx1-bx0)*.27,dy,along<0?0:180)+
      group(arrow,end+axSign*19,L.cy-travel*L.tpi*.48,travel*90,.8)+
      group(arrow,end-axSign*L.lsi*.45,L.cy+travel*19,along<0?180:0,.8);
    set(E.legs.downwind,(bx0+bx1)/2,dy+L.leg*(south?2.35:-1.68)); set(E.legs.base, bx + (east ? -1 : 1) * L.leg * 1.0, (dy + ry) / 2); E.legs.base.setAttribute("text-anchor", east ? "end" : "start");
    set(E.legs.final, (bx + ax) / 2 + (east ? 18 : -18), ry + (south?-L.rw/2-L.leg*.56:L.rw/2+L.leg*1.4)); }
  function set(t, x, y) { t.setAttribute("x", x); t.setAttribute("y", y); }
  function vectors(){
    E.windName.style.display=wkt&&!asking&&!showTet?"":"none";
    const [wx,wy]=pt(wdir+180,asking?132:wkt?Math.max(55,wkt*L.vs):0);
    const d=Math.hypot(wx,wy),ox=L.cx+(showTet&&!asking?80:0),oy=asking?L.dy:(L.dy+L.ry)/2;
    const x=ox-wx/2,y=oy-wy/2;
    const guides=Math.min(Math.abs(wx),Math.abs(wy))>9?
      path(`M${x} ${y}h${wx}v${wy}`,"#81a2c1",3):"";
    const tip=asking?25:Math.min(20,d*.4);
    E.wind.innerHTML=wkt?guides+group(
      line(0,0,d-tip*.74,0,INK,asking?7:5)+dot(0,0,asking?7:4,INK)+
      path(`M${d-tip} ${-tip*.58}L${d} 0L${d-tip} ${tip*.58}Z`,INK,1,INK),x,y,wdir+90):"";
  }
  function readouts(lab) {
    RO.rw(use, st.state === "into" ? "runway" : "runway shown");
    RO.hw(Math.abs(st.hd) + " kt", st.hd < 0 ? "tailwind" : "headwind");
    RO.xw(st.xd + " kt", st.xd >= 1 ? `crosswind · ${st.side}` : "crosswind");
    RO.tp(lab === "right" ? "Right" : "Left", "pattern");
  }
  function words(lab) { const dir = String(wdir).padStart(3, "0") + "°", src = `<span class="src">AIM 4-3-4 · AC 90-66C 11.5 · AC 150/5345-27F</span>`;
    const shown = `The diagram shows Runway ${use} with ${lab} traffic.`;
    const light = wkt>0&&wkt<3?" Below 3 kt the windsock may be unreliable.":wkt>=15?" This sock is fully extended. Stronger winds can give the same picture.":"";
    const tet=showTet?" The tetrahedron points in the landing direction. The windsock beside the white arrow shows the wind.":"";
    if(st.state==="calm"){
      F.caption("Wind calm","Calm wind");
      F.explain(`The sock hangs limp. Check for traffic and a designated calm-wind runway. ${shown}${showTet?" The tetrahedron can point away from the designated calm-wind runway.":""} ${src}`);
      return;
    }
    const wind=`Wind ${dir} at ${wkt} kt`;
    if(st.state!=="into"){
      F.caption(wind,st.state==="direct"?"Direct crosswind":"Nearly direct crosswind");
      F.explain(`About ${st.xd} kt across either runway. Check traffic, runway conditions and limits for you and the airplane. Choose another runway or airport if needed. ${shown}${light}${tet} ${src}`);
      return;
    }
    F.caption(wind,`Runway ${use} · ${lab} traffic`);
    F.explain(`For runway ${use}, ${st.hd} kt headwind${st.xd?` and ${st.xd} kt crosswind from the ${st.side}`:""}. Fly the short arm from the ${south?"south":"north"} on base. Turn ${lab} onto final along the long arm. Change fields to see the same wind with the opposite pattern.${light}${tet} <span class="src">AIM 4-3-4 · AC 90-66C 11.5 · AC 150/5345-27F</span>`);
  }
  function drawSock(fl,rotateOnly=false) { const ext = Math.min(1, wkt / 15);
    E.limp.style.display = wkt > 0 ? "none" : ""; E.cone.style.display = wkt > 0 ? "" : "none"; if (!wkt) return;
    E.cone.setAttribute("transform", `rotate(${wdir + 90 + fl})`);
    if(rotateOnly)return;
    const len = 16 + ext * (L.sockL - 16), w0 = 16, w1 = 6 + 4 * (1 - ext);
    E.coneP.setAttribute("d", `M0,${-w0} L${len},${-w1} L${len},${w1} L0,${w0} Z`);
    const edge=i=>w0+(w1-w0)*i/5;
    const band=i=>`M${i*len/5} -${edge(i)}L${(i+1)*len/5} -${edge(i+1)}V${edge(i+1)}L${i*len/5} ${edge(i)}Z`;
    E.stripes.setAttribute("d",band(1)+band(3));
    E.stripes.setAttribute("fill",INK);
  }
  // ---------- animation: airplane + drifting streamlines + sock flutter, capped at 30 fps, paused offscreen (loop) ----------
  let running = false, lastDraw = 0;
  function frameFn(now, still) {
    if (!E.path) return; const lap = 16000, red = reduced();
    const p = at(E.path, red || still ? E.path.seg[0].len + E.path.seg[1].len + E.path.seg[2].len + E.path.seg[3].len + E.path.seg[4].len * 0.5 : (now % lap) / lap * E.path.len);
    E.plane.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.hd.toFixed(1)})`);
    if (p.leg !== E.legNow) { E.legNow = p.leg; for (const [k, t] of Object.entries(E.legs)) { const on = k === p.leg; t.setAttribute("fill", on ? ACC : INK); t.setAttribute("opacity", on ? 1 : 0.84); } }
    if (!red && wkt > 0) { const off = (now * wkt * 0.012) % 220; E.wmov.setAttribute("transform", `translate(${off.toFixed(1)} 0)`); drawSock(Math.sin(now / 170) * (1 + 3 * (1 - Math.min(1, wkt / 15))),true); }
  }
  const run = loop(F, (now) => { if (!reduced()) running = true; if (now - lastDraw < 33) return; lastDraw = now; frameFn(now); }, { ambient: 16000 });
  function fit() {
    const next=F.stage.getBoundingClientRect().width<665;
    if(next===compact)return;
    compact=next;
    build();
    update();
  }
  // Measure after frame() places the controls. Switching layouts changes the
  // stage height, so do that work outside its resize notification.
  queueMicrotask(fit);
  let resizeFrame=0;
  const observer=new ResizeObserver(()=>{
    if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;fit();});
  });
  observer.observe(F.stage);
  F.on(()=>{observer.disconnect();cancelAnimationFrame(resizeFrame);});
  run.start();
  return { destroy: () => F.destroy() };
}
