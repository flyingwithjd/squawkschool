// Seven illustrative traces share the same instruments, scales and
// accelerated timeline. Use the panel switch to compare the same moment.
import {chips} from "./base.js?v=f818a7bc6f";
import {h,s,reduced} from "../core/util.js?v=f818a7bc6f";
import {pxScene,T,R,C,hit,GRAY,DIM} from "./kit.js?v=f818a7bc6f";
import {dial,eisCell,anim,COL} from "./dial.js?v=f818a7bc6f";
import {scenes,sample} from "./oil-trend.js?v=f818a7bc6f";

const ARC={sl:2500,"5k":2600,"10k":2700};
const INFO={
  rpm:"The tachometer’s green arc changes with altitude. Its red line stays at 2,700 RPM.",
  ot:"Normal oil temperature is 100–245 °F. Oil warms and cools more slowly than the cylinders.",
  op:"Oil pressure normally reads 50–90 PSI. The operating limits are 20 and 115 PSI. A reading below the green band in climb or cruise is abnormal.",
  ff:"The fuel flow gauge is marked green from 0 to 12 gallons per hour.",
  egt:"Exhaust gas temperature helps you lean the mixture. This relative scale shows a change, without a fixed temperature target.",
  vac:"The suction gauge shows vacuum for the gyros. On this installation the green range is 4.5–5.5 in. Hg.",
  cht:"Watch one cylinder here. Its head heats up faster than the oil. The 172S Nav III LEAN page shows all four cylinders, with a red line at 500 °F."
};

function trend(parent,key,label,unit,min,max,limit){
  const value=h("span",{class:"oil-value"}),delta=h("span",{class:"oil-change"});
  const svg=s("svg",{viewBox:"0 0 166 52",preserveAspectRatio:"none","aria-hidden":"true"});
  const box=h("div",{class:"oil-history"},
    h("span",{class:"label"},label),h("div",{class:"oil-stat"},value,delta),svg);
  parent.append(box);
  const y=v=>46-40*(v-min)/(max-min);
  for(let x=3;x<166;x+=40)s("line",{x1:x,x2:x,y1:3,y2:48,class:"oil-grid"},svg);
  s("line",{x1:3,x2:163,y1:y(limit),y2:y(limit),class:"oil-limit"},svg);
  const path=s("path",{class:"oil-path",fill:"none"},svg);
  const head=s("circle",{r:2.8,class:"oil-point"},svg);
  let data;
  function reset(scene,after){
    data=Array.from({length:61},(_,i)=>sample(scene,after,i/60)[key]);
  }
  function set(t,n){
    const m=Math.round(n),d=m-data[0],x=3+t*160;
    const alarm=key==="op"?n<20||n>115:n>245;
    box.classList.toggle("fault",alarm);
    value.textContent=m+" "+unit;
    delta.textContent=d?(d>0?"+":"−")+Math.abs(d):"steady";
    path.setAttribute("d","M"+data.slice(0,1+Math.floor(t*60)).map((v,i)=>(3+i*160/60)+","+y(v)).join(" L")+" L"+x+","+y(n));
    head.setAttribute("cx",x);
    head.setAttribute("cy",y(n));
  }
  return {reset,set};
}

