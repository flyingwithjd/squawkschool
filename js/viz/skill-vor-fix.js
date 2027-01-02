// Two-station VOR cross-fix and an outbound radial intercept.
import { ink, dim, muted, gold, blue, green, red, bg, rad, deg, many, poly, line, path, box, dot, label, arrow, plane, choice, range, trial } from "./plot.js?v=026efb1c50";

const MAG="#f08cf0";
const f1=v=>+v.toFixed(1);
const go=([x,y],d,r)=>[f1(x+r*Math.sin(rad(d))),f1(y-r*Math.cos(rad(d)))];
const brg=([x,y],[a,b])=>(Math.atan2(a-x,y-b)*180/Math.PI+360)%360;
const len=([x,y],[a,b])=>Math.hypot(a-x,b-y);
const seg=(p,q,c,w,d)=>line(p[0],p[1],q[0],q[1],c,w,d);
function meet(p,a,q,b){
  const u=[Math.sin(rad(a)),-Math.cos(rad(a))],v=[Math.sin(rad(b)),-Math.cos(rad(b))];
  const den=u[0]*v[1]-u[1]*v[0];
  const t=((q[0]-p[0])*v[1]-(q[1]-p[1])*v[0])/den;
  return [f1(p[0]+u[0]*t),f1(p[1]+u[1]*t)];
}
const vor=([x,y],c=blue)=>dot(x,y,17,"none",muted,1)+many(12,i=>seg(go([x,y],i*30,13),go([x,y],i*30,17),muted,1))+
  path(poly(Array.from({length:6},(_,i)=>go([x,y],i*60+30,7)))+"Z",c,2,bg)+dot(x,y,2,c);
const frame=()=>box(4,56,352,218,"#0f1c2a","#2c4258",6);
const strip=cells=>{const w=352/cells.length;return box(4,4,352,46,"#13202f","#2c4258",6)+cells.map(([k,v,c],i)=>
  label(4+w*(i+.5),22,k,dim,"middle",13)+label(4+w*(i+.5),42,v,c||ink,"middle",15)).join("");};
const clip=g=>`<svg x="5" y="57" width="350" height="216" viewBox="5 57 350 216" overflow="hidden">${g}</svg>`;

// Cross-fix. 5 px per NM. The fix sits 24 NM from ASH on the 060° radial.
const K=5, FIX=[190,125], RA=60, ASH=go(FIX,RA+180,24*K), ERR=4;

function fixScene(cross){
  const rb=(RA-cross+360)%360, BIR=go(FIX,rb+180,24*K);
  const quad=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>meet(ASH,RA+i*ERR,BIR,rb+j*ERR));
  const span=Math.max(len(quad[0],quad[2]),len(quad[1],quad[3]))/K;
  const wedge=(p,r,c)=>path(poly([p,go(p,r-ERR,420),go(p,r+ERR,420)])+"Z","none",0,c+"1c");
  const rays=(p,r,c)=>wedge(p,r,c)+seg(p,go(p,r,420),c,2);
  const art=strip([["ASH",deg(RA),blue],["BIRCH",deg(rb),green],["CROSS",cross+"°"],["SPREAD",Math.round(span)+" NM",gold]])+frame()+
    clip(rays(ASH,RA,blue)+rays(BIR,rb,green)+path(poly(quad)+"Z",gold,1.5,gold+"66")+vor(ASH,blue)+vor(BIR,green)+dot(...FIX,3.5,ink))+
    label(ASH[0]-22,ASH[1]-14,"ASH",blue,"middle",13)+
    label(BIR[0]+24,BIR[1]+5,"BIRCH",green,"start",13)+label(20,78,"N↑",dim,"start",13);
  const good=cross>=60, fair=cross>=40;
  return {art,
    desc:`ASH radial ${deg(RA)} crosses BIRCH radial ${deg(rb)} at ${cross}°. With ${ERR}° of error either way on each radial, the possible positions span about ${Math.round(span)} NM.`,
    title:good?"A tight fix":fair?"A usable but stretched fix":"A weak fix",
    why:`Each station is 24 NM away and each radial may be off by ${ERR}°. ${good?"Near a right angle, that error stays in a small patch.":"At this shallow angle the same error stretches along the radials. Pick a second station whose radial crosses closer to 90°."}`};
}

