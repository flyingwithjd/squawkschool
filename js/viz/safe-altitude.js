// Airplane examples in cruise. The distance to the closest point on
// the boat is a straight line, so keep both axes at the same scale.
import {chips,slider} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {label,box,group,many,path,line,dot,grid,dim,ink,blue,gold,red,bg} from "./plot.js?v=c7741bf882";
import {aircraft,halo,hangar,pine,shadow,edge,steel} from "./drafting.js?v=c7741bf882";

const feet=x=>Math.round(x).toLocaleString("en-US")+" ft";
const examples={
  town:{name:"Town",lo:3050,hi:4050,start:3350,datum:"MSL",step:50,
    ref:"The highest obstacle within 2,000 ft horizontally has a top elevation of 2,650 ft MSL. Add 1,000 ft for a floor of 3,650 ft MSL."},
  land:{name:"Other land",lo:2050,hi:2850,start:2300,datum:"MSL",step:50,
    ref:"Here the area is neither congested nor sparsely populated. The surface is at 1,850 ft MSL. Add 500 ft for a floor of 2,350 ft MSL."},
  boat:{name:"Open water",lo:200,hi:700,start:300,datum:"above boat",step:25,
    ref:"Over open water keep at least 500 ft from each person, vessel, vehicle or structure. Here you’re 300 ft to the side. At 400 ft above the nearest point the straight-line distance is exactly 500 ft."}
};
export function altitudeCheck(key,h){
  const water=key==="boat",town=key==="town";
  const separation=water?Math.hypot(300,h):h-(town?2650:1850);
  const delta=separation-(town?1000:500);
  // Round toward the limit conservatively if an input falls between feet.
  return {separation,delta,verdict:delta===0?"Exactly at this limit":delta>0?
    feet(Math.floor(delta))+" above this minimum":feet(Math.ceil(-delta))+" short of this minimum"};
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
  return (town?buildings():
    many(11,j=>pine(6+j*8,192,.5+(j*19%7)*.07))+hangar(107,192,1.18)+
    hangar(274,192,1.22)+many(5,j=>pine(323+8*j,192,.8)))+
    line(0,192,360,192,dim,1.3)+
    (town?path("M40 14H320M40 9V20M320 9V20M180 8V20",steel,1)+
      box(197,3,105,22,shadow)+label(249,19,"2,000 ft",ink)+
      line(224,136,280,136,dim,1,"4 2")+
      box(15,120,177,23,shadow)+label(103,136,"Top 2,650 ft MSL",ink):
      box(11,16,209,23,shadow)+label(115,32,"Surface 1,850 ft MSL",ink))+
    box(0,floor,360,y0-floor,"#c7635516","none",0)+
    line(0,floor,360,floor,gold,1.5,"6 4")+
    box(10,floor-11,94,22,bg)+label(57,floor+5,town?"3,650 ft":"2,350 ft",gold)+
    line(224,y,224,y0,blue,1.4)+line(217,y,231,y,blue,1.6)+line(217,y0,231,y0,blue,1.6)+
    box(232,(y+y0)/2-11,88,22,shadow)+label(276,(y+y0)/2+5,feet(h-(town?2650:1850)),blue)+
    aircraft(180,y,87)+dot(180,y,3,gold,bg);
}
function waterScene(h){
  const x=232,y=169,py=y-h*.19;
  return box(0,190,360,11,"#163851","none",0)+many(18,i=>line(i*21,193+i*7%5,i*21+11,193+i*7%5,steel))+
    dot(x,y,95,"#bf7b4224",gold,1.25)+
    path("M232 169H263L268 179H290L284 190H235L230 183H232Z",ink,1.3,"#334d68")+
    line(238,174,254,174,shadow,4)+line(234,184,282,184,blue,1.4)+
    box(254,54,84,22,shadow)+label(296,70,"500 ft",gold)+line(274,77,271,82,gold,1.4)+
    line(175,y,x,y,dim,1.25,"3 3")+line(175,y,175,py,blue,1.3,"4 3")+
    line(175,py,x,y,blue,2)+dot(x,y,3,blue,bg)+
    box(162,173,65,21,shadow)+label(194,188,"300 ft",ink)+
    box(38,(y+py)/2-12,125,24,shadow)+label(101,(y+py)/2+5,feet(h)+" up",blue)+
    aircraft(175,py,82)+dot(175,py,3,gold,bg);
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
  function render(){
    const h=height.value, {name,datum,ref}=examples[key];
    draft.area=key;draft.height=h;
    const {separation,verdict}=altitudeCheck(key,h);
    const reading=feet(h)+" "+datum;
    const kind=key==="boat"?"To vessel":key==="town"?"Clearance":"AGL";
    const art=grid(0,0,360,196,12,7)+(key==="boat"?waterScene(h):landScene(key==="town",h))+
      box(0,201,360,36,bg,"none",0)+label(12,224,reading,ink,"start",14)+
      label(348,224,kind+" "+feet(separation),blue,"end",14);
    draw(art,name+". "+reading+". "+kind+" "+feet(separation)+". "+verdict+". "+ref,
      verdict,ref,"Illustrative distances in cruise. These figures check just one limit. Leave room for an engine failure and respect obstacles, people, airspace and other rules.");
  }
  render();
  return F;
}
