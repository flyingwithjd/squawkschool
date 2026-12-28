// A controlled comparison. Keep the air mass, true airspeed, leg length
// and fuel flow fixed so a change of track is the only difference between legs.
import {frame, chips, row} from "./base.js?v=ca0d48736e";
import {s} from "../core/util.js?v=ca0d48736e";
import {bearing, windTriangle} from "./wind-math.js?v=ca0d48736e";
import {overhead, edge, shadow, steel, bracket} from "./drafting.js?v=ca0d48736e";
import {line, path, dot, arrow, label, box, group, grid, many, dim, ink, blue, gold, muted} from "./plot.js?v=ca0d48736e";

const distance=30, speed=20, tas=110, flow=8.5, north=0, east=90;
export function leg(course, from){
  const {heading,gs,head,cross}=windTriangle(course,from,speed,tas);
  const minutes=60*distance/gs;
  return {heading,gs,cross,minutes,fuel:minutes*flow/60,
    effect:cross ? "crosswind" : head>0 ? "headwind" : "tailwind"};
}

// North-up practice chart. Equal lengths on the map are equal distances.
const fixX=125, fixY=116, length=93;
const terrain=grid(0,0,360,232,12,8)+
  many(6,i=>group(path("M-24 107C24 147 20 63 50 63S38 27 97 -9",i===2?"#355555":"#203d42",.95),i*5,i*6))+
  many(6,i=>group(path("M188 242C163 210 224 209 265 184S310 213 378 131",i===3?"#355555":"#203d42",.95),i*4,i*5))+
  path("M-5 176C38 177 58 131 102 143S120 121 125 116C151 113 168 123 202 94S246 83 242 -5","#244c6e",4)+
  path("M-5 176C38 177 58 131 102 143S120 121 125 116C151 113 168 123 202 94S246 83 242 -5","#508bb2",1)+
  path("M98 133Q110 126 105 113L117 103L130 105Q157 86 152 105L141 118L124 127L114 123Z","#45789a",1,"#1d4463")+
  path("M-5 194L58 202L125 209L202 192L272 223M62 232L65 197L36 107L95 44L104 -2M196 206L219 116L212 95L244 -2","#625743",1.25)+
  many(4,i=>many(3,j=>box(202+i*7,122+j*5,5,3,"#67553b","none",0)))+
  dot(27,27,16,shadow,edge)+label(27,33,"N",ink,"middle",15)+
  path("M22 13L27 4L32 13L27 11Z",ink,1,ink)+
  box(251,8,101,84,shadow,edge,7)+label(301,27,"Wind 20 kt",blue,"middle",14)+
  line(125,209,125,116,ink,2.1,"6 4")+
  dot(125,209,5,shadow,ink,1.8)+dot(fixX,fixY,5,shadow,ink,1.8)+
  label(111,214,"Town",ink,"end",15)+label(94,121,"Lake",ink,"end",15);

const airport=(x,y,active)=>{
  const color=active?gold:muted;
  return dot(x,y,9,shadow,color,1.8)+line(x-4,y+6,x+4,y-6,color,3)+
    (active?bracket(x-14,y-14,28,28,4,gold):"");
};
const windNames=["north","east","south","west"];
function drawChart(from,course,a,b){
  const turn=course===east, wind=windNames[from/90];
  const pathTo=(direction,isActive)=>group(
    line(0,-6,0,-81,isActive?gold:muted,isActive?2.4:1.3,isActive?"":"3 5"),fixX,fixY,direction);
  const position=turn?[fixX+length/2,fixY]:[fixX,fixY-length/2];
  return terrain+
    group(arrow(0,-14,0,14,blue,2.4,7),301,49,from)+
    label(301,82,"From "+wind,blue,"middle",14)+
    pathTo(north,!turn)+pathTo(east,turn)+
    airport(125,23,!turn)+label(145,28,"North",turn?dim:gold,"start",15)+
    airport(218,116,turn)+label(238,121,"East",turn?gold:dim,"start",15)+
    dot(125,163,17,shadow+"e6")+overhead(125,163,58,a.heading)+
    dot(...position,18,shadow+"e6")+overhead(...position,58,b.heading)+
    label(95,168,bearing(a.heading),ink,"end",15)+
    (turn?label(172,157,bearing(b.heading),gold,"middle",15):label(95,74,bearing(b.heading),gold,"end",15));
}
function comparison(a,b){
  return box(6,229,348,95,shadow,edge,6)+
    [["30 NM",17],["Groundspeed",166],["Time",253],["Fuel",342]].map(([t,x],i)=>label(x,249,t,dim,i?"end":"start",14)).join("")+
    [a,b].map(({gs,minutes,fuel},i)=>{
      const y=i?306:274,c=i?gold:ink;
      return label(17,y,i?"Next":"Last",c,"start",15)+label(166,y,Math.round(gs)+" kt",c,"end",16)+
        label(253,y,minutes.toFixed(1)+" min",c,"end",15)+label(342,y,fuel.toFixed(2)+" gal",c,"end",15)+
        line(17,y+8,342,y+8,edge,2.5)+line(17,y+8,17+325*minutes/20,y+8,c,2.5);
    }).join("");
}
export function mount(host,{initial}={}){
  const f=frame(host,{cls:"wx-view leg-wind capin",heading:true,corners:{tl:"At the lake",tr:"30 NM per leg"}});
  f.stage.style.aspectRatio="360 / 330";
  const chart=s("svg",{class:"full",role:"img",viewBox:"0 0 360 330"},f.stage);
  let from=initial?.from??north,course=initial?.course??north;
  chips(f.ctrl,[["0","Keep north"],["90","Turn east"]],String(course),v=>{course=Number(v);draw()},{label:"Next course"});
  chips(row(f.ctrl,"Wind from"),[["0","N"],["90","E"],["180","S"],["270","W"]],String(from),v=>{from=Number(v);draw()},{label:"Wind from"});
  function draw(){
    const a=leg(north,from),b=leg(course,from);
    const delta=b.minutes-a.minutes;
    const result=course===north?"Same course, same groundspeed":delta>0?"Allow "+delta.toFixed(1)+" more minutes":"Save "+(-delta).toFixed(1)+" minutes";
    const route=course===north?"north":"east";
    const action=course===north
      ?"You reached the lake with a "+a.effect+". Keep going north and the same estimate works. What happens if you turn east?"
      :"Your "+a.effect+" becomes a "+b.effect+". "+(b.cross?"Point the nose toward the wind at "+bearing(b.heading)+" true to track east. ":"The wind now blows straight along your route. ")+
        "You’ll burn about "+Math.abs(b.fuel-a.fuel).toFixed(1)+" gal "+(delta>0?"more":"less")+" on the next leg.";
    chart.innerHTML=drawChart(from,course,a,b)+comparison(a,b);
    chart.setAttribute("aria-label","Wind from the "+windNames[from/90]+" at 20 knots. North to the lake, heading "+bearing(a.heading)+", "+Math.round(a.gs)+" knots over the ground, "+a.minutes.toFixed(1)+" minutes, "+a.fuel.toFixed(2)+" gallons. Next, fly "+route+" at heading "+bearing(b.heading)+", "+Math.round(b.gs)+" knots over the ground, "+b.minutes.toFixed(1)+" minutes, "+b.fuel.toFixed(2)+" gallons.");
    f.caption("Next 30 NM · "+b.effect,result);
    f.explain("<p>"+action+"</p><p class='assumptions'>Both legs use 110 kt true airspeed and 8.5 gal/h. Numbers beside the airplanes are true headings. The bars compare flight time.</p>");
  }
  draw();
  return f;
}
