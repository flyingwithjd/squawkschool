// Flat night diagrams. All dimensions below are CSS pixels, including labels.
// No assets, canvas or render loop. The approach is compressed in depth and
// the lamps are enlarged for identification, not for judging flight distance.
import { s } from "../core/util.js?v=c7741bf882";
import { T, L, R, C, P, INK, DIM, GRAY } from "./kit.js?v=c7741bf882";

export const colors = {
  white:"#fff8df", green:"#67f2aa", red:"#ff5d5b", yellow:"#ffd357", blue:"#6daaff"
};
const pavement="#192939", stripe="#7d93a8", edge="#40566e";

function lamp(g,x,y,color,r,cls="") {
  const node = s("g",{class:"lt-lamp "+cls,fill:colors[color],"data-color":color},g);
  // Concentric tints stay sharp on small displays, even with reduced motion.
  for(const [size,opacity] of [[2.35,.08],[1.55,.18],[1,1]]) {
    s("circle",{cx:x,cy:y,r:r*size,opacity},node);
  }
  return node;
}

function night(g,W,H) {
  const ridge = s("g",{transform:`translate(0 ${H}) scale(${W/500} ${Math.min(H*.53,44)/50})`},g);
  P(ridge,"M0 -34 47 -18 67 -26 102 -11 146 -32 224 -9 289 -17 325 -13 385 -35 412 -25 445 -39 470 -34 500 -43 V1 H0Z",{fill:"#172a43",stroke:"#2a4059",w:1});
  P(ridge,"M0 -13 23 -24 55 -10 91 -16 126 -9 152 -19 191 -6 218 -10 264 -4 315 -12 346 -8 377 -18 399 -11 442 -24 478 -11 500 -17 V1 H0Z",{fill:"#101d30",stroke:"#31465a",w:1});
  L(g,0,H,W,H,{stroke:"#42556b",w:1});
  for(const [x,y] of [[.09,.52],[.22,.77],[.37,.42],[.56,.62],[.63,.31],[.79,.67],[.89,.52]]) {
    if(H*y>38) C(g,W*x,H*y,.8,{fill:"#8195ab"});
  }
}

function perspective(g,W,H,mode) {
  const approach=mode!=="pcl";
  const cx = W*(approach ? .657 : .5);
  const horizon = Math.round(H*(approach ? .305 : .35));
  const end = H-19;
  const W0 = W*.031, W1 = W*(approach ? .302 : .4);
  const line = f => horizon + (end-horizon)*f;
  const half = f => W0+(W1-W0)*f;
  const side = (sign,f)=>cx+sign*half(f);
  night(g,W,horizon-7);
  const field=s("g",{},g);
  g=field;
  // Keep lamps round and text upright as the runway foreshortens.
  const aim=a=>{
    const k=Math.tan(a*Math.PI/180)/Math.tan(3*Math.PI/180);
    g.setAttribute("transform",`translate(0 ${horizon*(1-k)}) scale(1 ${k})`);
    for(const unit of g.querySelectorAll(".lt-lamp, text")){
      const y=Number((unit.firstElementChild||unit).getAttribute(unit.tagName==="text"?"y":"cy"));
      unit.setAttribute("transform",`translate(0 ${y*(1-1/k)}) scale(1 ${1/k})`);
    }
  };
  // Ground contour and converging markings.
  for(const sign of [-1,1]) for(let n=1;n<5;n++)
    L(g,cx+sign*W0*n*1.25,horizon,cx+sign*W1*n*1.4,end+24,{stroke:"#283a50",w:.7});
  for(const f of [.08,.17,.32,.56,.95]) L(g,0,line(f),W,line(f),{stroke:"#25364a",w:.75});
  const polygon=(l,r,start,stop,fill,stroke="none")=>{
    P(g,`M${side(l,start)} ${line(start)} L${side(r,start)} ${line(start)} L${side(r,stop)} ${line(stop)} L${side(l,stop)} ${line(stop)}Z`,{fill,stroke,w:1});
  };
  P(g,`M${side(-1,0)} ${line(0)}H${side(1,0)}L${side(1,1)} ${line(1)}H${side(-1,1)}Z`,{fill:pavement,stroke:edge,w:1.25});
  for(const sign of [-1,1]){
    L(g,side(sign*.95,0),line(0),side(sign*.95,1),line(1),{stroke:stripe,w:1});
    polygon(.44*sign,.63*sign,.48,.555,stripe);
    for(let i=0;i<4;i++)polygon((.14+i*.188)*sign,(.238+i*.188)*sign,.825,.966,stripe);
  }
  for(const t of [.05,.113,.208,.341,.528,.77]) polygon(-.017,.017,t*.8,t,stripe);
  const group=s("g",{class:"lt-runway-lamps"},g);
  for(const sign of [-1,1]) {
    for(let n=0;n<13;n++){
      const f = ((n+1)/13)**2.3;
      lamp(group,side(sign*1.045,f),line(f),"white",(.85+f*1.7)*(approach ? .84 : 1.28));
    }
  }
  for(let n=0;n<10;n++) lamp(group,side(-.97+n*.216,1),line(1)+2,"green",approach?1.85:2.6);
  return {line,side,aim,field};
}

