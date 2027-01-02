// Taxiway and holding position markings (AIM 2-3-4, 2-3-5, 2-3-6; FAA hot spots). Plan view, schematic, not to scale.
// Tap a marking; switch between taxiing out and exiting the runway to see which side of the hold line you are on.
import {frame,chips,row,slider,svg,tween,FAINT,FAINT2,INK} from "./base.js?v=c2f8d58401";
import {s} from "../core/util.js?v=c2f8d58401";
import {T} from "./shapes.js?v=c2f8d58401";
import {zoomer} from "./zoom.js?v=c2f8d58401";
import {alphaSign,taxiTrainer} from "./runway-boundary.js?v=c2f8d58401";
import {steel,edge,shadow} from "./drafting.js?v=c2f8d58401";
import {box,dot,arrow,grid,path,line,group,many,label as tag,green,gold,ink} from "./plot.js?v=c2f8d58401";
const Y = "#f2cf60", TX = 800, TW = 46, RY = 170, RH = 80, HOLD = 330;
const INFO = {
  center: ["Centerline","Allow for your wings","The yellow line guides the nosewheel. Where a parked aircraft extends toward your path, check both wingtips and stop if in doubt."],
  enh: ["Enhanced line","A runway hold is ahead","Dashes flank a solid yellow centerline up to 150 ft before a runway holding position. Locate the actual marking across the taxiway."],
  hold: ["Runway hold","Solid pair facing you","Hold the whole airplane on the solid side unless cleared to enter or cross by the operating tower. Without a tower ensure separation from other aircraft, vehicles and people."],
  ils: ["ILS hold","Protect the signal","Look for paired rungs joining two yellow rails. If told to hold short of the critical area, keep the entire airplane behind this ladder. Wait for clearance."],
  twy: ["Taxiway hold","One dashed line across","Heading right on Bravo, you’ve been told to hold short of Alpha. Stop before the transverse dashes. Keep every part of the airplane clear of the marking."],
  edge: ["Solid edge","Keep off the shoulder","A pair of solid yellow lines along your path separates the taxiway from pavement unsuitable for aircraft."],
  edged: ["Dashed edge","Usable pavement alongside","A double dashed edge opens to the run-up area. The dashes identify usable pavement. Check your taxi instructions before turning."],
  nmb: ["Ramp boundary","Solid on the ramp side","Taxiing left from this ramp, the first line is solid. The dashed line faces the movement area. With the tower operating, contact Ground for authorization before entering."],
  sps: ["Painted signs","Check position and limit","White runway numbers on red to the left supplement the hold sign. The yellow A on black to your right places you on Alpha."],
  road: ["Vehicle road","Look for service vehicles","White edges or a zipper pattern outline vehicle routes across the apron. A dashed white line can separate lanes. Check for vehicles on both sides."],
};
// Zoom boxes [centerX, centerY, width] (16:9): each fills the picture with that marking and its nearby labels.
const BOX = {center:[752,698,540],enh:[TX-30,376,344],hold:[TX-43,318,453],ils:[TX,607,350],twy:[633,700,370],edge:[TX+4,450,388],edged:[TX-58,485,357],nmb:[850,730,414],sps:[TX,399,183],road:[1324,743,480]};
const WALK = [TX,HOLD+11,462];

