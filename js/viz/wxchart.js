// A simplified surface analysis and a 12-hour WPC-style surface forecast.
// Time changes the meteorology, never the route or the chart projection.
import {chips, row} from "./base.js?v=c2f8d58401";
import {pxScene, T, L, C, P, INK, GRAY} from "./kit.js?v=c2f8d58401";
import {inputField} from "./input-state.js?v=c2f8d58401";
import {h, s} from "../core/util.js?v=c2f8d58401";

const blue="#66b0ff", red="#ff7975", violet="#d39aff", gold="#ffda70";
const keys = {
  route:["Route A to B", "12Z · Day 1", "The cold front is west of A. The triangles point toward your route. Where will it be on the return leg? Compare the 12-hour forecast."],
  cold:["Cold front", "Blue triangles", "The triangles point into the air the cold air is replacing. Lifting near this line can produce a band of showers or storms. Check for a wind shift and gusts on both sides."],
  warm:["Warm front", "Red semicircles", "Warmer air rises over a cooler wedge. Low clouds, fog and steady rain can reach an airport well before the red line does. The semicircles point the way the front is moving."],
  occl:["Occluded front", "Both shapes on one side", "Faster cold air has caught up to the warm front. The warm air has lifted off the surface. Check for widespread cloud and mixed weather near the low."],
  stat:["Stationary front", "Shapes on opposite sides", "Compare the two charts. Air can move along this boundary while the front itself hardly moves. Low ceilings and rain can linger here."],
  hi:["High pressure", "H · 1028 mb", "Surface air spirals outward and clockwise here in the Northern Hemisphere. Sinking air often suppresses clouds. Trapped haze can still spoil the view."],
  lo:["Low pressure", "L · 1000 mb", "Surface air spirals inward and counterclockwise here in the Northern Hemisphere. Where that air rises and cools, expect clouds if enough moisture is present."],
  iso:["Isobars", "4 mb per contour", "Each curve joins equal sea-level pressures. The same pressure change over a shorter distance gives a stronger pressure gradient. Look for stronger winds where the curves bunch up."],
  trof:["Trough", "Dashed brown line", "A trough is a stretch of relatively low pressure. Check for shifting winds, convergence and showers even if you see no front."],
  chance:["Chance of rain", "Light green · 25 to under 55%", "The lighter green shows the probability of measurable rain. Even a brief shower can lower visibility. Use reports and radar trends to check what’s happening."],
  likely:["Rain likely", "Dark green · 55% or more", "The darker green means a higher chance of measurable rain. A prolonged light rain can qualify. Check intensity, visibility and ceilings separately."]
};
const forecastRoute = ["Route A to B", "00Z · Day 2", "The front now cuts the route between A and B. Rain is likely near the crossing. Compare reports with the forecast before committing to a return. Check alternates on your side of the front."];
const rain=k=>k==="chance" || k==="likely";

// Place alternating shapes by arc length so corners don't restart the sequence.
// The semicircle and triangle root follow the tangent of the actual curve.
function front(g, curve, kind, selected) {
  const color = {cold:blue, warm:red, occl:violet, stat:blue}[kind];
  const w = selected ? 3.9 : 2.5;
  if (selected) P(g,curve,{stroke:color,w:11,op:0.16});
  const line=P(g,curve,{stroke:color,w});
  const len=line.getTotalLength();
  const both=kind==="stat" || kind==="occl";
  const count=Math.max(both?2:1,Math.round(len/(kind==="occl"?15:23)));
  const step=len/count, radius=Math.min(step*.34, selected?6.9:5.7);
  if(kind==="stat") P(g,curve,{stroke:red,dash:`${step} ${step}`,w});
  for(let i=0;i<count;i++){
    const d=(i+.5)*step;
    const {x,y}=line.getPointAtLength(d), a=line.getPointAtLength(d-1), b=line.getPointAtLength(d+1);
    const dot=kind==="warm" || (both && i%2===0);
    const r=radius, u=s("g",{transform:`translate(${x} ${y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`},g);
    const sign=kind==="stat" && !dot?1:-1;
    const path = dot? `M -${r} 0 A ${r} ${r} 0 0 1 ${r} 0 Z` : `M -${r} 0 L 0 ${sign*r*1.57} L ${r} 0 Z`;
    const fill=kind==="stat" && dot ? red : color;
    P(u,path,{fill,stroke:fill,w:1});
  }
}

