// The two navigation lessons use the same fictional landscape and chart key.
// Plane coordinates in half nautical miles, east and south. 50 by 40 NM near
// 34° N, so 30' of longitude spans about 25 NM. FAA Chart User's Guide 10–15,
// 23–27, 32–33. This is a training diagram, never current aeronautical data.
import {path,box,dot,line,group,many,poly,label,rad,ink,dim,gold} from "./plot.js?v=ca0d48736e";
import {bracket,shadow,edge,metal} from "./drafting.js?v=ca0d48736e";

export const BLUE="#72c2ff",MAG="#fa89e4";
export const AP={twr:[34,44],soft:[12,14],pine:[14,62],cedar:[84,62],pvt:[88,10]};
export const VOR=[62,58],OBS=[48,30],TALL=[78,32],LAKE=[70,18],RST=[40,4,58,20],CLSD_R=8,VIG_R=9;
export const riverY=x=>22+.38*x+3*Math.sin(.07*x);
export const hwyY=x=>62-.22*x,railX=y=>20+.45*y;
const world=3.6;
export const POS={...AP,clsd:[34,36],vig:[84,71],mef:[31,12],iso:[5,32],
  vor:VOR,obs:OBS,tall:TALL,wpt:LAKE,rst:[49,12],rail:[railX(22),22],
  hwy:[65,hwyY(65)],river:[53,riverY(53)],town:[27,37]};
export const strokeLabel=(x,y,t,c,size=13,a="middle")=>
  `<g stroke="${shadow}" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke fill" font-family="var(--mono)">${label(x,y,t,c,a,size)}</g>`;

