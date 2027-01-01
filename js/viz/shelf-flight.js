// A radial slice of the 3D lesson, viewed inbound. Class boundaries
// and position use MSL feet and NM. The field and terrain are at sea level.
import {layers,sample} from "./airspace-data.js?v=9342e66129";
import {chips,row,slider} from "./base.js?v=9342e66129";
import {pxScene,T,L,C,P,R,INK} from "./kit.js?v=9342e66129";
import {sidePlane} from "./shapes.js?v=9342e66129";
import {hangar,halo,pine} from "./drafting.js?v=9342e66129";
import {group,many,path} from "./plot.js?v=9342e66129";

const fm=n=>n.toLocaleString("en-US");
const gold="#ffcc68",sky="#101f31",muted="#b5ccdf",violet="#e0b8f8";
const examples={
  B:{color:"#7fc2ff",shade:"#193f62",nm:37,high:11000,start:[15,2500]},
  C:{color:"#f0a1df",shade:"#472d51",nm:14,high:5000,start:[8,2000]},
  D:{color:"#8dccff",shade:"#1e394f",nm:8,high:3600,start:[5,1800]},
  E:{color:violet,shade:sky,nm:11,high:2600,start:[6,900]}
};
const coreRules={
  B:"Obtain an explicit Bravo clearance before entering. Even a short climb through the floor is an entry.",
  C:"Establish two-way communication with the facility providing Charlie services before entering.",
  D:"For this arrival, establish two-way communication with the operating tower before entering.",
  E:"The class alone requires no basic VFR entry call. Recheck weather minimums at the transition."
};
const names={B:"Bravo",C:"Charlie",D:"Delta",E:"Echo"};

