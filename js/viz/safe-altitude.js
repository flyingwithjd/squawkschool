// Airplane examples in cruise. The distance to the closest point on
// the boat is a straight line, so keep both axes at the same scale.
import {chips,slider} from "./base.js?v=ca0d48736e";
import {weatherWindow} from "./weather-window.js?v=ca0d48736e";
import {label,box,group,many,path,line,dot,grid,dim,ink,blue,gold,red,bg} from "./plot.js?v=ca0d48736e";
import {aircraft,halo,hangar,pine,shadow,edge,steel,ridges} from "./drafting.js?v=ca0d48736e";

const feet=x=>Math.round(x).toLocaleString("en-US")+" ft";
const examples={
  town:{name:"Town",lo:3050,hi:4050,start:3350,datum:"MSL",step:50,
    ref:"The highest obstacle within 2,000 ft horizontally has a top elevation of 2,650 ft MSL. Add 1,000 ft for a floor of 3,650 ft MSL."},
  land:{name:"Other land",lo:2050,hi:2850,start:2300,datum:"MSL",step:50,
    ref:"Here the area is neither congested nor sparsely populated. The surface is at 1,850 ft MSL. Add 500 ft for a floor of 2,350 ft MSL."},
  boat:{name:"Open water",lo:200,hi:700,start:300,datum:"above boat",step:25,
    ref:"Over open water the 500 ft limit applies in every direction from each person, vessel, vehicle or structure. Measure from the dot to the nearest point on the boat."}
};
export function altitudeCheck(key,h,across=300){
  const water=key==="boat",town=key==="town";
  const separation=water?Math.hypot(across,h):h-(town?2650:1850);
  const minimum=town?1000:500;
  // Compare squared distances for the exact boundary. Do not turn an
  // actual shortfall into a pass by rounding feet on the face of the plot.
  const equal=water?across*across+h*h===minimum*minimum:separation===minimum;
  const delta=equal?0:separation-minimum;
  const excess=delta<1?"Less than 1 ft":feet(Math.floor(delta));
  return {separation,delta,verdict:equal?"Exactly at this limit":delta>0?
    excess+(water?" beyond this limit":" above this minimum"):feet(Math.ceil(-delta))+" short of this minimum"};
}
function buildings(){
  return many(17,i=>{
    const ht=11+i*27%32,x=1+22*i,y=192-ht;
    return box(x,y,20,ht,"#182c41",edge,1)+line(x+2,y-2,x+13,y-2,steel,2)+
      many(Math.floor((ht-2)/7),j=>many(3,k=>box(x+3+k*5,y+4+j*7,3,3,(i+j*k)%3?edge:"#c3aa79","none",0)));
  })+
    group(path("M-9 0L-1 -45H1L9 0M-6 -16L4 -29M6 -16L-4 -29M-9 0L6 -17M9 0L-6 -17M0 -45V-56",dim,1.5)+
      path("M-6 -11H6M-4 -30H4M-3 -40H3",red,2)+halo(0,-56,13,red)+dot(0,-56,2,red),280,192);
}
function landScene(town,h){
  const y=192-(h-1850)*(town ? .07 : .15), y0=town?136:192, floor=town?66:117;
  return `<g opacity=".64">${ridges(192,town?35:43)}</g>`+(town?buildings():
    many(11,j=>pine(6+j*8,192,.5+(j*19%7)*.07))+hangar(107,192,1.18)+
    hangar(152,192,1.08)+many(5,j=>pine(323+8*j,192,.8)))+
    line(0,192,360,192,dim,1.3)+
    (town?path("M40 14H320M40 9V20M320 9V20M180 8V20",steel,1)+
      many(2,i=>box(65+i*140,3,90,20,shadow)+label(110+i*140,18,"2,000 ft",ink))+
      path("M46 11L40 14L46 17M314 11L320 14L314 17",dim,1.4)+line(180,20,180,y,steel,1,"3 4")+
      line(224,136,280,136,dim,1,"4 2")+
      box(8,125,173,23,shadow)+label(94,141,"Top 2,650 ft MSL",ink):
      box(8,9,124,50,shadow)+label(70,27,"Surface",dim)+label(70,50,"1,850 ft MSL",ink))+
    box(0,floor,360,y0-floor,"#c7635516","none",0)+
    line(0,floor,360,floor,gold,1.5,"6 4")+
    box(10,floor-11,94,22,bg)+label(57,floor+5,town?"3,650 ft":"2,350 ft",gold)+
    line(224,y,224,y0,blue,1.4)+line(217,y,231,y,blue,1.6)+line(217,y0,231,y0,blue,1.6)+
    box(235,(y+y0)/2-13,88,21,shadow)+label(279,(y+y0)/2+3,feet(h-(town?2650:1850)),blue)+
    aircraft(180,y,87)+dot(180,y,3,gold,bg);
}
function waterScene(h,across){
  // No deck, rail or antenna may project past this cabin corner
  // toward the aircraft. The two axes use the same footprint in feet.
  const x=248,y=169,px=x-across*.19,py=y-h*.19;
  const circle=dot(x,y,500*.19,"#bf7b4217",gold,1.25);
  return box(0,190,360,11,"#163851","none",0)+many(42,i=>{
      const u=(i*37)%349,v=192+(i*53)%9;
      return line(u,v,u+(i%4)*3+2,v,i%3?edge:steel,.8);
    })+circle+
    path("M248 169H276L282 179H308Q304 186 299 190H252L248 180Z",ink,1.2,"#314964")+
    path("M251 171H262V177H251ZM265 171H275L279 177H265Z",steel,.65,shadow)+
    path("M248 180L283 181L308 179M251 186H300",blue,1.25)+
    many(4,i=>dot(255+i*9,183,1.45,shadow,steel,.55))+
    line(289,179,289,174,steel,.8)+path("M287 178V174H302V179M295 174V179",dim,.78)+
    path("M250 191H300L287 194H255Z","#446784",.55,"#344b60")+
    box(289,50,68,22,shadow)+label(323,66,"500 ft",gold)+line(314,72,300,90,gold,1.4)+
    line(px,y,x,y,dim,1.25,"3 3")+line(px,y,px,py,blue,1.3,"4 3")+
    (across>=75?path(`M${px} 161h8v8`,steel,1):"")+
    line(px,py,x,y,blue,2)+dot(x,y,3,blue,bg)+
    line(126,183,px,183,edge,1,"2 3")+
    (across?path(`M${px} 180v6m0 -3H${x}m0 -3v6`,steel,1):"")+
    box(8,170,122,22,shadow)+label(69,186,across?feet(across)+" across":"Overhead",ink,"middle",14)+
    line(116,(y+py)/2,px-4,(y+py)/2,edge,1,"2 3")+
    box(14,(y+py)/2-11,104,22,shadow)+label(66,(y+py)/2+5,feet(h)+" up",blue)+
    aircraft(px,py,80)+dot(px,py,3,gold,bg);
}
export function mount(host,{draft={}}={}){
  let key=draft.area??"town";
  const {F,draw}=weatherWindow(host,"safe-altitude","Measure the gap",237,"§91.119");
  chips(F.ctrl,Object.entries(examples).map(([k,s])=>[k,s.name]),key,k=>{
    key=k;
    const {lo,hi,start,step}=examples[k];
    Object.assign(height.input,{min:lo,max:hi,step});
    height.set(start);
  },{label:"Area below"});
  const {lo,hi,start,step}=examples[key];
  const height=slider(F.ctrl,{label:"Height",min:lo,max:hi,value:draft.height??start,step,
    fmt:v=>feet(v),oninput:render});
  const lateral=slider(F.ctrl,{label:"Side distance",min:0,max:600,value:draft.across??300,step:25,
    fmt:feet,oninput:render});
  function render(){
    const h=height.value, {name,datum,ref}=examples[key];
    const water=key==="boat",across=lateral.value;
    lateral.el.hidden=!water;
    draft.area=key;draft.height=h;draft.across=across;
    const {separation,verdict}=altitudeCheck(key,h,across);
    const reading=feet(h)+" "+datum;
    const kind=water?"To boat":key==="town"?"Clearance":"AGL";
    const art=grid(0,0,360,196,12,7)+(water?waterScene(h,across):landScene(key==="town",h))+
      box(0,201,360,36,bg,"none",0)+label(12,224,reading,ink,"start",14)+
      label(348,224,kind+" "+feet(separation),blue,"end",14);
    const aside=water?feet(across)+" to the side. ":"";
    const explain=water?ref+" Set 300 ft to the side and 400 ft up. Now set side distance to zero. What changed?":ref;
    draw(art,name+". "+reading+". "+aside+kind+" "+feet(separation)+". "+verdict+". "+ref,
      verdict,explain,"The airplane is enlarged. This cruise example checks one limit. Leave room for engine failure, obstacles, people, airspace and other rules.");
  }
  render();
  return F;
}
