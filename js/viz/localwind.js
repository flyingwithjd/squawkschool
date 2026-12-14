// A section through a coastline or ridge, with west to the left.
// Follow the surface branch first. Flow lines are conceptual.
import { frame, chips } from "./base.js?v=95fd0e4f1e";
import { h,s } from "../core/util.js?v=95fd0e4f1e";

export const flows={
  day:["Sea breeze · onshore","Land warms faster than water. Air rises over the warmer land. Cooler air moves inland at the surface and a return flow develops aloft."],
  night:["Land breeze · offshore","Land can cool faster than water at night. The air over the water is now warmer. The surface flow can reverse and head out to sea."],
  west:["West wind · danger to the east","Wind from the west can produce powerful downdrafts and turbulent air on the east side of the ridge."],
  east:["East wind · danger to the west","Reverse the wind and the leeward side changes. Watch for strong sinking air and turbulence on the west side."]
};

export function mount(host){
  const F=frame(host,{cls:"local-wind",heading:true,corners:{tl:"Local winds",tr:"Side view"}});
  const svg=s("svg",{class:"full",role:"img"},F.stage);
  const place=chips(F.ctrl,[["coast","Coast"],["ridge","Ridge"]],"coast",draw,{label:"Terrain"});
  const day=chips(F.ctrl,[["day","Day"],["night","Night"]],"day",draw,{label:"Time of day"});
  const direction=chips(F.ctrl,[["west","From west"],["east","From east"]],"west",draw,{label:"Wind direction"});
  const title=h("h3"), description=h("p"), impact=h("p",{class:"assumptions"});
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},title,description,impact));
  F.explainEl.style.display="block";
  const gold="#ffc259",ice="#abd8ff",white="#e1efff";
  const path=(d,stroke,width=1,fill="none",parent=svg)=>s("path",{d,stroke,fill,"stroke-width":width,"stroke-linejoin":"round"},parent);
  const label=(x,y,v,fill=white,size=13)=>{
    s("text",{x,y,"text-anchor":"middle",stroke:"#0f1826","stroke-width":3,"paint-order":"stroke","font-size":size,"font-family":"var(--mono)",fill},svg).textContent=v;
  };
  // Put an arrow tangent to each streamline, including in the static view.
  function flow(group,d,at,color){
    const p=path(d,color,1.5,"none",group);
    p.setAttribute("opacity",".45");
    const pulse=path(d,color,2.5,"none",group);
    pulse.setAttribute("class","stream");
    pulse.setAttribute("stroke-dasharray","6 17");
    pulse.setAttribute("stroke-linecap","round");
    const len=p.getTotalLength();
    for(const r of at) {
      const a=p.getPointAtLength(len*r),b=p.getPointAtLength(len*r+1);
      const arrow=path("M-9 -5L3 0 -9 5 -6 0Z",color,1,color,group);
      arrow.setAttribute("transform",`translate(${a.x} ${a.y})rotate(${Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI})`);
    }
  }
  function coast(W,H,night){
    const base=H-43, mid=W/2;
    s("rect",{width:W,height:base,fill:night?"#0b1422":"#162b43"},svg);
    const sunX=mid, sunY=base*.53;
    if(night){
      for(let n=0;n<35;n++)s("circle",{cx:(n*179+26)%W,cy:(n*41+7)%(base-15),r:.75,fill:"#b6daf364"},svg);
      s("circle",{cx:sunX,cy:sunY,r:14,fill:ice},svg);
      s("circle",{cx:sunX+6,cy:sunY-4,r:13,fill:"#0b1422"},svg);
    }else{
      s("circle",{cx:sunX,cy:sunY,r:13,fill:gold},svg);
      for(let i=0;i<12;i++)path("M0 17V21",gold,1.35).setAttribute("transform",`translate(${sunX} ${sunY})rotate(${30*i})`);
    }
    const sea=night?gold:ice,dirt=night?ice:gold;
    path(`M0 ${H}V${base}H${mid}V${H}Z`,"none",0,"#14324c");
    for(let n=0;n<4;n++)path(`M0 ${base+2+6*n}H${mid}`,"#529cd336");
    path(`M0 ${base}H${mid}`,"#6eaad9",1.5);
    path(`M${mid} ${base}l18 -11L${W*.68} ${base-13}L${W*.75} ${base-11}L${W} ${base-14}V${H}H${mid}Z`,"#647e78",1,"#182d30");
    const x=W*.8;
    path(`M${x-15} ${base-12}v-12l15 -6 15 6v12Z`,"#b5c4ce",1.2,"#213349");
    path(`M${x-9} ${base-12}v-9h18v9M${x-15} ${base-24}h30`,"#9ab1c9");
    label(W*.25,base+25,"Water",white);
    label(W*.75,base+25,"Land",white);
    label(W*.25,23,night?"WARMER":"COOLER",sea);
    label(W*.75,23,night?"COOLER":"WARMER",dirt);
    const g=s("g",{transform:night?`translate(${W} 0) scale(-1 1)`:""},svg);
    const high=base*.26, low=base-45;
    flow(g,`M${W*.16} ${low}H${W*.81}`,[.25,.68,.95],ice);
    flow(g,`M${W*.81} ${low}Q${W*.95} ${(high+low)/2} ${W*.81} ${high}`,[.55],gold);
    flow(g,`M${W*.81} ${high}H${W*.16}`,[.35,.8],gold);
    flow(g,`M${W*.16} ${high}Q${W*.02} ${(high+low)/2} ${W*.16} ${low}`,[.57],ice);
  }
  function ridge(W,H,east){
    const base=H-47,crest=H*.46;
    s("rect",{width:W,height:H,fill:"#14243a"},svg);
    const g=s("g",{transform:east?`translate(${W} 0) scale(-1 1)`:""},svg);
    const pts=[[0,base-12],[.11,base-10],[.24,base-28],[.29,base-22],[.45,crest+12],[.50,crest],[.60,crest+25],[.63,crest+41],[.77,base-9],[.86,base-14],[1,base-7]];
    for(let n=0;n<7;n++){
      const coords=pts.map(([a,b])=>`${a*W} ${b+n*11}`).join("L");
      path(`M${coords}V${H+40}H0Z`,"#425b73",1,n?"#101a28":"#1b3044",g);
    }
    for(const [i,clr] of [ice,ice,gold].entries()){
      const y0=base-56-i*30,hi=crest-23-i*26,y1=base-51-i*31;
      flow(g,`M-2 ${y0} C${W*.27} ${y0} ${W*.34} ${hi} ${W*.49} ${hi} S${W*.69} ${y1} ${W*.82} ${y1} Q${W*.94} ${y1} ${W+1} ${y1-32}`,[.2,.47,.66,.9],clr);
    }
    const cx=W*.855,cy=base-31;
    flow(g,`M${cx} ${cy-12}c34 0 34 24 0 24s-34 -24 -1 -24`,[.38,.88],gold);
    label(W*.20,22,"WEST",white);label(W*.80,22,"EAST",white);
    label(W*(east ? .78 : .22),H-15,"Windward",ice);
    label(W*(east ? .22 : .78),H-15,"Leeward",gold);
  }
  function draw(){
    const mountains=place.value==="ridge",key=mountains?direction.value:day.value;
    day.el.hidden=mountains;direction.el.hidden=!mountains;
    const [t,d]=flows[key];
    title.textContent=t;description.textContent=d;
    impact.textContent=mountains?"Sinking air can exceed your climb capability. Look at winds aloft, pilot reports and terrain before committing to a route." :
      "These local winds are easiest to see when the larger weather pattern is weak. Check the actual surface wind.";
    svg.setAttribute("aria-label",t+". "+d);
    const W=F.stage.clientWidth,H=F.stage.clientHeight;
    if(!W||!H)return;
    svg.replaceChildren();svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
    if(mountains)ridge(W,H,key==="east");else coast(W,H,key==="night");
  }
  const observer=new ResizeObserver(draw);observer.observe(F.stage);
  F.on(()=>observer.disconnect());draw();return F;
}