export function mount(host,{draft={}}={}){
  let area=draft.area??"B";
  const S=pxScene(host,{cls:"shelf-flight",heading:true,corners:{tl:"Inbound",tr:"Sea level"}},draw);
  const {F}=S;
  const presets=chips(row(F.ctrl),Object.entries(names),area,k=>{
    if(k===area)return;
    area=k;
    setScale();
    const [d,h]=examples[k].start;
    distance.set(d,false);
    altitude.set(h,false);
    S.redraw();
  },{label:"Practice airport"});
  presets.el.classList.add("shelf-choices");
  const distance=slider(F.ctrl,{label:"Distance",min:0,max:examples[area].nm,step:.5,value:draft.nm??15,
    fmt:n=>n+" NM",oninput:S.redraw});
  distance.input.dir="rtl";
  const altitude=slider(F.ctrl,{label:"Altitude",min:500,max:examples[area].high,step:100,value:draft.ft??2500,
    fmt:n=>fm(n)+" ft",oninput:S.redraw});
  function setScale(){
    distance.input.max=examples[area].nm;
    altitude.input.max=examples[area].high;
  }
  F.on(()=>Object.assign(draft,{area,nm:distance.value,ft:altitude.value}));

  function draw(g,W,H){
    const nm=distance.value,ft=altitude.value;
    const {current,eFloor,section,floor,top,next}=sample(area,nm,ft);
    const {color,shade,high,nm:max}=examples[area];
    const rings=layers[area],echo=area==="E";
    const origin=32,end=W-32,bottom=H-76,roof=35;
    const x=d=>end-(end-origin)*d/max;
    const y=a=>bottom-(bottom-roof)*a/high;
    const small=W<400;
    const label=(x,y,text,c=INK,size=12,weight=600,anchor="middle")=>
      T(g,x,y,text,{fill:c,weight,size,anchor,base:"middle"});
    const title=echo?"Class E floor":"Class "+area+" to "+fm(rings[0][3]);
    R(g,0,0,W,H,{fill:sky});
    label(10,15,title,color,small?11:12,600,"start");
    label(W-10,15,fm(ft)+" ft MSL",gold,small?11:13,600,"end");
    // Fill the lower layer up to the local E floor. The surface
    // areas are drawn on top, so G stops at each surface boundary.
    const gPath=echo?
      `M0 ${bottom}V${y(1200)}H${x(7)}V${y(700)}H${x(4)}V${bottom}Z`:
      `M0 ${bottom}V${y(1200)}H${x(rings[0][1])}V${bottom}Z`;
    P(g,gPath,{fill:"#13373b",stroke:echo?color:"#76b5a6",w:echo?2:1.1,dash:echo?null:"5 4"});
    if(!echo){
      let poly="M"+W+" "+bottom;
      for(const [,outer,f] of rings)poly+="V"+y(f)+"H"+x(outer);
      const ceiling=rings[0][3];
      P(g,poly+"V"+y(ceiling)+"H"+(W+1)+"Z",{fill:shade,stroke:color,w:2,dash:area==="D"?"7 4":null});
    }
    // Reference lines are deliberately faint. The stronger marks
    // correspond to an actual boundary in this slice.
    for(let a=high>5000?1000:500;a<high;a+=high>5000?1000:500){
      L(g,0,y(a),W,y(a),{stroke:INK,w:.6,op:.12});
      L(g,0,y(a),6,y(a),{stroke:INK,w:1,op:.4});
    }
    for(const [inner,outer,f] of rings){
      L(g,x(outer),y(f),x(outer),bottom+5,{stroke:color,op:.58,dash:"3 4",w:1});
      if(inner)L(g,x(inner),y(f),x(outer),y(f),{stroke:color,w:2.4});
    }
    // The same flat, sea-level reference for all four airports. At 500 ft
    // over Bravo we have only nine pixels between the track and the ground.
    // Fade local landmarks near the airplane so it remains distinct.
    const px=x(nm),py=y(ft);
    // Match the selected floor cell to its edge on the drawing. The floor
    // can change at a fixed height, even while the airplane stays level.
    if(floor&&(echo||section)){
      const lo=section?.[0]??rings.at(-1)[1],hi=section?.[1];
      L(g,hi?x(hi):0,y(floor),x(lo),y(floor),{stroke:gold,w:3});
    }
    const opacity=cx=>.18+.82*Math.min(1,Math.hypot((cx-px)/54,(bottom-py-8)/20));
    const forest=many(Math.floor(W/29),i=>{
      const cx=i*27+6;
      return cx>end-54?"":`<g opacity="${opacity(cx)}">${pine(cx,0,.20+(i*3%7)*.041,"#537987","#123444")}</g>`;
    });
    const tower=echo?"":path("M-3 0V-10L-5 -14H5L3 -10V0M-3 -10H3M0 -14V-17","#97b9d6",.9,"#182735")+halo(0,-17,5);
    g.insertAdjacentHTML("beforeend",group(forest+`<g opacity="${opacity(end-35)}">${hangar(end-43,0,.48)}</g>`+
      `<g opacity="${opacity(end+22)}">${group(tower,end+22,0)}</g>`,0,bottom));
    R(g,0,bottom,W,15,{fill:"#1b343a"});
    L(g,0,bottom,W,bottom,{stroke:"#91b8ae"});
    for(let i=0;i<W+12;i+=11)L(g,i,bottom+1,i-8,bottom+12,{stroke:"#32535a",w:.95});
    L(g,end-17,bottom,end+17,bottom,{w:4,stroke:"#57677b"});
    for(let i=-3;i<=3;i++)C(g,end+i*5,bottom,1.35,{fill:INK});
    R(g,0,bottom+15,W,H-bottom-15,{fill:"#0a1623"});
    const band=(d,txt,hot=false)=>{
      label(x(d),bottom+30,txt,hot?gold:muted,small?11:12);
      L(g,x(d),bottom+7,x(d),bottom+16,{stroke:muted,w:1});
    };
    band(0,"0 NM");
    for(const [,outer] of rings)band(outer,String(outer),next?.at===outer);
    const cuts=[...rings,[rings.at(-1)[1],max,echo?1200:null]];
    for(const [i,part] of cuts.entries()){
      const [inner,outer,f]=part;
      if(f===null)continue;
      const left=i===cuts.length-1?0:x(outer),right=inner?x(inner):W;
      const active=section?inner===section[0]:i===cuts.length-1;
      R(g,left+1,bottom+43,right-left-2,28,{fill:active?shade:"#14263a",sw:1,stroke:active?gold:"#2c3c51",rx:4});
      label((left+right)/2,bottom+57,f?fm(f):"SFC",active?gold:color,small?12:13);
    }
    if(!echo)label(x(rings.at(-1)[1])/2,bottom+57,"Floor",muted,11);
    L(g,px,py+3,px,bottom+9,{stroke:gold,op:.74,dash:"2 4",w:1.25});
    L(g,0,py,px,py,{stroke:gold,dash:"3 4",w:1.35,op:.65});
    if(next){
      const limit=x(next.at);
      L(g,px,py,limit,py,{stroke:gold,w:2.2});
    }
    // Keep class letters away from the aircraft, even at the turn points.
    const at=(from,to,base,cap,code,ink)=>{
      const left=x(to),right=x(from),ty=(y(base)+y(cap))/2;
      const tx=Math.abs(ty-py)>23?(left+right)/2:px-left>right-px?left+12:right-12;
      if(Math.abs(ty-py)<19&&(Math.abs(tx-px)<39||next&&Math.abs(tx-x(next.at))<18))return;
      R(g,tx-9,ty-8,18,16,{rx:3,fill:sky});
      label(tx,ty,code,ink,13,700);
    };
    const outside=rings.at(-1)[1];
    at(rings[0][1],max,0,echo?700:1200,"G","#9ee7ce");
    at(outside,max,1200,high,"E",violet);
    if(!echo)at(0,rings[0][1],0,rings[0][3],area,color);
    const scale=small ? .08 : .092;
    const plane=sidePlane(g,{stroke:INK,w:12,fill:"#161c24"});
    plane.setAttribute("transform",`translate(${px} ${py}) scale(-${scale} ${scale})`);
    if(next){
      // When the symbol straddles a boundary, mark the exact crossing
      // over the symbol so a close arrival still has a visible target.
      const limit=x(next.at);
      C(g,limit,py,5,{sw:1.5,stroke:gold,fill:"#211c12"});
    }
    C(g,px,py,4.1,{stroke:"#121924",sw:1.65,fill:gold});
    P(g,`M${px} ${bottom+16}l-5 -7h10Z`,{fill:gold,stroke:gold});
    const position=nm+" NM out · "+fm(ft)+" ft MSL";
    let detail;
    if(echo)detail="Echo begins "+(floor?"at "+fm(floor)+" ft MSL":"at the surface")+" here.";
    else if(!section)detail="Outside the "+names[area]+" area.";
    else if(ft>top)detail=fm(ft-top)+" ft above the top. Check equipment requirements above the airport.";
    else if(ft<floor)detail=fm(floor-ft)+" ft below the shelf.";
    else if(ft===top)detail="The published top is included here.";
    else if(ft===floor)detail="Right on the floor. Entry rules already apply.";
    else detail=floor?fm(ft-floor)+" ft inside the shelf, measured up from its floor.":"Inside the surface area.";
    if(next)detail+=` At this altitude you’ll reach ${names[area]} in ${next.nm} NM.`;
    if(ft===eFloor&&current==="E")detail+=" At the exact base of E, §91.155(e) uses the weather minimums of the airspace below.";
    const need=next||current===area?coreRules[area]:
      current==="G"?"Check weather, obstacles and minimum safe altitudes before considering a low route.":
      "Check the actual chart and any overlapping equipment or communication requirements.";
    F.caption(position,"Class "+current);
    F.explain(`${detail} ${need} <span class="src">AIM 3-2 · 14 CFR 91.155(e) · Illustrative only</span>`);
    S.el.setAttribute("aria-label",`Practice approach toward a Class ${area} airport, ${position}. In Class ${current}. ${detail}`);
    F.corner("tl","In Class "+current);
    F.corner("tr",next?names[area]+" in "+next.nm+" NM":names[area]+" · Sea level");
  }
  return {destroy:()=>F.destroy()};
}
