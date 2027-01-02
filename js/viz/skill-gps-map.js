// A north-up GPS moving map. Positions are nautical miles east and north.
import { ink, dim, muted, gold, blue, green, red, bg, rad, deg, line, path, box, dot, label, arrow, plane, choice, range, trial } from "./plot.js?v=026efb1c50";

const MAG="#f08cf0", K=10, X=e=>20+e*K, Y=n=>262-n*K;
const HOME=[0,12], BEND=[16,12], MILL=[30,2], ZONE=[13,1,21.5,7];
const FIELDS=[["PINE",4,3,"2,100 ft"],["ELM",13,18.5,"5,000 ft"],["MILL",30,2,"4,200 ft"]];
const brg=([a,b],[c,d])=>Math.round((Math.atan2(c-a,d-b)*180/Math.PI+360)%360)%360;
const dist=([a,b],[c,d])=>Math.hypot(c-a,d-b);
const nm=v=>v.toFixed(1);
const seg=(p,q,c,w,d)=>line(X(p[0]),Y(p[1]),X(q[0]),Y(q[1]),c,w,d);
const ahead=([e,n],t,r)=>[e+r*Math.sin(rad(t)),n+r*Math.cos(rad(t))];
const crosses=(p,q)=>{for(let i=0;i<=100;i++){const e=p[0]+(q[0]-p[0])*i/100,n=p[1]+(q[1]-p[1])*i/100;
  if(e>=ZONE[0]&&e<=ZONE[2]&&n>=ZONE[1]&&n<=ZONE[3])return true;}return false;};
const xtk=o=>o?`${nm(Math.abs(o))} ${o>0?"R":"L"}`:"0.0";
const sideOf=o=>o>0?"right":"left";

function strip(cells){
  const w=352/cells.length;
  return box(4,4,352,46,"#13202f","#2c4258",6)+cells.map(([k,v,c],i)=>
    label(4+w*(i+.5),22,k,dim,"middle",13)+label(4+w*(i+.5),42,v,c||ink,"middle",15)).join("");
}
const frame=()=>box(4,56,352,218,"#0f1c2a","#2c4258",6);
const wpt=([e,n],c=ink)=>path(`M${X(e)} ${Y(n)-6}l6 10h-12z`,c,1.6,bg);
const apt=([e,n],c=blue)=>dot(X(e),Y(n),6,bg,c,2.2)+line(X(e)-4,Y(n)+4,X(e)+4,Y(n)-4,c,2);
const ship=(p,t,r=4.5)=>arrow(X(p[0]),Y(p[1]),X(ahead(p,t,r)[0]),Y(ahead(p,t,r)[1]),gold,2)+plane(X(p[0]),Y(p[1]),t,.62,gold);

function base(){
  const [a,b,c,d]=ZONE;
  return frame()+box(X(a),Y(d),(c-a)*K,(d-b)*K,"#ff9d8322",red,2)+label(X((a+c)/2),Y(b)-8,"RESTRICTED",red,"middle",13)+
    label(344,83,"N↑",dim,"end",13);
}
function route(active){
  return seg(HOME,BEND,active?MAG:muted,active?3:1.5,active?"":"5 4")+seg(BEND,MILL,active?ink:muted,1.5,active?"":"5 4")+
    wpt(HOME,dim)+wpt(BEND,active?MAG:dim)+apt(MILL,active?blue:MAG)+
    label(X(0)-8,Y(12)-14,"HOME",dim,"start",13)+label(X(16),Y(12)-14,"BEND",active?MAG:dim,"middle",13)+
    label(X(30),Y(2)-14,"MILL",active?blue:MAG,"middle",13);
}