export function mount(host,{initial}={}){
  let key=Object.hasOwn(scenes,initial?.situation)?initial.situation:"cruise";
  let panel=initial?.panel==="g1000"?"g1000":"round",alt="sl",after=false,focus=null,t=1;
  let val=scenes[key].end,G={};
  const S=pxScene(host,{cls:"enggauges",heading:true,corners:{tl:"Engine scan · 172S",tr:"POH 2, 3, 7"}},draw);
  const {root,ctrl,stage}=S.F;
  S.el.setAttribute("role","group");
  S.el.setAttribute("aria-label","Select an instrument to read its markings");
  const tools=ctrl;
  tools.classList.add("oil-tools");
  const selector=h("select",{"aria-label":"Engine situation"},
    Object.entries(scenes).map(([v,sc])=>h("option",{value:v},sc.name)));
  selector.value=key;
  const replay=h("button",{class:"chip",type:"button"});
  const situation=h("div",{class:"oil-situation"},selector,replay);
  tools.append(situation);
  const setup=h("div",{class:"oil-setup"});
  tools.append(setup);
  chips(setup,[["round","Round"],["g1000","G1000"]],panel,v=>{
    panel=v;
    if(panel==="round"&&focus==="cht")focus=null;
    refresh();
  },{label:"Panel"});
  const graph=h("div",{class:"oil-trends"});
  const pressure=trend(graph,"op","Oil pressure","PSI",0,95,20);
  const temperature=trend(graph,"ot","Oil temp","°F",145,250,245);
  const scan=h("div",{class:"oil-scan"});
  stage.before(scan);
  scan.append(tools,stage,graph);
  const status=h("div",{class:"oil-status",role:"status"});
  const marking=h("div",{class:"oil-marking","aria-live":"polite"});
  const action=h("button",{class:"chip oil-action",type:"button"});
  root.querySelector(".caption").replaceWith(status);
  status.before(marking);
  const altitude=h("select",{"aria-label":"Altitude for tachometer markings",title:"Altitude for tachometer markings"},
    [["sl","Sea level"],["5k","5,000 ft"],["10k","10,000 ft"]].map(([v,name])=>h("option",{value:v},name)));
  setup.append(altitude);
  altitude.addEventListener("change",()=>{alt=altitude.value;S.redraw();});
  status.after(action);
  S.F.explain("<p>Tap a gauge for its markings. Dashed lines show oil limits. These examples compress time. Altitude changes only the tachometer arc.</p>");
  function update(t){
    val=sample(scenes[key],after,t);
    for(const k in val)G[k]?.set(val[k]);
    if(G.press)G.press.setAttribute("fill",val.op<20?COL.red:"#101925");
    if(G.pressT)G.pressT.setAttribute("fill",val.op<20?"#fff":DIM);
    pressure.set(t,val.op);
    temperature.set(t,val.ot);
  }
  const clock=anim(S.F,dt=>{
    t=Math.min(1,t+dt/2.35);
    update(t);
    return t<1;
  });
  function refresh(){
    const scene=scenes[key];
    status.replaceChildren(h("strong",{},after?scene.result:scene.title),h("span",{},after?scene.follow:scene.note));
    status.classList.toggle("fault",scene.end.op<20||scene.end.ot>245);
    marking.hidden=!focus;
    marking.textContent=focus?INFO[focus]:"";
    action.hidden=!scene.after;
    if(scene.after)action.textContent=after?"Replay climb":scene.action;
    S.redraw();
  }
  function run(instrument){
    const scene=scenes[key];
    root.dataset.reading=key;
    t=key==="cruise"?1:0;
    focus=Object.hasOwn(INFO,instrument)&&(instrument!=="cht"||panel==="g1000")?instrument:null;
    pressure.reset(scene,after);
    temperature.reset(scene,after);
    val=sample(scene,after,t);
    refresh();
    if(!t)clock.kick();
    replay.textContent=key==="cruise"||reduced()?"Next case":"↻ Replay";
  }
  selector.addEventListener("change",()=>{key=selector.value;after=false;run();});
  replay.addEventListener("click",()=>{
    if(key==="cruise"||reduced()){
      selector.selectedIndex=(selector.selectedIndex+1)%selector.options.length;
      key=selector.value;
      after=false;
    }
    run();
  });
  action.addEventListener("click",()=>{after=!after;run();});
  function gauge(g,k,target){
    // Rebuild on selection, retaining keyboard focus on the same gauge.
    hit(g,target,INFO[k],()=>{
      const retain=document.activeElement===target;
      focus=focus===k?null:k;
      refresh();
      if(focus&&marking.getBoundingClientRect().bottom>window.innerHeight)marking.scrollIntoView({block:"nearest"});
      if(retain)S.el.querySelector('[data-instrument="'+k+'"]')?.focus({preventScroll:true});
    });
    target.dataset.instrument=k;
    target.setAttribute("aria-pressed",String(focus===k));
  }
  function draw(g,W,H,top){
    const ph=S.phone;
    G={};
    const top2=top;
    if(panel==="round"){
      const cols=ph?2:3,rows=Math.ceil(6/cols),cw=W/cols,rh=(H-top2-50)/rows;
      const r=Math.min(cw*.434,rh*.448,90);
      const defs = [["rpm", { min: 0, max: 3500, arcs: [[2100, ARC[alt], "green"]], reds: [2700], ticks: [0, 500, 1000, 1500, 2000, 2500, 3000, 3500], nums: [[1000, "10"], [2000, "20"], [3000, "30"]], title: "RPM ×100", fmt: (v) => String(Math.round(v / 10) * 10) }],
        ["ot", { min: 75, max: 250, arcs: [[100, 245, "green"]], reds: [245], ticks: [100, 150, 200, 250], nums: [[100, "100"], [200, "200"]], title: "OIL °F" }],
        ["op", { min: 0, max: 120, arcs: [[50, 90, "green"]], reds: [20, 115], ticks: [0, 20, 40, 60, 80, 100, 120], nums: [[20, "20"], [60, "60"], [100, "100"]], title: "OIL PSI" }],
        ["egt", { min: 0, max: 1, ticks: [0.25, 0.5, 0.75], title: "EGT" }],
        ["ff", { min: 0, max: 19, arcs: [[0, 12, "green"]], ticks: [0, 4, 8, 12, 16], nums: [[4, "4"], [12, "12"]], title: "FUEL GPH" }],
        ["vac", { min: 3, max: 7, arcs: [[4.5, 5.5, "green"]], ticks: [3, 4, 5, 6, 7], nums: [[4, "4"], [6, "6"]], title: "SUCTION" }]];
      defs.forEach(([k,o],i)=>{
        const cx=cw*(i%cols)+cw/2,cy=top2+rh*Math.floor(i/cols)+rh/2;
        G[k]=dial(g,cx,cy,r,{...o,focus:focus===k,value:val[k]});
        gauge(g,k,C(g,cx,cy,r,{fill:"transparent"}));
      });
      const ax=W/2-60,ay=H-41;
      G.press=R(g,ax,ay,120,28,{rx:4,stroke:GRAY,sw:1});
      G.pressT=T(g,ax+60,ay+19,"OIL PRESS",{size:12,anchor:"middle",weight:700});
    }else{
      const w=Math.min(W-44,470),x=(W-w)/2,dy=Math.min(62,(H-top2-9)/7);
      const cells = [["rpm", { label: "RPM", min: 0, max: 3000, bands: [[2100, ARC[alt], "green"], [2700, 3000, "red"]], fmt: (v) => String(Math.round(v / 10) * 10) }],
        ["ff", { label: "FFLOW GPH", min: 0, max: 20, bands: [[0, 12, "green"]], fmt: (v) => v.toFixed(1) }],
        ["op", { label: "OIL PRES", min: 0, max: 120, bands: [[0, 20, "red"], [50, 90, "green"], [115, 120, "red"]] }],
        ["ot", { label: "OIL TEMP °F", min: 75, max: 250, bands: [[100, 245, "green"], [245, 250, "red"]] }],
        ["cht", { label: "CHT °F", min: 100, max: 500, bands: [[200, 500, "green"]], reds: [500] }],
        ["egt", { label: "EGT", min: 0, max: 1, fmt: () => "" }],
        ["vac", { label: "VAC", min: 3, max: 7, bands: [[4.5, 5.5, "green"]], fmt: (v) => v.toFixed(1) }]];
      cells.forEach(([k,o],i)=>{
        const y=top2+(i+.5)*dy-6;
        G[k]=eisCell(g,x,y,w,{...o,focus:focus===k,value:val[k]});
        gauge(g,k,R(g,x-6,y+6-dy/2,w+12,dy-1,{fill:"transparent"}));
      });
    }
    update(t);
  }
  run(initial?.instrument);
  return {destroy:()=>{clock.stop();S.F.destroy();}};
}
