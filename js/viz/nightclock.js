// A local evening and morning in the contiguous US. The ramp is illustrative.
// The three rules are evaluated independently. Use actual published local
// times, never the brightness of the drawing, to determine a boundary.
import {chips,slider} from "./base.js?v=0df2eb1fd4";
import {weatherWindow} from "./weather-window.js?v=0df2eb1fd4";
import {box,line,many,label,dot,group,dim,ink,gold,green,blue} from "./plot.js?v=0df2eb1fd4";
import {edge,shadow,metal,halo,ridges,pine,hangar} from "./drafting.js?v=0df2eb1fd4";
import {trafficProfile,lamps,profileProject} from "./traffic-profile.js?v=0df2eb1fd4";

const clock=t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,"0")).join(":");
const range=period=>period==="am"?270:1110;
export function windows(period,minute,twilight) {
  const morning=period==="am";
  const first=range(period);
  const sun=morning?390:1170;
  const civil=sun+(morning?-1:1)*twilight,carry=sun+(morning?-60:60);
  const applies=time=>morning?minute<time:minute>=time;
  return {morning,first,minute,sun,civil,carry,
    lights:applies(sun),night:applies(civil),currency:applies(carry)};
}

const front=trafficProfile(180),project=profileProject(180);
function ramp({morning,minute,sun,civil,lights},id) {
  const t=(minute-sun)/(civil-sun);
  const dark=Math.max(0,Math.min(1,(t+.7)/2.3));
  const glow=Math.max(0,1-Math.abs(t)/1.3);
  const x=morning?116:243;
  const light=(key,color)=>halo(...project(lamps[key]),19,color)+dot(...project(lamps[key]),2.35,color);
  const slope=`<defs><linearGradient id="${id}" x2="0" y2="1">
    <stop stop-color="#0c2137"/><stop offset=".57" stop-color="rgb(${86+80*glow},${137-29*glow},${174-71*glow})"/>
    <stop offset=".86" stop-color="#ffbb71"/><stop offset="1" stop-color="#ffd38d"/></linearGradient></defs>`;
  return slope+box(0,0,360,70,"url(#"+id+")","none",0)+
    `<g opacity="${glow}">${many(11,i=>line(12+(i*83)%269,33+(i*7)%19,38+(i*83)%269,33+(i*7)%19,"#ffda8773",1))}</g>`+
    `<g opacity="${dark}">${box(0,0,360,70,shadow,"none",0)+
      many(40,i=>dot((i*37.8)%359,(i*17.1)%55,i%3?.6:1,metal))}</g>`+
    (t<0?halo(x,65+20*t,33,"#ffd589")+dot(x,65+20*t,7,"#ffdf99"):"")+
    ridges(70,22)+many(24,i=>pine(15*i,71,.25+.37*Math.sin(i*.92)**2))+
    box(0,71,360,49,"#122033","none",0)+
    many(13,i=>line(180+(i-6)*35,72,180+(i-6)*71,120,"#233951",.85))+
    [74,79,87,100,116].map(y=>line(0,y,360,y,"#283e55")).join("")+
    line(180,72,180,119,gold,2)+hangar(6,74,1.7)+hangar(318,73,1.2)+
    many(14,i=>halo(i*27,78,dark>0?5:2,blue))+
    `<ellipse cx="180" cy="106" rx="66" ry="5" fill="${shadow}"/>`+
    group(front+(lights?light("red","#ff6555")+light("green","#77ffc3"):""),180,83,0,1.12)+
    box(10,8,67,26,"#081320e6",edge,5)+label(43,27,clock(minute),ink,"middle",17)+
    box(263,8,87,26,"#081320e6",edge,5)+label(306,26,(morning?"Morning":"Evening"),metal,"middle",14);
}
function chart(state) {
  const {morning,first,minute,sun,civil,carry,lights,night,currency}=state;
  const x=t=>19+(t-first)*322/180;
  const moments=[
    ["Position lights",morning?"Sunrise":"Sunset",sun,lights,gold],
    ["Log night time",morning?"Dawn":"Dusk",civil,night,blue],
    ["Passenger currency",morning?"Rise − 1 h":"Set + 1 h",carry,currency,green]
  ];
  return box(0,120,360,196,"#0a1522","none",0)+moments.map(([name,event,at,on,c],i)=>{
    const y=144+i*53,x1=morning?19:x(at),x2=morning?x(at):341;
    return dot(18,y-5,4,on?c:shadow,on?c:dim,1.5)+
      label(30,y,name,on?ink:dim,"start",15)+
      label(344,y,event+" "+clock(at),c,"end",14)+
      box(19,y+12,322,10,"#233449","none",2)+
      box(x1,y+12,x2-x1,10,on?c:c+"65","none",2)+line(x(at),y+8,x(at),y+26,c,1.6)+
      line(x(minute),y+6,x(minute),y+28,shadow,4.5)+line(x(minute),y+6,x(minute),y+28,ink,2.3);
  }).join("")+
    many(7,i=>line(x(first+30*i),285,x(first+30*i),i%2?288:292,edge,1))+
    many(4,i=>label(19+322*i/3,309,clock(first+60*i),dim,i===0?"start":i===3?"end":"middle",14));
}

let uid=0;
export function mount(host,{initial}={}){
  const {F,draw,svg}=weatherWindow(host,"nightclock","Three time windows",316,"Local time");
  const id="night-sky-"+(++uid);
  const period=chips(F.ctrl,[["pm","Evening"],["am","Morning"]],initial?.period??"pm",render,{label:"Part of day"});
  const time=slider(F.ctrl,{label:"Local time",min:0,max:180,step:1,value:initial?.time??105,
    fmt:m=>clock(range(period.value)+m),oninput:render});
  const length=slider(F.ctrl,{label:"Civil twilight",min:20,max:50,step:5,value:30,
    fmt:v=>v+" min",oninput:render});
  function render(){
    const state=windows(period.value,range(period.value)+time.value,length.value);
    const {morning,minute,lights,night,currency}=state;
    time.set(time.value,false);
    time.input.setAttribute("aria-valuetext",clock(minute));
    length.input.setAttribute("aria-valuetext",length.value+" minutes");
    const title=currency?"Inside all three windows":night?"Log night time":lights?"Position lights required":"Outside all three windows";
    const detail=currency?
      "A qualifying takeoff or full-stop landing now can count toward night passenger currency. Check your actual 90-day record before carrying passengers.":
      night?"Position lights and night equipment are required. This time is loggable as night, but a landing now falls outside the night passenger-currency window.":
      lights?"This is civil twilight. Use position lights and log this portion as day. A landing now falls outside the night passenger-currency window.":
      "Log this portion as day. Position lights are optional under the sunset-to-sunrise rule. A landing now falls outside the night passenger-currency window.";
    const alt=clock(minute)+". "+(morning?"Morning. Windows end at ":"Evening. Windows begin at ")+
      "position lights "+clock(state.sun)+", logging night "+clock(state.civil)+", passenger currency "+clock(state.carry)+". "+title+".";
    svg.dataset.windows=[lights,night,currency].map(Number).join("");
    draw(ramp(state,id)+chart(state),alt,title,detail,
      "White ticks mark the selected minute. Colored bars show when each rule applies. Use published local times for the date and place. Example in the lower 48. 14 CFR 1.1, 61.57(b), 91.205, 91.209.");
  }
  render();
  return F;
}