function scene({mode,off,trk}){
  const p=[6,12-off];
  if(mode===0){
    const b=brg(p,BEND), d=dist(p,BEND);
    const art=strip([["DTK",deg(90),MAG],["TRK",deg(trk),gold],["BRG",deg(b),green],["XTK",xtk(off)],["NM",nm(d)]])+base()+route(true)+
      seg(p,BEND,green,1.5,"3 4")+(off?seg([6,12],p,ink,1.5):"")+ship(p,trk)+
      [["course",MAG,""],["track",gold,""],["bearing",green,"3 4"]].map(([t,c,d],i)=>line(16+i*104,78,36+i*104,78,c,2.5,d)+label(42+i*104,83,t,c,"start",13)).join("");
    const turn=trk-90, toward=off?Math.sign(turn)===-Math.sign(off):false;
    let title,why;
    if(!off&&!turn){title="On course and holding it";why="Cross-track is zero and your track matches the desired track. Keep the heading that produces this track.";}
    else if(!off){title=`Drifting ${turn>0?"right":"left"} of course`;why=`You’re on the line now, but your track is ${Math.abs(turn)}° off the desired track. Adjust heading until TRK reads 090°.`;}
    else if(!turn){title=`Parallel, ${nm(Math.abs(off))} NM ${sideOf(off)}`;why=`Matching the desired track holds you ${nm(Math.abs(off))} NM off the line. Turn ${off>0?"left":"right"} past the bearing of ${deg(b)} to rejoin it.`;}
    else if(toward&&Math.abs(turn)>Math.abs(b-90)){title="Closing on the course";why=`Your track crosses the line before BEND. As XTK nears zero, turn until TRK matches DTK at 090°.`;}
    else if(toward){title=trk===b?"Heading straight for BEND":"Closing too slowly";why=trk===b?`Matching TRK to BRG takes you to BEND, but along a new line. To rejoin the planned leg sooner, turn farther ${off>0?"left":"right"}.`:`You won’t reach the line before BEND. Turn past the bearing of ${deg(b)}.`;}
    else{title="Moving farther off course";why=`Cross-track will grow. Turn ${off>0?"left":"right"} toward the magenta line.`;}
    return {art,title,why,desc:`North-up map. Desired track 090° to BEND, track ${deg(trk)}, bearing ${deg(b)}, cross-track ${off?nm(Math.abs(off))+" NM "+sideOf(off):"zero"}, distance ${nm(d)} NM. An active restricted area lies south of the route.`};
  }
  if(mode===1){
    const b=brg(p,MILL), d=dist(p,MILL), hit=crosses(p,MILL);
    const art=strip([["TO","MILL",MAG],["DTK",deg(b),MAG],["TRK",deg(trk),gold],["XTK","0.0"],["NM",nm(d)]])+base()+route(false)+seg(p,MILL,MAG,3)+ship(p,trk);
    return {art,desc:`Direct-To MILL from present position. New desired track ${deg(b)}, cross-track zero, distance ${nm(d)} NM. The line ${hit?"crosses":"clears"} the restricted area.`,
      title:hit?"New course crosses the restricted area":"New course from present position",
      why:`Direct-To drew a fresh ${deg(b)} course from where you are and reset cross-track to zero. ${hit?"It skips BEND, the waypoint that kept you clear of the active restricted area. Cancel it and stay on the planned route.":"Look along the whole line before you follow it."}`};
  }
  const list=FIELDS.map(([id,e,n,r])=>({id,q:[e,n],r,b:brg(p,[e,n]),d:dist(p,[e,n])})).sort((u,v)=>u.d-v.d);
  const top=box(4,4,352,76,"#13202f","#2c4258",6)+list.map((f,i)=>{const y=24+i*23,c=i?ink:gold;
    return label(16,y,f.id,c,"start",14)+label(92,y,deg(f.b),c,"start",14)+label(160,y,nm(f.d)+" NM",c,"start",14)+label(344,y,f.r,c,"end",14);}).join("");
  // Lower the map contents under the taller list.
  const S=([e,n])=>[X(e),266-n*8.6];
  const [px,py]=S(p);
  let art=top+box(4,86,352,188,"#0f1c2a","#2c4258",6)+box(X(ZONE[0]),266-ZONE[3]*8.6,(ZONE[2]-ZONE[0])*K,(ZONE[3]-ZONE[1])*8.6,"#ff9d8322",red,2)+label(X((ZONE[0]+ZONE[2])/2),266-(ZONE[1]+ZONE[3])/2*8.6+5,"RESTRICTED",red,"middle",13);
  for(const f of list){const [x,y]=S(f.q);art+=line(px,py,x,y,f===list[0]?gold:muted,1.5,"4 4");}
  for(const f of list){const [x,y]=S(f.q),c=f===list[0]?gold:blue;
    art+=dot(x,y,6,bg,c,2.2)+line(x-4,y+4,x+4,y-4,c,2)+(f.id==="ELM"?label(x+12,y+5,f.id,c,"start",13):f.id==="PINE"?label(x+12,y+5,f.id,c,"start",13):label(x,y-13,f.id,c,"middle",13));}
  art+=plane(px,py,trk,.62,gold);
  const f=list[0];
  return {art,desc:"Nearest airports: "+list.map(f=>`${f.id}, bearing ${deg(f.b)}, ${nm(f.d)} NM, runway ${f.r}`).join("; ")+".",
    title:`${f.id} is closest at ${nm(f.d)} NM`,
    why:f.id==="PINE"?"The list is sorted by straight-line distance. PINE’s 2,100 ft runway is short, and ELM has 5,000 ft a little farther on. Weigh runway, weather and the route before choosing.":
      f.id==="ELM"?"The list is sorted by straight-line distance. ELM also has the longest runway. Confirm its weather and that it’s open, then use Direct-To.":"The list is sorted by straight-line distance only."};
}