// Intercept. 6 px per NM. Outbound on the 090° radial from 20 NM out, 20° off course.
const I=6, STN=[40,110], OFF=20, R0=20, GS=120, WANT=90, ON=WANT+OFF;
function interceptScene(ang){
  const start=go(STN,ON,R0*I), across=R0*Math.sin(rad(OFF)), along=R0*Math.cos(rad(OFF));
  const hdg=WANT-ang;
  const run=ang?across/Math.tan(rad(ang)):Infinity, out=along+run, fly=ang?across/Math.sin(rad(ang)):Infinity;
  const end=go(STN,WANT,Math.min(out,200)*I);
  const art=strip([["ON",deg(ON),blue],["WANT",deg(WANT),MAG],["HDG",deg(hdg),gold],["JOIN",ang?Math.round(out)+" NM":"none"]])+frame()+
    clip(seg(STN,go(STN,WANT,400),MAG,2.5)+seg(STN,go(STN,ON,400),blue,1.5,"5 4")+
      seg(start,ang?end:go(start,WANT,400),gold,2,"6 4")+(ang&&out<52?dot(...end,5,bg,gold,2.5):"")+vor(STN,blue))+
    plane(...start,hdg,.62,gold)+label(STN[0],STN[1]+34,"VOR",blue,"middle",13)+label(340,100,deg(WANT),MAG,"end",13)+
    label(20,260,ang?Math.round(fly/GS*60)+" min to join":"Parallel",gold,"start",14);
  let title,why;
  const base=`You’re ${OFF}° off course, about ${Math.round(across)} NM south of the 090° radial. `;
  if(!ang){title="You’ll never reach the radial";why=base+"Flying parallel to the course keeps the same gap.";}
  else if(ang<=OFF){title="Too shallow";why=base+`The PHAK calls for more than the ${OFF}° you’re off. You’d join about ${Math.round(out)} NM from the station.`;}
  else if(ang<=60){title=ang===40?"The handbook starting point":"A workable intercept";why=base+(ang===40?`Doubling the ${OFF}° difference gives a 40° intercept. `:"")+`Hold ${deg(hdg)} and start turning to 090° just before the needle centers.`;}
  else{title="A steep intercept";why=base+`You reach the radial quickly, but the needle will move fast. Lead the turn early or you’ll fly through the course.`;}
  return {art,title,why,desc:`On the 110° radial 20 NM out, intercepting the 090° radial outbound. Heading ${deg(hdg)}, intercept angle ${ang}°. ${ang?`Joins about ${Math.round(out)} NM from the station after ${Math.round(fly/GS*60)} minutes.`:"Never joins."}`};
}

