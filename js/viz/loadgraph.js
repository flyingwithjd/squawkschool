// Transfer one station across a loading graph and into a moment envelope.
// These are loads at the instant of weighing, with no implicit taxi or trip.
import { slider, chips } from "./base.js?v=0307e35d86";
import { pxScene, T, L, C, P, ACC, INK, GRAY } from "./kit.js?v=0307e35d86";
import { h } from "../core/util.js?v=0307e35d86";
import { ARM, LB_PER_GAL, loads, limits, fwd, digits, outside } from "./weight.js?v=0307e35d86";

const initial={front:340,rear:170,fuel:40,bagA:60};
const fullFuel=53;
const stations=[
  ["front","Front",100,400], ["rear","Rear",0,400], ["fuel","Fuel",0,fullFuel], ["bagA","Bag",0,120]
];
const rule=limits.normal;
const number=v=>Number(v.toFixed(3)).toString();
export function totals(v) {
  const {empty,index}=loads.sample;
  let w=empty, m=index*1000;
  const rows={};
  for(const [key] of stations){
    const weight=key==="fuel"?v[key]*LB_PER_GAL:v[key];
    const moment=weight*ARM[key];
    rows[key]={w:weight,index:moment/1000};
    w+=weight;m+=moment;
  }
  const cg=m/w;
  return {rows,w,index:m/1000,cg,warning:outside({cg,w},rule)};
}

// The forward edge is a straight line in CG space but a quadratic in
// moment index. Sample it instead of connecting only the two endpoints.
export const forwardEdge=Array.from({length:25},(_,n)=>{
  const w=1950+n*25;
  return [w*fwd(w)/1000,w];
});