// Practice: a bare readout strip, optionally with a sketch.
function sketch(dtk,trk,off,show={}){
  const o=off*12, cx=180, cy=170;
  let g=box(4,56,352,218,"#0f1c2a","#2c4258",6)+`<g transform="rotate(${dtk-90} ${cx} ${cy})">`+
    line(cx-100,cy,cx+95,cy,MAG,3)+path(`M${cx+95} ${cy-7}l8 7-8 7-8-7z`,MAG,2,bg)+
    (off?line(cx-40,cy,cx-40,cy+o,ink,1.5,"3 3"):"")+
    (show.brg?line(cx-40,cy+o,cx+95,cy,green,1.5,"3 4"):"")+
    arrow(cx-40,cy+o,cx-40+50*Math.cos(rad(trk-dtk)),cy+o+50*Math.sin(rad(trk-dtk)),gold,2)+
    plane(cx-40,cy+o,90+trk-dtk,.62,gold)+`</g>`+label(340,76,"N↑",dim,"end",13);
  return g;
}
const cases=[
  ()=>trial(strip([["DTK","270°",MAG],["TRK","270°",gold],["BRG","279°",green],["XTK","2.0 L"]])+sketch(270,270,-2,{brg:1}),
    "Desired track 270°, track 270°, bearing 279°, cross-track 2.0 NM left.",
    "You hold this track. What happens to the cross-track reading?","It stays at 2.0 NM",
    "A track equal to the desired track runs parallel to the course. Turn right, past 279°, to rejoin it.",
    ["It shrinks to zero","Matching DTK only keeps you from drifting farther. You need a track that angles toward the line."],
    ["It grows steadily","Nothing is carrying you away from the line while TRK equals DTK."]),
  ()=>trial(strip([["DTK","360°",MAG],["TRK","010°",gold],["BRG","360°",green],["XTK","0.0"]])+sketch(360,10,0),
    "Desired track 360°, track 010°, bearing 360°, cross-track zero.",
    "What will the cross-track reading show in a few minutes if nothing changes?","Right of course",
    "A 010° track angles right of a 360° course, so you’ll drift east of the line.",
    ["Left of course","010° is clockwise from 360°, which is to the right when you’re heading north."],
    ["Still zero","Zero cross-track is only this instant. The 10° difference between TRK and DTK will move you off."]),
  ()=>trial(strip([["DTK","180°",MAG],["TRK","180°",gold],["BRG","170°",green],["XTK","?"]])+frame()+label(180,150,"Flying south",dim,"middle",15)+label(180,176,"Position hidden",ink,"middle",14)+plane(180,220,180,.9,gold),
    "Desired track 180°, track 180°, bearing 170°.",
    "Which side of the course are you on?","Right of course",
    "The waypoint bears 10° left of the desired track, so the course line is to your left and you’re to its right.",
    ["Left of course","From the left side, the waypoint would bear to the right of 180°, near 190°."],
    ["On course","On course, bearing equals desired track."]),
  ()=>trial(strip([["DTK","040°",MAG],["TRK","040°",gold],["BRG","052°",green],["XTK","3.0 L"]])+sketch(40,40,-3,{brg:1}),
    "Desired track 040°, track 040°, bearing 052°, cross-track 3.0 NM left.",
    "Which track rejoins the planned course before the waypoint?","070°",
    "To reach the line before the waypoint, turn past the bearing. 070° is 30° right of course and beyond 052°.",
    ["046°","046° closes slowly but falls short of the 052° bearing, so you pass abeam the waypoint still left of course."],
    ["010°","010° turns left, away from a course that lies to your right."]),
  ()=>trial(strip([["DTK","120°",MAG],["TRK","120°",gold],["BRG","108°",green],["XTK","2.5 R"]])+sketch(120,120,2.5,{brg:1}),
    "Desired track 120°, track 120°, bearing 108°, cross-track 2.5 NM right.",
    "You press Direct-To for the same waypoint and confirm. What does the display show now?","DTK 108°, XTK 0.0",
    "Direct-To builds a new course from your present position, so desired track becomes the old bearing and cross-track resets.",
    ["DTK 120°, XTK 0.0","The old course is gone. The new line runs from where you are to the waypoint."],
    ["DTK 108°, XTK 2.5 R","You start exactly on the new line, so cross-track is zero."]),
  ()=>trial(strip([["HDG","250°"],["DTK","240°",MAG],["TRK","240°",gold],["XTK","0.0"]])+sketch(240,240,0),
    "Heading 250°, desired track 240°, track 240°, cross-track zero.",
    "You’re holding the course with the nose 10° right of it. What should you do?","Keep this heading",
    "The heading that makes TRK equal DTK already includes the wind correction.",
    ["Turn left to heading 240°","Putting the nose on 240° would let the wind carry your track left of course."],
    ["Turn right to heading 260°","More correction would push your track right of the course."]),
];

export default {
  name:"GPS moving map",
  source:"IFH 9, 11 · Example route and airports. Distances in NM. XTK L/R is your side of the leg.",
  height:278,
  controls:[
    choice("mode","Function",["Route","Direct-To","Nearest"]),
    range("off","Position off the leg",-3,3,.5,2,v=>v?`${nm(Math.abs(v))} NM ${sideOf(v)}`:"On course"),
    range("trk","Ground track",50,130,5,90,deg),
  ],
  scene,
  check:n=>cases[n%cases.length](),
};
