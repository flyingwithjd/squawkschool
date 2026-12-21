// A radial slice of the 3D lesson, viewed inbound. Class boundaries
// and position use MSL feet and NM. The field and terrain are at sea level.
import {layers} from "./airspace-data.js?v=c7741bf882";
import {chips,row,slider} from "./base.js?v=c7741bf882";
import {pxScene,T,L,C,P,R,INK} from "./kit.js?v=c7741bf882";
import {sidePlane} from "./shapes.js?v=c7741bf882";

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

// The horizontal boundary belongs to the inner section. Include the top
// and floor in the illustrated B/C/D areas. No coincident airspace tops.
export function sample(area,nm,ft){
  const section=layers[area].find(([,outer])=>nm<=outer);
  const eFloor=area==="E"&&section?section[2]:1200;
  const segment=area!=="E"&&section;
  const inClass=!!segment&&ft>=segment[2]&&ft<=segment[3];
  const current=inClass?area:ft>=eFloor?"E":"G";
  // Look for the first change of class ahead at the same altitude.
  let next=null;
  for(const [,outer,floor,top] of layers[area].slice().reverse()){
    if(outer>=nm||ft<floor||ft>top||current===area)continue;
    next={nm:nm-outer,at:outer};
    break;
  }
  const floor=segment?segment[2]:eFloor;
  const top=segment?segment[3]:null;
  return {current,eFloor,section,floor,top,next};
}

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
    label(W-10,15,"ft MSL",muted,11,500,"end");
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
    // Ground and a runway end. Neither passes through the profile labels.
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
    const px=x(nm),py=y(ft);
    L(g,px,py+3,px,bottom+9,{stroke:gold,op:.74,dash:"2 4",w:1.25});
    L(g,0,py,px,py,{stroke:gold,dash:"6 5",w:1.6,op:.75});
    if(next){
      const limit=x(next.at);
      L(g,px,py,limit,py,{stroke:gold,w:1.6,dash:"6 5"});
      C(g,limit,py,5,{sw:1.5,stroke:gold,fill:"#422c1e"});
    }
    // Keep class letters away from the aircraft, even at the turn points.
    const at=(from,to,base,cap,code,ink)=>{
      const left=x(to),right=x(from),ty=(y(base)+y(cap))/2;
      const tx=Math.abs(ty-py)>23?(left+right)/2:px-left>right-px?left+12:right-12;
      if(Math.abs(tx-px)<36&&Math.abs(ty-py)<17)return;
      R(g,tx-9,ty-8,18,16,{rx:3,fill:sky});
      label(tx,ty,code,ink,13,700);
    };
    const outside=rings.at(-1)[1];
    at(rings[0][1],max,0,echo?700:1200,"G","#9ee7ce");
    at(outside,max,1200,high,"E",violet);
    if(!echo)at(0,rings[0][1],0,rings[0][3],area,color);
    const scale=small ? .08 : .092;
    const plane=sidePlane(g,{stroke:gold,w:12,fill:"#161c24"});
    plane.setAttribute("transform",`translate(${px} ${py}) scale(-${scale} ${scale})`);
    C(g,px,py,2.8,{stroke:gold,sw:1.4,fill:"#121924"});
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
    F.corner("tr",names[area]+" · Sea level");
  }
  return {destroy:()=>F.destroy()};
}