export function mount(host) {
  const load={...initial}, ranges={}, values={};
  const S=pxScene(host,{cls:"wbg"},draw), {F}=S;
  const graph=chips(F.root,[["load","1 · Station"],["env","2 · Total"]],"load",()=>S.redraw(),{label:"Choose graph"});
  graph.el.classList.add("wb-steps");
  F.stage.before(graph.el);
  const tabs=chips(F.ctrl,stations.map(([k,name])=>[k,name]),"fuel",()=>S.redraw(),{label:"Load to trace"});
  for(const [k,name,min,max] of stations){
    const btn=tabs.el.querySelector(`[data-v="${k}"]`);
    values[k]=h("b");btn.append(values[k]);
    ranges[k]=slider(F.ctrl,{label:k==="bagA"?"Baggage A":k==="fuel"?name:name+" seats",
      min,max,step:k==="fuel"?1:5,value:load[k],fmt:v=>v+(k==="fuel"?" gal":" lb"),
      oninput:v=>{load[k]=v;S.redraw()}});
  }
  const reset=h("button",{type:"button",class:"chip",onclick:()=>{
    for(const [k] of stations)ranges[k].set(load[k]=initial[k],false);
    tabs.set("fuel");graph.set("load");S.redraw();
  }},"Reset");
  F.ctrl.append(reset);
  const read=h("div",{class:"wb-trace","aria-live":"polite","aria-atomic":"true"});
  const subtotal=h("p"), sum=h("p"),decision=h("p");
  read.append(subtotal,sum,decision);
  F.ctrl.after(read);
  F.explain('Practice snapshot. Each line ends at the largest load in this exercise. Fuel is the amount on board at the instant plotted. For flight, use the airplane’s actual records and check every phase and limit. <span class="src">PHAK 10 · C172S POH 2, 6</span>');
  function draw(g,W,H){
    const active=tabs.value, single=W<674, d=totals(load), row=d.rows[active];
    const width=single?W:W/2;
    graph.el.style.display=single?"grid":"none";
    for(const [k] of stations){
      values[k].textContent=load[k]+(k==="fuel"?" gal":" lb");
      ranges[k].el.hidden=k!==active;
    }
    const fs=width<335?12:13;
    const label=(x,y,v,anchor="middle",fill=GRAY)=>T(g,x,y,v,{size:fs,anchor,fill,ls:.2});
    const grid={stroke:"#324253",w:.85};
    function axis(x0,x1,y0,y1,X,Y,xTicks,yTicks,tag){
      for(const tick of xTicks){
        L(g,X(tick),y0,X(tick),y1,grid);
        label(X(tick),y0+17,tick);
      }
      for(const tick of yTicks){
        L(g,x0,Y(tick),x1,Y(tick),grid);
        label(x0-7,Y(tick)+4,digits(tick),"end");
      }
      L(g,x0,y1,x0,y0,{stroke:GRAY,w:1});
      L(g,x0,y0,x1,y0,{stroke:GRAY,w:1});
      label(x0,21,tag,"start",INK);
      label(x1,H-9,"MOMENT ÷ 1,000","end");
    }
    function mark(x0,y0,x,y,color){
      P(g,`M${x0} ${y} H${x} V${y0}`,{stroke:color,dash:"4 3",w:1.6});
      C(g,x,y,11,{fill:color,op:.14});
      C(g,x,y,5,{fill:color,stroke:"#0b1726",sw:1.4});
    }
    const y0=H-49,y1=50;
    if(!single||graph.value==="load"){
      const x0=42,x1=width-23,X=m=>x0+m/30*(x1-x0),Y=w=>y0-w/400*(y0-y1);
      axis(x0,x1,y0,y1,X,Y,[0,5,10,15,20,25,30],[0,100,200,300,400],"1 · LOAD (LB)");
      // End each line at the largest load available for this station.
      // A continues to 120 lb and tanks hold 318 lb of usable fuel.
      const keys=[];
      for(const [k,name,,max] of stations){
        const weight=k==="fuel"?max*LB_PER_GAL:max;
        const x=X(weight*ARM[k]/1000),y=Y(weight);
        const color=k===active?ACC:GRAY;
        L(g,x0,y0,x,y,{stroke:k===active?ACC:"#8199b1",w:k===active?2.3:1.3});
        if(k==="bagA"||k==="fuel"){
          // Both labels sit past the full-fuel and front-seat traces.
          // Lift FUEL away from the 73-inch rear-seat line on small screens.
          const left=X(fullFuel*LB_PER_GAL*ARM.fuel/1000)+10, center=k==="fuel"?y-9:y;
          L(g,x+4,y,left-3,center,{stroke:color,w:.85});
          keys.push([left,center+4,name.toUpperCase(),"start",color]);
        } else keys.push([x,y-11,name.toUpperCase(),k==="front"?"middle":"end",color]);
      }
      mark(x0,y0,X(row.index),Y(row.w),ACC);
      // A rear-seat reading can traverse either annotation. Knock out
      // only the background behind each glyph, keeping both axes readable.
      for(const key of keys)label(...key).setAttribute("style","paint-order:stroke;stroke:#101b28;stroke-width:3;stroke-linejoin:round");
    }
    if(!single)L(g,width,10,width,H-10,grid);
    if(!single||graph.value==="env"){
      const x0=W-width+54,x1=W-23,X=m=>x0+(m-50)/90*(x1-x0),Y=w=>y0-(w-1500)/1500*(y0-y1);
      axis(x0,x1,y0,y1,X,Y,[50,65,80,95,110,125,140],[1600,1800,2000,2200,2400,2600,2800,3000],"2 · TOTAL WEIGHT (LB)");
      const envelope=[[1500*fwd(1500)/1000,1500],...forwardEdge,[rule.aft*rule.weight/1000,rule.weight],[rule.aft*1500/1000,1500]];
      P(g,"M"+envelope.map(([m,w])=>`${X(m)},${Y(w)}`).join("L")+"Z",
        {stroke:"#a3d7ff",w:1.8,fill:"rgba(134,193,255,.09)"});
      mark(x0,y0,X(d.index),Y(d.w),d.warning?"#ff9982":ACC);
    }
    const component=active==="fuel"?`${load.fuel} gal × ${LB_PER_GAL} = ${row.w} lb. `:"";
    subtotal.textContent=`${component}${row.w} lb × ${ARM[active]} in ÷ 1,000 = ${number(row.index)}`;
    sum.replaceChildren("Index total ",number(loads.sample.index));
    for(const [k] of stations)sum.append(" + ",h(k===active?"b":"span",{},number(d.rows[k].index)));
    sum.append(" = ",h("strong",{},number(d.index)));
    const state=d.warning==="heavy"?`${digits(d.w-rule.weight)} lb over the weight limit`:
      d.warning?`CG too far ${d.warning}`:"Inside the envelope";
    decision.textContent=`${state} · ${digits(d.w)} lb · CG ${d.cg.toFixed(2)} in`;
    decision.dataset.warn=String(!!d.warning);
    S.el.setAttribute("aria-label",[subtotal,sum,decision].map(p=>p.textContent).join(". "));
  }
  return F;
}