function hill(x,y,w,h,angle,detail){
  const levels=detail?9:6;
  return group(many(levels,i=>{
    const a=1-i/(levels+1);
    const ring=Array.from({length:36},(_,j)=>{
      const t=j*Math.PI/18;
      const r=a*(1+.07*Math.sin(t*3)+.075*Math.cos(t*6)+.04*Math.sin(t*5+i*.21));
      return [(r*Math.cos(t)*w).toFixed(1),(r*Math.sin(t)*h).toFixed(1)];
    });
    return path(poly(ring)+"Z","#8d806555",detail?.45:.6,"#ac85441c");
  }),x,y,angle);
}
function settlement(x,y,w){
  const streets=path("M-18 2H19M-14 -4H11M-6 -9V8M1 -8V9M9 -5V5M-12 -5V5",shadow+"9f",1.6);
  return group(path("M-24 -1L-20 -7 -16 -6 -10 -12 4 -12 6 -8 13 -9 14 -4 22 -3 24 1 14 4 13 8 7 7 -1 12 -11 11 -17 6 -22 6Z","#a48e55",1,"#806d36")+streets,x,y,-14,w);
}
const riverPath=poly(Array.from({length:101},(_,x)=>[x*world,(world*riverY(x)).toFixed(2)]));
export function land(detail=false){
  return box(0,0,360,288,"#10282d","none",0)+
    hill(86,86,64,35,-39,detail)+hill(28,272,49,41,12,detail)+hill(331,252,52,72,-14,detail)+
    hill(334,24,70,27,49,detail)+hill(144,38,34,18,32,detail)+
    path("M261 51Q267 65 255 76C247 87 226 82 229 97Q229 107 218 117T188 149M357 12C346 49 347 54 324 65L304 73Q298 89 312 101T331 187M112 124Q98 131 97 156T44 190Q16 199 15 221T0 251","#356681",1.6)+
    path("M225 70L230 62 241 62 244 54 250 51 252 50 264 54 263 59 277 57 275 64 284 67 274 71 265 70 259 78 247 81 249 74 240 74 237 71Z","#5593b4",1,"#164a6d")+
    path(riverPath,"#70b7de",3)+path(riverPath,"#22597d",1.6)+
    (detail?path("M3 29L117 32 157 71 196 58 213 74 237 62M68 288L74 176 50 164 44 49M198 287L188 260 189 183 178 111 182 70 M353 225L296 248 279 215 253 192 236 147 304 113 293 73M55 122L99 176 156 188 170 239L103 287M26 0L59 27 158 12 221 19 291 47 342 38",edge,.65)+
      many(8,i=>path(`M${114+4*i} 96l-23 32 5 7M52 ${226+6*i}l37 -12M238 ${136+5*i}l55 -8`,"#43645d",.53)):"")+
    path("M0 143L96 134 126 147 156 188 191 210 291 220L350 237M96 134L123 63 105 0 M286 288L265 196 267 171 244 157 242 101 261 75M0 37L49 60 101 57 135 49",metal+"65",1)+
    settlement(97,133,1.23)+settlement(234,173,.67)+settlement(37,196,.58)+
    path("M0 223.2L360 144",dim,3.4)+path("M0 223.2L360 144",shadow,1.2)+
    line(72,0,201.6,288,dim,1.25)+many(24,j=>group(line(-3.4,0,3.4,0,dim,.97),railX(j*3.333+1)*world,(j*3.333+1)*world,-24))+
    line(0,144,360,144,"#73929288")+line(180,0,180,288,"#73929288")+
    many(61,i=>line(i*6,144,i*6,i%5?142:140,"#8da4ab8c",.8))+
    many(40,i=>line(180,7.2*i,180+(i%5?2:4),7.2*i,"#8da4ab8c",.8))+
    line(28.8,0,7.2,288,MAG,1.4,detail?"4 3":"8 6");
}
export function airport(key,z=1){
  const c=key==="twr"?BLUE:MAG;
  const fuel=key!=="soft"&&key!=="pvt";
  const ticks=fuel?path("M-14 0H14M0 -14V14",c,2.6):"";
  const ring=dot(0,0,10,fuel?c:"#0e1a26",c,2);
  const runways=fuel?path(key==="twr"?"M-7 5L7 -5M-5 -7L4 6":key==="cedar"?"M-7 -4L7 4":"M-4 7L4 -7",shadow,2):"";
  const star=key==="twr"?path("M0 -22L1.4 -18H5L2 -16 3 -12 0 -14 -3 -12 -2 -16 -5 -18H-1.4Z",c,1.3,shadow):"";
  const privateMark=key==="pvt"?label(0,5,"R",MAG,"middle",14):"";
  return group(ticks+ring+runways+star+privateMark,0,0,0,z);
}
export const waypoint=()=>path("M0 -13Q1 -1 13 0Q1 1 0 13Q-1 1 -13 0Q-1 -1 0 -13Z",ink,1.25,ink)+dot(0,0,5,shadow);
export function obstruction(tall){
  const mast=tall?path("M-6 6Q-1 0 -1 -12H1Q1 0 6 6L0 1Z",BLUE,1,BLUE):
    path("M-5 5L0 -7 5 5",BLUE,2.25);
  const flashes=tall?many(6,i=>group(line(0,-4,0,-7,BLUE,1.4),0,-14,i*42-105)):"";
  return flashes+mast+dot(0,5,1.6,BLUE);
}
export function station(r=32,variation=6){
  const tick=many(72,j=>group(line(0,-r,0,-r+(j%6?j%2?2:4:7),BLUE,j%6?.77:1.62),0,0,5*j));
  return group(dot(0,0,r,"none",BLUE,.9)+tick+path(`M-3 -${r-2}L0 -${r+6} 3 -${r-2}Z`,BLUE,1,BLUE)+
      path("M-4 7H4L8 0 4 -7H-4L-8 0Z",BLUE,1.65,shadow)+dot(0,0,2,BLUE)+
      many(3,i=>group(line(-3,7,3,7,BLUE,3.6),0,0,i*120)),0,0,variation);
}
export function delta(r){
  return `<circle r="${r}" stroke="${BLUE}" fill="none" stroke-dasharray="8 5" stroke-width="1.65"/>`+
    group(`<rect x="-15" y="-11" width="30" height="22" fill="${shadow}" stroke="${BLUE}" stroke-dasharray="5 3"/>`+label(0,5,"30",BLUE,"middle",15),0,-r-12);
}
export function vignette(r){
  return many(8,i=>dot(0,0,r*(1-.037*i),"none",MAG+["aa","94","78","60","48","32","21","13"][i],r*.04));
}
export function mef(a,b){
  return strokeLabel(0,9,a,BLUE,26,"end")+strokeLabel(1,-1,b,BLUE,16,"start");
}
export function selected(x,y,r=19){
  return bracket(x-r,y-r,2*r,2*r,6,gold);
}