export function mount(host,{initial}={}){
  let selected=Object.hasOwn(keys,initial?.feature)?initial.feature:"route";
  let mode=initial?.mode==="prog"||rain(selected)?"prog":"sfc";
  const validTime=()=>mode==="sfc"?"Day 1 · 12Z":"Day 2 · 00Z";
  const scene=pxScene(host,{cls:"wxc", heading:true,corners:{tl:"Training chart", tr:validTime()}},draw);
  const {F,el}=scene;
  const selector=h("select",{"aria-label":"Inspect a chart feature",class:"viz-input"},
    ...Object.entries(keys).map(([key,[label]])=>h("option",{value:key},label)));
  selector.value=selected;
  const choose=k=>{
    selected=rain(k) && mode==="sfc"?"route":k;
    selector.value=selected;
    scene.redraw();
  };
  chips(row(F.ctrl),[["sfc","Analysis"],["prog","+12 h prog"]],mode,value=>{
    mode=value;
    F.corner("tr",validTime());
    updateChoices();
    choose(selected);
  },{label:"Surface chart"});
  row(F.ctrl).append(h("label",{class:"inspect-feature"},h("span",{class:"label"},"Inspect"),selector));
  function updateChoices(){
    for(const opt of selector.options) opt.hidden=opt.disabled=mode==="sfc"&&rain(opt.value);
  }
  updateChoices();
  inputField(selector,()=>selected,choose);
  selector.onchange=()=>choose(selector.value);
  F.explainEl.setAttribute("aria-live","polite");
  function draw(g,W,H){
    const prog=mode==="prog", dx=prog?20:0;
    el.setAttribute("aria-label",prog ?
      "A 00Z surface forecast. A blue front and a band of dark green cross the gold route between A and B." :
      "A 12Z surface analysis. A and B are east of a cold front with blue triangles pointing southeast.");
    const X=x=>W*x/100, Y=y=>H*y/72;
    const curve=(d,shift=0)=>d.replace(/(-?[\d.]+),(-?[\d.]+)/g,(_,x,y)=>X(+x+shift)+" "+Y(+y));
    const label=(x,y,t,fill=GRAY,size=11,weight=600)=>{
      const tx=T(g,X(x),Y(y),t,{fill,size,weight,anchor:"middle",base:"middle"});
      tx.setAttribute("stroke","#0d1827");tx.setAttribute("stroke-width","4");tx.setAttribute("paint-order","stroke");
    };
    const tap=(key,d,w=22)=>{
      const area=P(g,d,{stroke:"transparent",w});
      area.dataset.feature=key;
      area.style.pointerEvents="stroke";
      area.style.cursor="pointer";
      area.addEventListener("click",()=>choose(key));
    };
    // An illustrative shoreline and graticule provide stationary references.
    for(let i=-3;i<=3;i++){
      P(g,curve(`M${50+14*i},-3 l${2*i},79`),{w:.7,stroke:"#25364b"});
      P(g,curve(`M-2,${34+12*i} q52,5 104,0`),{w:.7,stroke:"#25364b"});
    }
    for(const shape of [
      "M73,-2 L71,3 68,5 66,9 63,10 66,12 73,11 75,9 78,9 77,12 73,14 73,19 72,23 75,24 78,20 79,15 82,13 84,14 83,17 87,19 86,22 89,21 91,16 89,13 91,11 96,11 98,9 104,11 104,-2Z",
      "M70,74 L70,70 76,68 79,65 82,63 83,59 85,55 90,53 91,50 88,50 92,46 91,43 94,41 95,36 97,39 100,33 104,34 104,74Z"
    ]) P(g,curve(shape),{fill:"#142d42",stroke:"#2f4a61",w:1});
    const boundaries=["M5,11L24,12 24,29 2,28","M23,29L46,30 46,45 24,44 24,29","M24,44L23,64 1,63","M46,30L57,30 58,39 60,41 57,47 46,45 46,66 23,64","M57,47L73,48 75,43 77,45 85,43 87,42","M57,47L59,50 57,54 59,59 57,62 58,72"];
    boundaries.forEach(d=>P(g,curve(d),{stroke:"#304459",w:.88,op:.68}));
    if(prog){
      for(const [key,color,d] of [
        ["chance","#98d37c","M31,67 C32,58 44,43 50,39 Q55,33 57,29 C58,24 64,23 71,24 S84,23 89,28 Q96,32 99,40 Q95,47 83,40 Q71,34 65,35 Q57,43 57,49 Q54,60 43,63 Z"],
        ["likely","#26784d","M38,62 Q42,51 50,44 L56,36 Q61,32 60,39 L55,52 Q48,59 38,62 Z M70,28 Q86,24 91,35 Q76,34 70,28 Z"]
      ]){
        const area=P(g,curve(d),{stroke:color,w:selected===key?2.5:1,fill:color,op:selected===key?1:key==="likely"? .93:.81});
        area.style.cursor="pointer";area.onclick=()=>choose(key);
      }
    }
    const contours=[
      ["M-2,43 C-2,27 19,21 25,31 S30,58 13,59 Q-2,59 -2,43 Z",0],
      ["M5,42 C5,31 23,30 23,42 C23,54 5,53 5,42Z",0],
      ["M-2,18 C15,18 17,20 24,26 S35,47 33,58 L26,77",prog?6:0],
      ["M32,16 C32,7 47,6 48,15 S32,28 32,16 Z",dx],
      ["M25,15 C25,2 48,-2 54,10 C62,28 30,36 25,15Z",dx],
      ["M20,-3 Q13,13 27,27 C43,45 76,29 59,6 L54,-3",dx],
      ["M69,-3 Q75,9 72,14 Q71,23 79,26 T112,34",dx]
    ];
    for(const [d,offset] of contours) {
      const path=curve(d,offset);
      P(g,path,{stroke:selected==="iso"?"#c3e1ff":"#94afcb",w:selected==="iso"?1.8:1.05,op:selected==="iso"? .91:.57});
      tap("iso",path,11);
    }
    label(13,28,"1020"); label(14,34,"1024");
    label(40+dx,9,"1004"); label(40+dx,3,"1008");
    const lines=[
      ["cold","M47,30 C44,40 34,44 28,55 Q24,62 15,68"],
      ["warm","M47,30 C56,31 59,37 68,38 Q73,39 78,44"],
      ["occl","M45,21 Q42,26 47,30"],
      ["stat","M71,7 Q79,4 85,6 T98,5"]
    ];
    for(const [key,d] of lines){
      const path=curve(d,key==="stat"?0:dx);
      front(g,path,key,selected===key);
      tap(key,path);
    }
    const trough=curve("M76,52 Q86,53 91,66");
    P(g,trough,{stroke:"#e1a265",w:selected==="trof"?4:2.3,dash:"7 6"});tap("trof",trough);
    for(const [key,x,y,name,num,color] of [["hi",14,42,"H",1028,blue],["lo",40+dx,16,"L",1000,red]]){
      if(selected===key) C(g,X(x),Y(y),20,{stroke:color,fill:"#0a1727"});
      label(x,y-.6,name,color,H<320?21:26,800);
      label(x,y+Math.max(4.3, (H<320?21:25)*72/H-.6),num,INK);
      const press=C(g,X(x),Y(y),20,{fill:"transparent"});
      press.dataset.feature=key;
      press.style.cursor="pointer";
      press.onclick=()=>choose(key);
    }
    const ax=X(36),ay=Y(60),bx=X(69),by=Y(51);
    const path=`M${ax} ${ay}L${bx} ${by}`;
    L(g,ax,ay,bx,by,{w:5,stroke:"#071220"});
    L(g,ax,ay,bx,by,{w:2.4,stroke:gold,dash:"6 4"});
    for(const [x,y,t] of [[ax,ay,"A"],[bx,by,"B"]]){
      C(g,x,y,10,{stroke:gold,sw:1.6,fill:"#151f2a"});
      T(g,x,y+.5,t,{fill:gold,weight:750,size:13,base:"middle",anchor:"middle"});
    }
    tap("route",path,21);
    const [title,detail,text]=selected==="route"&&prog?forecastRoute:keys[selected];
    F.caption(detail,title);
    const page=prog?449:351;
    F.explain(`${text} <a class="ref-surface" target="_blank" rel="noopener" href="https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf#page=${page}">FAA ${prog?"forecast":"analysis"} example ↗</a>`);
  }
  return {destroy:()=>F.destroy()};
}