export function approach(g,W,H,mode,angle,pattern) {
  const {line,side,aim,field}=perspective(g,W,H,mode);
  g=field;
  const papi=mode==="papi", size=Math.min(9,W*.021);
  function bar(at,caption,lamps){
    const y=line(at), x=side(-1,at)-W*.059;
    const step=Math.min(42,W*.084);
    const from=x-step*(lamps.length-1);
    L(g,from-9,y,x+9,y,{stroke:"#4c627a",w:1});
    T(g,(from+x)/2,y-size-12,caption,{size:12,fill:INK,anchor:"middle",weight:550});
    lamps.forEach((c,i)=>lamp(g,from+i*step,y,c,size,"lt-guide"));
  }
  if(papi) bar(.445,"PAPI",pattern);
  else {
    bar(.225,"Far bar",[pattern[0],pattern[0]]);
    bar(.655,"Near bar",[pattern[1],pattern[1]]);
  }
  aim(angle);
  return {aim,lamps:g.querySelectorAll(".lt-guide")};
}

export function pilotControlled(g,W,H) {
  perspective(g,W,H,"pcl");
  return g.querySelector(".lt-runway-lamps");
}

// Overview in the landing direction. The instrument example uses 6,000 ft
// so the 2,000-foot caution zone occupies the final third.
export function runwayLights(g,W,H,kind) {
  const instrument=kind!=="0",long=kind==="1",ratio=kind==="short" ? .5 : 2/3;
  const left=Math.max(32,W*.105), right=W-left, length=right-left;
  const center=H*.565, half=Math.min(H*.151,W*.14);
  const top=center-half,bottom=center+half;
  const r=Math.min(3.7,W*.0095), n=W<420?18:30;
  R(g,left,top,length,half*2,{stroke:edge,fill:pavement});
  L(g,left+6,center,right-10,center,{dash:"8 8",stroke:stripe,w:1.5});
  for(const sign of [-1,1]){
    const y=center+sign*(half+4);
    for(let i=0;i<n;i++){
      const caution=instrument&&(i+.5)>=n*ratio;
      lamp(g,left+(i+.5)*length/n,y,caution?"yellow":"white",r);
    }
    for(let i=0;i<4;i++){
      const offset=half*(.2+i*.195);
      R(g,left+4,center+offset*sign-half*.045,length*.058,half*.09,{fill:stripe});
      R(g,right-length*.058-4,center+offset*sign-half*.045,length*.058,half*.09,{fill:stripe});
    }
    R(g,left+length*.186,center+sign*.53*half-3,length*.058,6,{fill:stripe});
    lamp(g,left-5,y+sign*13,"white",r*1.4,"lt-reil");
  }
  for(let i=0;i<6;i++) {
    const y=center+half*(-.86+i*.344);
    lamp(g,left-5,y,"green",r);
    lamp(g,right+5,y,"red",r);
  }
  T(g,12,top-32,"REIL",{size:11,fill:GRAY});
  L(g,9,center,left-18,center,{stroke:GRAY,w:1.5});
  P(g,`M${left-22} ${center-4}l5 4 -5 4`,{stroke:GRAY,w:1.5});
  const cautionX = left+length*ratio;
  if(long){
    // Fewer lamps than full scale so the alternating section stays legible on mobile.
    const count=W<430?30:48;
    for(let i=0;i<count;i++){
      const c=i<count/2?"white":i>=5*count/6||i%2?"red":"white";
      lamp(g,left+(i+.5)*length/count,center,c,Math.min(2.45,length/count*.32),"lt-rcls");
    }
  }
  if(instrument){
    P(g,`M${cautionX} ${top-14} v-8 H${right} v8`,{stroke:colors.yellow,w:1});
    T(g,right,top-31,long?"Last 2,000 ft":"Last 1,500 ft",{size:12,anchor:"end",fill:colors.yellow});
  } else T(g,right,top-31,"White edges",{size:12,anchor:"end"});
  T(g,left-10,bottom+39,"Threshold",{size:12,fill:colors.green});
  T(g,right+10,bottom+39,"Far end",{size:12,fill:colors.red,anchor:"end"});
}

