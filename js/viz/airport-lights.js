// Flat night diagrams. All dimensions below are CSS pixels, including labels.
// The approach is compressed in depth and
// the lamps are enlarged for identification, not for judging flight distance.
import { beaconSite } from "./beacon-sites.js?v=c2f8d58401";
import { approachPaint, end as lengthFt } from "./approach-paint.js?v=c2f8d58401";
import { hangar, pine } from "./drafting.js?v=c2f8d58401";
import { poly } from "./plot.js?v=c2f8d58401";
import { s } from "../core/util.js?v=c2f8d58401";
import { T, L, R, C, P, INK, DIM, GRAY } from "./kit.js?v=c2f8d58401";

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
  const W1=W*(approach ? .302 : .4), distance=900;
  const W0=W1*distance/(distance+lengthFt);
  const scale=z=>distance/(distance+z);
  const depth=z=>(W1*scale(z)-W0)/(W1-W0);
  const line=f=>horizon+(end-horizon)*f;
  const half=f=>W0+(W1-W0)*f;
  const side=(sign,f)=>cx+sign*half(f);
  const project=(x,z)=>[side(x/50,depth(z)),line(depth(z))];
  night(g,W,horizon-7);
  const distant=s("g",{opacity:.7},g);
  distant.innerHTML=Array.from({length:29},(_,i)=>pine(W*i/28,horizon-6,.22+.46*Math.cos(i*2)**2)).join("")+
    hangar(W*.05,horizon-4,.92)+hangar(W*.147,horizon-4,.72)+hangar(W*.86,horizon-4,.86);
  for(let j=0;j<23;j++){
    const x=W*j/22;
    if(Math.abs(x-cx)>W0*1.8) C(g,x,horizon-6+Math.cos(j*3),.72,{fill:j%3?"#c3ab80":"#597797"});
  }
  const field=s("g",{},g);
  g=field;
  // Keep lamps round and text upright as the runway foreshortens.
  // The same geometry is reused until the scene is resized or replaced.
  let centers;
  const aim=a=>{
    centers??=Array.from(g.querySelectorAll(".lt-lamp, text"),unit=>({
      unit,y:Number((unit.firstElementChild||unit).getAttribute(unit.tagName==="text"?"y":"cy"))
    }));
    const k=Math.tan(a*Math.PI/180)/Math.tan(3*Math.PI/180);
    g.setAttribute("transform",`translate(0 ${horizon*(1-k)}) scale(1 ${k})`);
    for(const {unit,y} of centers){
      unit.setAttribute("transform",`translate(0 ${y*(1-1/k)}) scale(1 ${1/k})`);
    }
  };
  // Compress the approach in depth, keeping the painted dimensions and the
  // rows of edge lamps tied to the same vanishing point as the pavement.
  function strip(x1,x2,a,b,fill,stroke="none"){
    return P(g,poly([project(x1,a),project(x2,a),project(x2,b),project(x1,b)])+"Z",{fill,stroke,w:.95});
  }
  for(const sign of [-1,1]){
    for(let n=1;n<=4;n++) L(g,...project(sign*69*n,lengthFt),...project(sign*69*n,-225),{stroke:"#203248",w:.72});
    strip(52*sign,56*sign,0,lengthFt,"#1b2d3c");
  }
  for(let z=0;z<=lengthFt;z+=575)L(g,0,line(depth(z)),W,line(depth(z)),{stroke:"#1f3247",w:.78});
  strip(90,114,0,lengthFt,"#132235",edge);
  strip(48,110,540,574,"#132235");
  strip(-50,50,0,lengthFt,pavement,edge);
  // Taxiway lead-off centerline, then a curve onto the parallel.
  const lead=[project(5,350),project(5,557),project(46,557),project(93,557),project(102,557),project(102,610)];
  P(g,`M${lead[0]}Q${lead[1]} ${lead[2]}L${lead[3]}Q${lead[4]} ${lead[5]}L${project(102,lengthFt)}`,{stroke:"#927b46",w:.75});
  const {marks,numbers}=approachPaint(100);
  for(const [x,z,w,d] of marks){
    const p=strip(x-w/2,x+w/2,z,z+d,stripe);
    if(x===0)p.classList.add("lt-dash");
  }
  for(const glyph of numbers){
    const d=glyph.map(pts=>poly(pts.map(([x,z])=>project(x,z)))+"Z").join("");
    P(g,d,{stroke:"none",fill:"#9db2c7"}).setAttribute("fill-rule","evenodd");
  }
  const group=s("g",{class:"lt-runway-lamps"},g);
  for(let z=lengthFt-200;z>0;z-=200) for(const sign of [-1,1]){
    const r=(.34+2.17*scale(z))*(approach?1:1.28);
    lamp(group,...project(sign*53,z),z>=lengthFt-2000?"yellow":"white",r,"lt-edge");
  }
  for(let j=0;j<6;j++)lamp(group,...project(-43+j*17.2,lengthFt),"red",.94,"lt-end");
  for(let j=0;j<10;j++)lamp(group,...project(-48+j*96/9,0),"green",approach?1.85:2.6,"lt-threshold");
  for(let z=0;z<2400;z+=250)for(const x of [90,114]){
    lamp(group,...project(x,z),"blue",.45+1.22*scale(z),"lt-taxi");
  }
  return {line,side,aim,field,depth};
}

