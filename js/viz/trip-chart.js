import { chartTilt } from "../core/trips/brief.js?v=826de2cfe4";
import { ink, dim, gold, blue, green, red, bg, rad, line, box, path, dot, group, plane, many, label, grid } from "./plot.js?v=826de2cfe4";
import { steel, metal, edge, shadow, halo } from "./drafting.js?v=826de2cfe4";
import { mapBackground, runwayIcon, compassNorth, road, river, town, hills, lake } from "./map-ink.js?v=826de2cfe4";

// A local tangent plane in nautical miles. The display and problem use
// the same distances, so a pilotage estimate works on every new layout.
export function geometry(r) {
  const {layout:n,first,second,alternate}=r;
  const east=n%2?-1:1, across=n%3===1?-1:1;
  const degree=chartTilt(n), a=rad(degree);
  const scale=Math.min(260/(first+second),94/alternate);
  const mid=across===1?77:150;
  const point=(along,out=0)=>{
    const x=(along-(first+second)/2)*scale,y=out*scale*across;
    return [180+east*(x*Math.cos(a)-y*Math.sin(a)),mid+x*Math.sin(a)+y*Math.cos(a)];
  };
  return {home:point(0),gate:point(first),dest:point(first+second),alt:point(first,alternate),
    degree,east,across,scale,point};
}
const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const type=(x,y,t,c=ink,z=14)=>`<g style="paint-order:stroke;stroke:#0a1623;stroke-width:4px;stroke-linejoin:round">${label(x,y,t,c,"middle",z)}</g>`;
function underlay(n) {
  const m=n%3;
  return box(0,0,360,228,"#101e2d")+grid(0,0,360,228,12,8)+
    mapBackground(n)+group(m===0?hills(260,164,.57,12)+river("M0 206L45 194Q64 188 65 174T125 165Q143 168 159 130",2):
    m===1?lake(253,103,1.2,39)+town(291,132,.72,8)+hills(0,35,.8,-30)+
      road("M-8 85L23 56 94 90 117 94 128 132 170 131 230 140 291 132 361 155"):
      town(105,93,.55,-24)+lake(254,176,1.44,-16)+hills(90,217,.53,50)+
      river("M267 -8Q236 35 265 61T253 116C228 145 253 153 254 173",4),0,0)+
    box(0,0,360,228,"#07121e33");
}


// Put the landscape evidence on the same line as the actual course.
// Transform a route-local x/y pair to the chart. Positive x goes toward
// the destination, positive y toward the alternate. Labels stay upright.
function features(r,g,where) {
  if(!r.bridge&&!r.rim)return "";
  const {degree,east,across,scale,gate:[x,y]}=g;
  const a=rad(degree);
  const transform=body=>`<g transform="matrix(${east*Math.cos(a)} ${Math.sin(a)} ${-east*across*Math.sin(a)} ${across*Math.cos(a)} ${x} ${y})">${body}</g>`;
  if(r.rim) {
    const b=scale*6;
    const region=path(`M${b} -51H${scale*r.second+12}V51H${b}Z`,blue,1.3,"#5582ff1c");
    const hazard=where.released?"":dot(scale*(r.rim+5),0,5*scale,"#ff6b5044",red,1.65);
    return transform(region+hazard);
  }
  const rail=across*17;
  return transform(
    river(`M-17 -260Q18 -91 0 -36T1 0T2 25Q-6 40 3 60T-7 216`,8)+
    road("M-300 -30L-62 0H64L240 -33",3)+
    line(-18,rail,164,rail,steel,1.65)+
    many(25,i=>line(-17+i*7,rail-2,-17+i*7,rail+2,steel,.8))+
    path(`M-9 ${rail-3}h22v6h-22Z`,metal,1,shadow)+
    dot(27,-across*13,2.7,shadow,metal,.9)+dot(34,-across*13,2.7,shadow,metal,.9)
  );
}


export function routeImage(r,where) {
  const g=geometry(r),{home,gate,dest,alt,across,scale}=g;
  const active=where.position||"home";
  const to=where.headingTo||(active==="home"?"gate":"dest");
  const leg=(a,b,n,c,offset=false)=>{
    const [x,y]=between(a,b,.5);
    return line(...a,...b,shadow,4)+line(...a,...b,c,1.8,c===gold?"6 3":"4 3")+
      type(x+(offset?(x>180?-28:28):0),y+(offset?4:17*across+4),n+" NM",c,12);
  };
  const nm=scale*10;
  const key=group(path(`M0 0V5H${nm}V0`,dim,1.4)+type(nm/2,-6,"10 NM",dim,12),36-nm/2,across>0?203:31);
  const chosen=where.headingTo || (active==="alt"||active==="dest"||where.returned?active:null);
  const focusPt=g[active], [x,y]=focusPt;
  const hdg=where.heading??Math.atan2(g[to][0]-x,y-g[to][1])*180/Math.PI;
  const tag=(pt,t,c,onAlt=false)=>{
    const [x,y]=pt;
    const yt=onAlt ? y+26*across : y-25*across;
    return type(x,Math.min(218,Math.max(17,yt+4)),t,c);
  };
  const now=active==="gate"&&where.phase!=="Parked";
  const marker=now?plane(x,y,hdg,.82,gold):dot(x,y,3,gold);
  const checkpoint=path(`M${gate[0]} ${gate[1]-8}l8 8 -8 8 -8 -8Z`,ink,1.6,shadow);
  const map=underlay(r.layout)+features(r,g,where)+
    compassNorth(328,across>0?185:31,.96)+key+
    leg(home,gate,r.first,chosen==="home"||!chosen?gold:dim)+
    leg(gate,dest,r.second,!chosen||chosen==="dest"?gold:dim)+
    leg(gate,alt,r.alternate,chosen==="alt"?gold:blue,true)+
    runwayIcon(...home,90,ink,8)+runwayIcon(...dest,42,ink,8)+runwayIcon(...alt,13,ink,8)+checkpoint+
    tag(home,r.home,active==="home"?gold:ink)+tag(gate,r.gate,active==="gate"&&!where.unconfirmed?gold:ink)+
    tag(dest,r.dest,active==="dest"?gold:ink)+tag(alt,r.alt,active==="alt"?gold:blue,true)+
    (where.unconfirmed?"":dot(x,y,15,"#ffce6e1c",gold,1)+halo(x,y,11)+marker);
  return map;
}
export function routeCaption(r,where={}) {
  const extra=r.bridge?" The divided highway, silos and rail bridge mark "+r.gate+".":r.rim?" The blue area is the Bravo shelf. "+(where.released?"The red restriction has been canceled.":"The red circle marks the TFR. Check its times."):"";
  return `${r.home} to ${r.gate} is ${r.first} NM, then ${r.second} NM to ${r.dest}. ${r.alt} is ${r.alternate} NM from ${r.gate}.`+extra;
}