export function taxiLights(g,W,H) {
  const x=W*.5, rw=H*.165, top=H*.167, y=top+rw, half=Math.min(W*.134,69);
  const stop = H*.505;
  R(g,0,top,W,rw,{fill:pavement,stroke:edge});
  L(g,0,top+rw*.5,W,top+rw*.5,{stroke:stripe,dash:"15 12",w:1.8});
  R(g,x-half,y,2*half,H-y,{fill:pavement,stroke:edge});
  for(const sign of [-1,1]){
    const dx=x+sign*half;
    P(g,`M${dx} ${y+14} Q${dx} ${y} ${dx+sign*14} ${y} L${dx} ${y} Z`,{fill:pavement,stroke:"none"});
    for(let i=0;i<5;i++)lamp(g,dx+sign*3,stop+22+(H-stop-38)*i/4,"blue",3.2);
    for(let i=-1;i<=1;i+=2)lamp(g,dx+sign*15+i*5.5,stop-12,"yellow",3.75,i<0?"lt-guard":"lt-guard lt-alt");
  }
  for(let i=0;i<7;i++)lamp(g,x+half*(i-3)*.29,stop,"red",3.35);
  L(g,x,stop+9,x,H,{stroke:"#a37f35",w:1.1});
  for(let i=0;i<5;i++)lamp(g,x,stop+19+(H-stop-40)*i/4,"green",3.2);
  const tag=(name,xx,yy,x2,y2,color,align="start")=>{
    T(g,xx,yy,name,{size:11.5,fill:colors[color],anchor:align,ls:.18});
    P(g,`M${xx+(align==="end"?-9:9)} ${yy-8}V${y2} H${x2}`,{stroke:DIM,w:.9});
  };
  T(g,x,top+rw*.5+5,"RUNWAY",{size:11,anchor:"middle",fill:INK}).setAttribute("style","paint-order:stroke;stroke:#192939;stroke-width:6px");
  T(g,x-half-11,stop-27,"Guard lights",{size:11,anchor:"end",fill:colors.yellow,ls:0});
  tag("Stop bar",W-11,stop+31,x+half-1,stop, "red","end");
  tag("Blue edge",10,H*.72,x-half-12,H*.72-19,"blue");
  tag("Centerline",W-10,H*.865,x+10,H*.865-18,"green","end");
}

export const beacons={
  land:["Lighted land airport","White and green",["white","green"]],
  water:["Lighted water airport","White and yellow",["white","yellow"]],
  heli:["Lighted heliport","Green, yellow, white",["green","yellow","white"]],
  mil:["Military airport","Two quick whites, then green",["white","white","green"]]
};

export function beacon(g,W,H,type) {
  const x=W*.35, y=H*.355, bottom=H*.84;
  night(g,W,bottom);
  const scale=Math.min(1.16,(bottom-y)/120);
  const tower=s("g",{transform:`translate(${x} ${y}) scale(${scale})`,fill:"none",stroke:"#93b1cc","stroke-width":"1.35","stroke-linejoin":"round"},g);
  s("path",{d:"M-24 120 L-9 14 H9 L24 120 M-14 50 H14 M-19 85 H19 M-9 14 L14 50 L-19 85 L24 120 M9 14 L-14 50 L19 85 L-24 120 M-23 14 H23 V2 M-23 2 V14 M-23 9 H23 M-13 8 V-9 L0 -17 L13 -9 V8 M-28 120 H28"},tower);
  const seq=beacons[type][2], step=Math.min(36,W*.096), mid=W*.73;
  T(g,mid,y-20,"FLASHES",{anchor:"middle",size:11,fill:GRAY});
  seq.forEach((c,i)=>{
    lamp(g,mid+(i-(seq.length-1)/2)*step,y+6,c,6,"lt-pattern");
    const bullet=lamp(g,x,y,c,8,i===0?"lt-bulb first":"lt-bulb");
    bullet.style.setProperty("--flash",i);
  });
  g.setAttribute("class","lt-beacon-"+type);
  L(g,0,bottom+14,W,bottom+14,{stroke:DIM,w:.75,op:.5});
}