export function approach(g,W,H,mode,angle,pattern) {
  const {line,side,aim,field,depth}=perspective(g,W,H,mode);
  g=field;
  const papi=mode==="papi", size=Math.min(9,W*.021);
  const lenses=[];
  function bar(at,caption,indices){
    const y=line(at), x=side(-1,at)-W*.077;
    const step=Math.min(42,W*.084);
    const from=x-step*(indices.length-1);
    L(g,from-9,y,x+9,y,{stroke:"#4c627a",w:1});
    T(g,(from+x)/2,y-size-12,caption,{size:12,fill:INK,anchor:"middle",weight:550})
      .setAttribute("style","paint-order:stroke;stroke:#0f1d30;stroke-width:3px");
    indices.forEach((index,i)=>lenses.push({index,el:lamp(g,from+i*step,y,"white",size,"lt-guide")}));
  }
  if(papi) bar(depth(950),"PAPI",pattern.map((_,i)=>i));
  else {
    // The two lamps in each VASI bar share one beam.
    bar(depth(1450),"Far bar",[0,0]);
    bar(depth(420),"Near bar",[1,1]);
  }
  function update(a,lights){
    aim(a);
    for(const {index,el} of lenses){
      const {color,fill}=lights[index];
      if(el.dataset.color!==color)el.dataset.color=color;
      if(el.getAttribute("fill")!==fill)el.setAttribute("fill",fill);
    }
  }
  update(angle,pattern);
  return update;
}