// Practice art.
function pair(a,b,c,d,marks){
  // Stations a and c with radials b and d; marks are candidate points.
  const rays=(p,r,col)=>seg(p,go(p,r,420),col,2);
  return frame()+clip(rays(a,b,blue)+rays(c,d,green)+vor(a,blue)+vor(c,green))+
    marks.map(([t,p,dx,dy])=>dot(...p,5,gold)+label(p[0]+dx,p[1]+dy,t,gold,"middle",15)).join("");
}
function nav(one,two){return strip([["NAV 1",one,blue],["NAV 2",two,green]]);}
function interceptArt(on,want,inbound){
  const S=[180,inbound?92:240], p=go(S,on,120);
  return strip([["YOU ARE ON",deg(on),blue],["INTERCEPT",deg(want),MAG],[inbound?"INBOUND":"OUTBOUND",deg(inbound?(want+180)%360:want)]])+frame()+
    clip(seg(S,go(S,want,300),MAG,2.5)+seg(S,go(S,on,300),blue,1.5,"5 4")+vor(S,blue))+dot(...p,6,gold);
}
const cases=[
  ()=>{const a=[60,230],c=[300,230],x=meet(a,50,c,320),m1=go(a,50,len(a,x)*.5),m2=go(c,320,len(c,x)*.55);
    return trial(nav("050° FROM","320° FROM")+pair(a,50,c,320,[["A",m1,20,18],["B",x,0,-16],["C",m2,-20,18]]),
      "Two radials cross. Point A is on the first radial only, B at the crossing, C on the second only.",
      "Both needles are centered. Which point is your position?","Point B",
      "Each centered needle puts you somewhere on one radial. Only the crossing lies on both.",
      ["Point A","A is on the 050° radial but off the 320° radial, so NAV 2 wouldn’t be centered."],
      ["Point C","C is on the 320° radial but off the 050° radial, so NAV 1 wouldn’t be centered."]);},
  ()=>trial(nav("240° TO","100° FROM")+frame()+vor([180,170],blue)+label(180,215,"Which line do you draw?",ink,"middle",14),
    "NAV 1 centered on 240° TO. NAV 2 centered on 100° FROM.",
    "Which radial do you draw outward from the NAV 1 station?","060°",
    "A centered TO course points at the station. Add or subtract 180° to get the radial: 240 − 180 = 060.",
    ["240°","Drawing 240° outward puts you on the opposite side of the station."],
    ["150°","That’s a 90° shift. The reciprocal is 180° away."]),
  ()=>trial(strip([["YOUR RADIAL","090°",blue],["CHOOSE","second VOR",green]])+frame()+clip(seg([50,165],go([50,165],90,400),blue,2)+vor([50,165],blue))+dot(230,165,6,gold),
    "You’re on the 090° radial. Three other stations are about equally far away.",
    "Stations are equally distant. Which second radial gives the best fix?","355°",
    "355° crosses 090° at 85°, close to a right angle, which keeps errors small.",
    ["110°","That crosses at only 20°, so a small error smears the fix along the radials."],
    ["285°","285° and 090° are nearly opposite directions. They cross at 15°."]),
  ()=>trial(interceptArt(340,360,false),"You’re on the 340° radial and want to intercept the 360° radial outbound.",
    "Using a 40° intercept, which heading do you fly?","040°",
    "You’re west of the 360° radial, so turn 40° right of the outbound course.",
    ["320°","320° heads farther west, away from the radial."],
    ["060°","That adds the 20° difference on top of the 40°. Apply the intercept angle to the 360° course alone."]),
  ()=>trial(interceptArt(200,180,true),"You’re on the 200° radial and want to intercept the 180° radial inbound.",
    "What course do you set, and which way is the intercept?","360° TO, heading 040°",
    "Inbound on the 180° radial is a 360° course. From the west side you angle right, here 40°.",
    ["180° FROM, heading 140°","180° is the outbound course. To fly toward the station, set the reciprocal."],
    ["360° TO, heading 320°","320° turns away from the radial, which lies east of you."]),
  ()=>trial(strip([["OFF COURSE","15°",blue],["DISTANCE","40 NM"]])+frame()+clip(seg([60,220],go([60,220],90,400),MAG,2.5)+seg([60,220],go([60,220],75,400),blue,1.5,"5 4")+vor([60,220],blue))+dot(...go([60,220],75,220),6,gold),
    "You’re 15° off the desired radial, 40 NM from the station.",
    "About how far are you from that radial?","10 NM",
    "One degree is about 1 NM wide at 60 NM. 15 × 40 ÷ 60 = 10 NM.",
    ["15 NM","That would be true at 60 NM. Closer in, each degree is narrower."],
    ["22 NM","That flips the ratio. Multiply degrees by distance, then divide by 60: 600 ÷ 60 = 10."]),
];

export default {
  name:"VOR cross-fix and intercept",
  source:"PHAK 16 · IFH 9 · Example stations, ±4° error, no wind, 120 kt.",
  height:278,
  controls:[
    choice("mode","Task",["Cross-fix","Intercept"]),
    {...range("cross","Crossing angle",20,90,5,90,v=>v+"°"),hide:v=>v.mode===1},
    {...range("ang","Intercept angle",0,90,10,40,v=>v+"°"),hide:v=>v.mode===0},
  ],
  scene:({mode,cross,ang})=>mode?interceptScene(ang):fixScene(cross),
  check:n=>cases[n%cases.length](),
};
