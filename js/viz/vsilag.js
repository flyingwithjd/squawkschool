// PHAK 8. Changes begin at 0 s and 10 s. The example passes the
// aircraft response through a second first-order lag. These time
// constants illustrate the trend, not a measured instrument response.
import {slider,chips} from "./base.js?v=0df2eb1fd4";
import {vsi} from "./round-gauges.js?v=0df2eb1fd4";
import {weatherWindow} from "./weather-window.js?v=0df2eb1fd4";
import {box,line,dot,path,label,grid,many,ink,blue,gold,bg,dim} from "./plot.js?v=0df2eb1fd4";
import {aircraft,pine,hangar,steel,edge,shadow} from "./drafting.js?v=0df2eb1fd4";

const levelAt=10, finish=20, rate=500, a=.5;
const instant=t=>t>0 ? 1-Math.exp(-t/a) : 0;
const integral=t=>t>0 ? t-a*instant(t) : 0;
const delayed=(t,b)=>t>0 ? 1-(b*Math.exp(-t/b)-a*Math.exp(-t/a))/(b-a) : 0;
export function response(t,fast,down) {
  const v=down?-rate:rate, b=fast ? .35 : 2.2, after=t-levelAt;
  return {
    real:v*(instant(t)-instant(after)),
    reading:v*(delayed(t,b)-delayed(after,b)),
    altitude:v*(integral(t)-integral(after))/60
  };
}
const rounded=x=>Math.round(x/10)*10||0;
const show=x=>(rounded(x)>0?"+":"")+rounded(x)+" fpm";
const trace=(x,y)=>"M"+many(81,i=>[x(i/4).toFixed(1),y(i/4).toFixed(1)].join(",")+" ");
function view(t,fast,down,{real,reading,altitude}){
  const top=down?67:147;
  const x=t=>178+t*8.25, y=v=>top-v*.16;
  const px=t=>34+14.6*t, py=ft=>(down?211:244)-ft*.4;
  const actual=trace(x,k=>y(response(k,fast,down).real));
  const lag=trace(x,k=>y(response(k,fast,down).reading));
  const track=trace(px,k=>py(response(k,fast,down).altitude));
  const m=x(t);
  return box(0,0,360,285,bg,"none",0)+
    line(15,12,37,12,gold,2.4)+label(44,16,fast?"IVSI NEEDLE":"VSI NEEDLE",ink,"start",13)+
    label(78,42,show(reading),gold,"middle",19)+
    line(195,12,217,12,blue,2.4,"4 3")+label(224,16,"ACTUAL RATE",ink,"start",13)+
    label(260,42,show(real),blue,"middle",19)+
    grid(178,67,165,80,4,4)+line(178,top,343,top,steel,1.35)+
    line(x(levelAt),60,x(levelAt),155,steel,1.25,"3 4")+
    line(m,57,m,155,dim,1)+
    `<path d="${actual}" stroke="${blue}" stroke-width="2.4" stroke-dasharray="4 4" fill="none"/>`+
    path(lag,gold,2.4)+dot(m,y(real),5,bg,blue,1.8)+dot(m,y(reading),3.5,gold,shadow,1)+
    many(5,i=>label(x(i*5),172,i*5+"s",dim,"middle",13))+
    box(0,196,360,89,"#122134","none",0)+line(0,196,360,196,edge)+
    path("M0 264L33 253L48 255L96 247L160 260L188 254L215 258L254 249L291 253L307 250L360 263V285H0Z",edge,.85,"#172b3b")+
    many(12,i=>pine(7+i*8,278,.48+i%3*.22))+
    hangar(231,278,.78)+hangar(258,278,1.07)+many(7,i=>pine(302+i*9,278,.45+i%3*.25))+
    line(0,278,360,278,steel,1.2)+many(12,i=>dot(111+i*9,278,1,ink))+
    line(0,py(0),360,py(0),edge,1,"3 4")+path(track,blue,1.7)+
    aircraft(px(t),py(altitude),65,real*.009)+dot(px(t),py(altitude),2.7,gold,shadow)+
    box(101,257,121,20,shadow,edge,4)+label(161,271,`${Math.round(Math.abs(altitude))} ft ${down?"lost":"gained"}`,ink,"middle",13);
}
export function mount(host,{draft={},initial}={}){
  const {F,draw,svg}=weatherWindow(host,"rate-lag","Vertical speed",285,"PHAK 8");
  let fast=draft.fast??false, down=draft.down??initial?.down??false;
  const seconds=slider(F.ctrl,{label:"Seconds",min:0,max:finish,step:1,value:draft.seconds??initial?.seconds??2,fmt:v=>v+" s",oninput:render});
  chips(F.ctrl,[["up","Climb"],["down","Descent"]],down?"down":"up",k=>{down=k==="down";render();},{label:"Before leveling off"});
  chips(F.ctrl,[["vsi","VSI"],["ivsi","Instantaneous VSI"]],fast?"ivsi":"vsi",v=>{fast=v==="ivsi";render();},{label:"Instrument"});
  function render(){
    const t=seconds.value, vals=response(t,fast,down), leg=down?"descent":"climb";
    const title=t===0?"Start from level flight":t<=3?"Read the trend":t<10?"Let the rate settle":t===10?"Begin leveling off":t<18?"Watch the needle catch up":"Level again";
    const note=t===0?"At a steady altitude, static pressure is the same inside the diaphragm and around it. The needle rests at zero.":
      fast?"An accelerometer helps the instantaneous VSI respond to the change sooner. Cross-check it against attitude, airspeed and the altimeter.":
      t<=3?`The airplane starts a ${leg}. The needle moves in the right direction. Air flows slowly through a calibrated opening, so the instrument takes time to show the full rate.`:
      t<10?`A steady ${leg} builds a steady pressure difference across the diaphragm. A conventional VSI usually needs about 6–9 seconds to settle.`:
      t<18?"The airplane levels off faster than pressure equalizes in the case. Check the altitude trend before changing pitch again. Chasing the needle could put you through your target.":
      "Once pressure equalizes, the needle returns to zero. The airplane holds its new altitude.";
    draw(view(t,fast,down,vals),`${t} seconds. Actual ${show(vals.real)}, ${fast?"IVSI":"VSI"} ${show(vals.reading)}. Height change ${Math.round(vals.altitude)} ft.`,
      title,note,"Level-off starts at 10 seconds. The lower profile exaggerates the change in height. Rates and delays are illustrative.");
    const face=vsi(rounded(vals.reading));
    for(const [k,v] of Object.entries({x:7,y:48,width:143,height:143,"aria-hidden":"true"}))face.setAttribute(k,v);
    svg.append(face);
    Object.assign(draft,{fast,down,seconds:t});
  }
  render();
  return F;
}