export function pilotControlled(g,W,H) {
  const {field}=perspective(g,W,H,"pcl");
  field.classList.add("lt-pcl");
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

export function taxiLights(g,W,H,holding=true) {
  const x=W*.5, rw=H*.151, top=Math.max(45,H*.167), y=top+rw, half=Math.min(W*.132,69);
  const stop=H*.544,rwY=top+rw/2;
  const left=x-half,right=x+half,r=half*.5;
  // At a runway hold the solid pair faces the taxiing airplane.
  const lane=(a,b)=>P(g,`M${a} ${y}Q${b} ${y} ${b} ${y+r}V${H}`,{stroke:edge,w:1});
  R(g,0,top,W,rw,{fill:pavement});
  L(g,0,top,W,top,{stroke:edge,w:1});
  L(g,0,rwY,W,rwY,{stroke:stripe,dash:"15 12",w:1.8});
  R(g,left,y,2*half,H-y,{fill:pavement});
  for(const sign of [-1,1]){
    const dx=x+sign*half,lip=dx+sign*r;
    P(g,`M${lip} ${y}Q${dx} ${y} ${dx} ${y+r}V${y}Z`,{stroke:"none",fill:pavement});
    L(g,sign<0?0:W,y,lip,y,{stroke:edge,w:1});lane(lip,dx);
    L(g,sign<0?0:W,y-4,lip,y-4,{stroke:stripe,w:1});
    L(g,dx-4*sign,stop+14,dx-4*sign,H,{stroke:"#89754d",w:1.3});
  }
  const paint="#b69855";
  const turn=rwY+3;
  P(g,`M${x} ${H}V${y} Q${x} ${turn} ${right} ${turn}H${right+14}`,{stroke:paint,w:1.3});
  R(g,left,stop-6,2*half,16,{fill:"#101621"});
  for(let j=0;j<4;j++){
    const v=stop-5+j*3.6;
    L(g,left,v,right,v,{stroke:paint,w:1.95,dash:j<2?"6 5":""});
  }
  for(const sign of [-1,1]){
    const dx=x+sign*half;
    for(let i=0;i<5;i++)lamp(g,dx+sign*2,stop+22+(H-stop-38)*i/4,"blue",3.2);
    R(g,dx+sign*15-11,stop-24,22,10,{fill:"#090e16",stroke:"#795e37",sw:1,rx:3});
    for(let i=-1;i<=1;i+=2)lamp(g,dx+sign*15+i*5.5,stop-19,"yellow",3.25,i<0?"lt-guard":"lt-guard lt-alt");
    if(holding)lamp(g,dx+sign*7,stop,"red",3.6,"lt-stop");
  }
  if(holding){
    for(let i=0;i<7;i++)lamp(g,x+half*(i-3)*.29,stop,"red",3.45,"lt-stop");
  }else{
    // AIM 2-1-5 and AC 150/5340-30J 4.3.2.2. Green at the runway
    // centerline. The lamp on our side of the hold faces us in green.
    lamp(g,x,stop-12,"green",3,"lt-lead");
    lamp(g,x,y,"yellow",3,"lt-lead");
    for(const [f,color] of [[.36,"green"],[.72,"yellow"],[1,"green"]])
      lamp(g,x+half*f*f,turn+(y-turn)*(1-f)**2,color,3,"lt-lead");
  }
  for(let i=0;i<5;i++)lamp(g,x,stop+22+(H-stop-38)*i/4,"green",3.2);
  const tag=(name,xx,yy,x2,y2,color,align="start")=>{
    T(g,xx,yy,name,{size:11.5,fill:colors[color],anchor:align,ls:.18});
    P(g,`M${xx+(align==="end"?-9:9)} ${yy-8}V${y2} H${x2}`,{stroke:DIM,w:.9});
  };
  T(g,x*.41,rwY+4,"RUNWAY",{size:11,anchor:"middle",fill:INK}).setAttribute("style","paint-order:stroke;stroke:#192939;stroke-width:6px");
  T(g,left-7,stop-32,"Guard lights",{size:11,anchor:"end",fill:colors.yellow,ls:0});
  tag(holding?"Stop bar":"Lead-on",W-11,stop+30,holding?right+14:x+10,holding?stop:stop-11,holding?"red":"green","end");
  tag("Blue edge",10,H*.76,left-12,H*.76-19,"blue");
  tag("Centerline",W-10,H*.88,x+10,H*.88-18,"green","end");
}

export const beacons={
  land:["Lighted land airport","White and green",["white","green"]],
  water:["Lighted water airport","White and yellow",["white","yellow"]],
  heli:["Lighted heliport","Green, yellow, white",["green","yellow","white"]],
  mil:["Military airport","Two quick whites, then green",["white","white","green"]]
};

export function beacon(g,W,H,type) {
  const {x,y,art}=beaconSite(W,H,type);
  s("g",{class:"lt-site"},g).innerHTML=art;
  const seq=beacons[type][2],step=Math.min(46,W*.122),mid=W*.695;
  T(g,mid,y-19,"FLASH ORDER",{anchor:"middle",size:11,fill:GRAY});
  L(g,mid-step*1.49,y+6,mid+step*1.47,y+6,{stroke:edge,w:1});
  P(g,`M${mid+step*1.47-4} ${y+2}l4 4 -4 4`,{stroke:GRAY,w:1.25});
  seq.forEach((c,i)=>{
    const offset=type==="mil"?[-.98,-.42,.85][i]:i-(seq.length-1)/2;
    lamp(g,mid+offset*step,y+6,c,6,"lt-pattern");
    const bullet=lamp(g,x,y,c,8,i===0?"lt-bulb first":"lt-bulb");
    bullet.style.setProperty("--flash",i);
  });
  g.setAttribute("class","lt-beacon-"+type);
}