// The second lane is oncoming. In the vehicle view the white zipper,
// lane divider and amber beacons should all be distinct from taxi paint.
function serviceTruck(x,y,reverse){
  const tire=many(4,j=>box(j%2?-15:10,j<2?-17:10,5,10,shadow,"none",1.5));
  return group(tire+box(-13,-26,26,53,"#47617a",ink,1.7)+
    path("M-10 -20Q0 -24 10 -20L8 -12H-8ZM-11 -15V-5L-9 -12ZM11 -15V-5L9 -12Z",steel,1,shadow)+
    box(-10,0,20,24,"#203348",steel,1)+many(4,j=>line(-7,3+j*5,7,3+j*5,edge,1))+
    line(-11,-24,-4,-24,ink,2.6)+line(4,-24,11,-24,ink,2.6)+
    dot(0,-7,3.1,gold,shadow),x,y,reverse?180:0);
}
export function mount(host,opts={}) {
  const edges=opts.start==="edged";
  const F=frame(host,{heading:true,cls:"capin hm",corners:{tl:"Taxiway markings",tr:"AIM 2-3-4 to 2-3-6"}});
  F.explainEl.setAttribute("aria-live","polite");
  const el = svg(F.stage, "0 0 1600 900"); const g = s("g", {}, el), G = {}, mk = (k) => (G[k] = s("g", { class: "tap", role: "button", tabindex: 0, "aria-label": INFO[k][0] }, g));
  const L = (p, x1, y1, x2, y2, dash, w = 4) => s("line", { x1, y1, x2, y2, stroke: Y, "stroke-width": w, ...(dash ? { "stroke-dasharray": dash } : {}) }, p);
  const hit = (p, x, y, w, h) => s("rect", { x, y, width: w, height: h, fill: "transparent" }, p);
  const key = s("g", { class: "plan-key", "pointer-events": "none" }, g);
  const label = (x, y, text, anchor = "start") => T(key, x, y, text, { size:62, sans: true, op: .95, weight: 500, anchor });
  el.setAttribute("role","group");
  el.setAttribute("aria-label","Taxiway Alpha runs up from the ramp to Runway 9–27. Bravo joins from the left. The buttons below select each pavement marking.");
  const base=s("g",{"pointer-events":"none"},g);
  base.innerHTML=grid(0,0,1600,900,20,12);
  // runway
  s("rect", { x: 20, y: RY - RH, width: 1560, height: RH * 2, fill: "#344459", stroke: FAINT2, "stroke-width": 2 }, g);
  for (let x = 60; x < 1560; x += 110) s("line", { x1: x, y1: RY, x2: x + 60, y2: RY, stroke: "#e2ebf5", "stroke-width": 4 }, g);
  // Keep the overview labels independent of the zoomable markings.
  const pavement = { fill: "#26394c", stroke: FAINT, "stroke-width": 1.5 };
  s("rect", { x: TX - TW, y: RY + RH, width: TW * 2, height: 900 - RY - RH, ...pavement }, g);
  s("rect", { x: 560, y: 440, width: TX - TW - 560, height: 110, ...pavement }, g);
  s("rect", { x: 100, y: 660, width: TX - TW - 100, height: 80, ...pavement }, g);
  s("rect", { x: TX + TW, y: 560, width: 700, height: 340, ...pavement }, g);
  // A paved shoulder on the east side contrasts with the opening on the west.
  const shoulder=s("g",{"pointer-events":"none"},g);
  shoulder.innerHTML=box(846,250,180,310,"#1c2b39",FAINT)+
    many(5,i=>line(847,300+i*57,1026,300+i*57,FAINT,1));
  const details=s("g",{"pointer-events":"none"},g);
  details.innerHTML=path("M688 250Q754 250 754 310V250H688 M910 250Q846 250 846 310V250H910","none",0,pavement.fill)+
    path("M706 660Q754 660 754 617V790Q754 740 706 740H754V660Z","none",0,pavement.fill)+
    path("M20 98H1580M20 242H697M904 242H1580",INK,3)+line(697,242,904,242,INK,3,"18 13")+
    path("M800 268Q800 170 705 170M800 268Q800 170 895 170M630 700H715Q800 700 800 623M715 700Q800 700 800 798",Y,4)+
    line(100,660,581,660,Y,2.6)+line(100,666,581,666,Y,2.6)+
    '<g class="hold-sign"></g>'+
    many(3,i=>group(box(-59,-27,118,54,"#112738",edge,1)+path("M-59 0H59",steel,2),313+i*131,838));
  const sign=details.querySelector('.hold-sign');
  g.append(key);
  label(44, 66, "Runway 9–27");
  label(378, 336, "Hold short", "end");
  label(712, 510, "Run-up", "end");
  label(114, 622, "Taxiway B");
  label(929, 475, "Taxiway A");
  s("line", { x1: 853, x2: 912, y1: 460, y2: 460, stroke: FAINT2, "stroke-width": 3 }, key);
  label(1047,732,"Ramp","middle");
  // markings
  let p = mk("center"); L(p, TX, RY + RH, TX, HOLD - 39); L(p, TX, HOLD + 10, TX, 592); L(p,TX,622,TX,900); L(p, 608,700,100,700); hit(p, TX - 14, HOLD + 110, 28, 520);
  p = mk("enh"); for (const dx of [-12, 12]) L(p, TX + dx, HOLD + 12, TX + dx, HOLD + 110, "14 7", 3); hit(p, TX - 24, HOLD + 10, 48, 100);
  p = mk("hold"); [HOLD - 30, HOLD - 20].forEach((y) => L(p, TX - TW, y, TX + TW, y, "12 8", 4)); [HOLD - 8, HOLD + 2].forEach((y) => L(p, TX - TW, y, TX + TW, y, null, 4)); hit(p, TX - TW, HOLD - 40, TW * 2, 50);
  // The large overview sign is a much easier target than four thin lines.
  const signTarget=hit(p,400,260,347,112);
  p = mk("ils"); [600, 614].forEach((y) => L(p, TX - TW, y, TX + TW, y, null, 3)); for (let x = TX - TW + 8; x < TX + TW; x += 22) { L(p, x, 600, x, 614, null, 3); L(p, x + 5, 600, x + 5, 614, null, 3); } hit(p, TX - TW, 590, TW * 2, 34);
  p = mk("twy"); L(p, 620, 660, 620, 740, "10 8", 4); hit(p, 604, 660, 32, 80);
  p = mk("edge"); for (const dx of [0, 7]) { L(p, TX + TW - dx, RY + RH, TX + TW - dx, 560, null, 2.5); L(p, TX - TW + dx, RY + RH, TX - TW + dx, 440, null, 2.5); L(p, TX - TW + dx, 550, TX - TW + dx, 660, null, 2.5); } hit(p, TX + TW - 16, 300, 26, 250);
  p = mk("edged"); for (const dx of [0, 7]) L(p, TX - TW + dx, 440, TX - TW + dx, 550, "10 8", 2.5); hit(p, TX - TW - 12, 440, 26, 110);
  p = mk("nmb"); L(p, TX + TW + 12, 560, TX + TW + 12, 900, null, 3); L(p, TX + TW + 4, 560, TX + TW + 4, 900, "10 8", 3); hit(p, TX + TW - 4, 600, 30, 300);
  p = mk("sps"); s("rect", { x: TX - 37, y: HOLD + 64, width: 22, height: 40, fill: "#b53435", stroke: "none" }, p); s("rect", { x: TX + 15, y: HOLD + 64, width: 22, height: 40, fill: "rgba(20,20,20,1)", stroke: Y, "stroke-width": 2 }, p);
  const surface=T(p, TX - 26, HOLD + 84, "9-27", { anchor: "middle", size: 8.5, op: 1, sans: true, weight: 700 });
  surface.setAttribute("transform",`translate(0 ${HOLD+84}) scale(1 2) translate(0 ${-HOLD-81})`);
  T(p, TX + 26, HOLD + 91, "A", { anchor: "middle", size: 20, op: 0.9, fill: "#e8c547", sans: true, weight: 700 });
  p=mk("road");
  p.innerHTML=many(2,i=>line(1233+i*9,560+18*i,1233+i*9,900,INK,6,"18 18"))+line(1291,560,1291,900,INK,4,"18 12")+
    many(2,i=>line(1340+i*9,560+18*i,1340+i*9,900,INK,6,"18 18"))+
    serviceTruck(1266,710,true)+serviceTruck(1316,794,false);
  hit(p,1212,560,156,340);
  const plane=s("g",{class:"taxi-plane","pointer-events":"none"},g);
  plane.innerHTML=taxiTrainer(0,0,100);
  const extremity=s("circle",{r:10,fill:"none","stroke-width":2.8,class:"taxi-tip",visibility:"hidden"},plane);
  const cue=s("g",{class:"taxi-cue","pointer-events":"none"},g);
  const pointer=s("g",{"pointer-events":"none"},g);
  let focus=null,stopPlane=null;
  const Z=zoomer(el,"0 0 1600 900",{onchange:z=>{
    el.classList.toggle("mark-zoom",z);
    back.classList.toggle("show",z);
    back.hidden=!z;
    // Offscreen markings must not intercept keyboard focus during a close-up.
    for(const [k,gg] of Object.entries(G))gg.setAttribute("tabindex",!z||k===focus?"0":"-1");
  }});
  for(const [k,gg] of Object.entries(G)){
    gg.addEventListener("click",()=>pick(k));
    gg.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(k);}});
  }
  // controls: markings (tap to zoom), then a separate "walk through it" pair. One focus at a time.
  const keys=edges?["edge","edged","center","enh","sps","twy"]:["hold","ils","twy","sps","nmb","road"];
  const C=chips(row(F.ctrl),keys.map(k=>[k,INFO[k][0]]),null,pick,{toggle:true,label:"Markings"});
  const wr = row(F.ctrl); const wrap = document.createElement("div"); wrap.className = "walk-row"; wrap.setAttribute("role", "group"); wrap.setAttribute("aria-label", "Walk through it"); wr.append(wrap);
  const W = {}; for (const [v, t] of [["out", "Taxi to the runway"], ["exit", "Exit the runway"]]) { const b = document.createElement("button"); b.type = "button"; b.className = "walk"; b.setAttribute("aria-pressed", "false"); b.dataset.v = v;
    b.innerHTML = `<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 1 L11 6 L2 11 Z" fill="currentColor"/></svg><span>${t}</span>`; b.addEventListener("click", () => walk(v)); wrap.append(b); W[v] = b; }
  const back = document.createElement("button"); back.type = "button"; back.className = "zoom-back plan-reset"; back.textContent = "Full view"; back.setAttribute("aria-label", "Zoom out to the full view"); back.addEventListener("click", () => {
    const was=F.root.querySelector('.ctrl [aria-pressed="true"]');
    full();
    was?.focus({preventScroll:true});
  });
  F.root.querySelector(".viz-heading").append(back);
  function mark(k) { focus = k; C.set(INFO[k] ? k : null); for (const [v, b] of Object.entries(W)) { const on = v === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); } }
  back.hidden=true;
  if(edges)wr.remove();
  else F.ctrl.prepend(wr);
  // Let the student inspect the instant the cabin has crossed but
  // the tail is still over the marking, even with reduced motion.
  const exitStart=273,exitEnd=392;
  const tailClear=y=>y-31>HOLD+4;
  const progress=y=>tailClear(y)?"Tail clear":y>HOLD+11?"Mains past":y>HOLD-24?"Nose past":"Exiting";
  let replayPose;
  const replay=edges?null:slider(F.ctrl,{label:"Exit replay",min:exitStart,max:exitEnd,value:exitStart,fmt:progress,
    oninput:y=>{stopPlane?.();replayPose?.(y);}});
  if(replay){
    replay.el.classList.add("exit-replay");
    wr.after(replay.el);
  }
  function clear(){
    stopPlane?.();
    if(replay)replay.el.style.display="none";
    replayPose=null;
    extremity.setAttribute("visibility","hidden");
    cue.replaceChildren();
    pointer.replaceChildren();
    for(const [k,gg] of Object.entries(G)){
      gg.style.opacity=focus&&k!==focus&&!(W[focus]&&k==="hold") ? .54 : 1;
      gg.classList.toggle("hl",k===(W[focus]?"hold":focus));
    }
    plane.style.display=focus&&!W[focus]?"none":"";
    // Crop on whole signs. An orphaned runway number beside a detail
    // of a different marking is easy to mistake for its label.
    sign.style.display=!focus||W[focus]||focus==="hold"?"":"none";
    // The pilot sees the other face on the way out (AIM 2-3-9).
    sign.innerHTML=focus?alphaSign(665,315,focus==="exit",1.94):alphaSign(568,315,false,4.45);
    signTarget.style.display=focus?"none":"";
    G.sps.style.display=!focus||focus==="sps"?"":"none";
  }
  function full(){
    mark(null);
    clear();
    Z.reset();
    plane.setAttribute("transform","translate(800 391) scale(1.35)");
    F.caption("Overview",edges?"Where does the edge change?":"Where would you stop?");
    F.explain(edges?"Follow Alpha past the run-up area. Select a marking to inspect it.":"Compare taxiing out with exiting. Watch the nose first and the tail last. Choose a marking for a close look.");
  }
  function pick(k){
    if(!k||k===focus)return full();
    mark(k);
    clear();
    Z.to(BOX[k]);
    const [name,headline,why]=INFO[k];
    const [x,y,w]=BOX[k],z=w/360;
    const badge=(a,b,text,c=gold)=>{
      const half=Math.max(46,Math.min(68,10+text.length*4.45));
      return group(box(-half,-12,2*half,24,shadow,c,3)+tag(0,5,text,c,"middle",14),a,b,0,z);
    };
    cue.innerHTML=badge(x-w*.284,y-w*.222,name);
    if(k==="hold"){
      for(const [dy,word] of [[-26,"Dashed"],[26,"Solid"]]){
        const cy=316+dy;
        cue.innerHTML+=line(848,316+dy*.43,887,cy,ink,1.7)+
          box(887,cy-15,85,30,shadow,ink,4)+tag(929,cy+6,word,ink,"middle",18);
      }
    }
    // Close-ups include the object the student must clear. Keep the
    // aircraft out of the markings being compared.
    if(k==="edged")cue.innerHTML+=badge(656,461,"Run-up area",ink)+
      taxiTrainer(607,514,77,45)+taxiTrainer(692,514,77,45);
    if(k==="edge")cue.innerHTML+=badge(924,442,"Shoulder",ink);
    if(k==="center")cue.innerHTML+=taxiTrainer(TX,724,122)+taxiTrainer(912,724,119,0)+
      dot(856,714,19,"none",gold,2.6)+line(870,728,890,761,gold,2.4)+badge(909,783,"Wingtip gap",ink);
    if(k==="nmb")cue.innerHTML+=taxiTrainer(963,727,105,-90)+
      arrow(924,727,873,727,gold,2.3,10)+badge(952,816,"Ramp",ink);
    if(k==="twy")cue.innerHTML+=taxiTrainer(545,700,76,90)+badge(545,767,"Bravo",ink);
    if(k==="enh")cue.innerHTML+=arrow(738,401,776,401,gold,1.8,7)+arrow(862,401,824,401,gold,1.8,7);
    F.caption(name,headline);
    F.explain(why);
  }
  function walk(v,still=false){
    if(v===focus)return full();
    mark(v);
    clear();
    const exit=v==="exit";
    // Keep the sign, nose and tail visible at both ends of the scrub.
    Z.to(exit?[743,HOLD,360]:WALK);
    // Overhead artwork is 100 units wide. Extreme nose/tail stations are
    // within 31 of its centre. The last stripe ends at HOLD + 4.
    const end=exit?exitEnd:388;
    let state="";
    const pose=y=>{
      const clear=exit&&tailClear(Math.round(y));
      if(exit){
        const where=Math.round(y);
        replay.set(where,false);
        replay.input.setAttribute("aria-valuetext",progress(where));
      }
      plane.setAttribute("transform",`translate(${TX} ${y}) rotate(${exit?180:0})`);
      // In this north-up view the nose on the way in and the tail on
      // the way out both sit above the middle of the airplane.
      pointer.setAttribute("transform",`translate(${TX} ${y-29})`);
      const next=exit?(clear?"Tail clear":"Keep moving"):"Hold short";
      if(next===state)return;
      state=next;
      const c=clear?green:gold;
      extremity.setAttribute("visibility","visible");
      extremity.setAttribute("cy",exit?29:-29);
      extremity.setAttribute("stroke",c);
      pointer.innerHTML=line(11,0,59,0,shadow,5)+line(11,0,59,0,c,2)+
        box(59,-12,56,24,shadow,c,4)+tag(87,6,exit?"Tail":"Nose",c,"middle",exit?16:19);
      cue.innerHTML=group(box(-78,-19,156,38,shadow,c,5)+tag(0,6,state,c,"middle",20),664,409)+
        line(740,HOLD+4,750,HOLD+4,c,2)+line(850,HOLD+4,860,HOLD+4,c,2);
      F.caption(exit?"Exiting the runway":"Taxiing out",state);
    };
    const start=exit?exitStart:448;
    if(exit){
      replayPose=pose;
      replay.el.style.display="";
    }
    if(still)pose(HOLD+31);
    else{
      pose(start);
      stopPlane=tween({y:start},{y:end},exit?2200:1450,o=>pose(o.y));
    }
    F.explain(exit?"You see the yellow boundary sign and cross the dashed lines first. On a normal exit, taxi <b>every part</b> past the marking. With the tower operating, hold there unless ATC has given you further instructions.":"Solid lines first. Stop with room for the nose, even though your seat is farther back. At an operating tower, wait for explicit clearance.");
  }
  const start=opts.initial?.marking??opts.start;
  if(!edges&&opts.initial?.exit==="mains")walk("exit",true);
  else if(start&&INFO[start])pick(start);
  else full();
  return { destroy: () => { stopPlane && stopPlane(); F.destroy(); } };
}
