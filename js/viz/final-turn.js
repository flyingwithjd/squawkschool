// Base to final (AFH 5, 7, 9 and PHAK 5). Same coordinated level
// turn each time. The air mass drifts east (+) or west (−) at a steady
// speed. Finish when the *ground track* points north, not the nose.
import {frame,row,chips,slider,loop,showPlayback} from "./base.js?v=9342e66129";
import {s,h} from "../core/util.js?v=9342e66129";
import {line,path,label,dot,poly,many,arrow,box,group,deg,ink,dim,blue,gold,green} from "./plot.js?v=9342e66129";
import {overhead,edge,steel,shadow} from "./drafting.js?v=9342e66129";
import {levelTurn} from "./turn-rate.js?v=9342e66129";

const tas=75,bank=25;
const {feet:radius,seconds}=levelTurn(tas,bank);
const speed=tas*1852/3600/.3048, rate=speed/radius;

// Coordinates in feet, east and north of the intersection of the two legs.
// An eastward crosswind on final requires a heading west of north.
export function finalTurn(wind,shift){
  const drift=speed*wind/tas, crab=Math.asin(wind/tas);
  const duration=seconds+crab/rate;
  const at=t=>({
    east:shift-radius+radius*Math.sin(t*rate)+drift*t,
    north:radius*(1-Math.cos(t*rate)),
    heading:90-t*rate*180/Math.PI
  });
  return {at,duration,base:tas+wind,end:at(duration)};
}

const x=237,y=207,k=.086;
function strip(){
  const hangar=group(box(-1,-1,19,12,"#1c334a",steel,1)+path("M0 4H17M0 5V9H17V5",edge,.8,"#354e63"),170,6);
  return box(0,0,340,247,"#0c1a2a","none",0)+
    // Fields, stream, taxiway and ramp use quieter lines than the two tracks.
    path("M0 83H92L104 115H170V167H8ZM277 102H350V179H280Z",edge,.45,"#132735")+
    path("M10 130Q130 173 128 245M78 0V85M185 110L344 157M276 88V250M330 71V250","#1b3247",1.2)+
    many(11,i=>line(29+i*6,88,54+i*6,140,"#193242",1.2))+
    many(8,i=>line(280,113+i*8,330,113+i*8,"#193242",1.2))+
    path("M90 -6C80 46 174 66 139 117S93 177 128 193S184 178 195 249","#1f4056",5)+
    path("M90 -6C80 46 174 66 139 117S93 177 128 193S184 178 195 249","#102c42",2.6)+
    path("M191 -5V37H237","#324761",9)+box(152,0,39,32,"#263c52","none",1)+
    path("M191 -5V33Q191 37 195 37H224","#b79a56",1.4)+hangar+group(hangar,-22,0)+
    box(x-14,-5,28,61,"#334558",steel,1)+
    line(x-12,-1,x-12,56,ink,1.2)+line(x+12,-1,x+12,56,ink,1.2)+
    line(x,0,x,22,ink,1.4,"5 5")+label(x,38,"36",ink,"middle",14)+
    many(6,i=>line(x-8+i*3+(i>=3?1:0),43,x-8+i*3+(i>=3?1:0),53,ink,1.8))+
    line(x,56,x,246,ink,1.2,"6 5")+
    label(315,25,"N",dim)+arrow(315,55,315,32,dim,1.7,6)+
    arrow(14,y,52,y,ink,1.6,5)+label(14,y-12,"Base",ink,"start",15);
}
const point=({east,north})=>[x+k*east,y-k*north];
const track=(turn,t=turn.duration)=>poly(Array.from({length:41},(_,i)=>point(turn.at(t*i/40))));
const calm=finalTurn(0,0), reference=track(calm);
const when=shift=>shift<0?"Earlier":shift>0?"Later":"Usual";

export function mount(host,{initial,teaching=false}={}){
  const f=frame(host,{cls:"wx-view final-turn capin",heading:true,corners:{tl:"Base to final",tr:"75 KTAS · 25° bank"}});
  f.stage.style.aspectRatio="340 / 247";
  const svg=s("svg",{viewBox:"0 0 340 247",class:"full",role:"img"},f.stage);
  svg.innerHTML=strip();
  const overlay=s("g",{},svg);
  const curve=s("g",{},overlay);
  const wind=chips(row(f.ctrl,"Wind on base"),[[-15,"Headwind"],[0,"Calm"],[15,"Tailwind"]],
    [-15,0,15].includes(initial?.wind)?initial.wind:15,draw,{label:"Wind on base"});
  const controls=row(f.ctrl);
  controls.classList.add("turn-options");
  const start=slider(controls,{label:"Turn point",min:-500,max:500,step:10,value:initial?.shift??0,fmt:when,oninput:draw});
  const status=h("div",{role:"status",class:"sr-only","aria-atomic":"true"});
  f.ctrl.append(status);
  // A student can always see the complete prediction. Only move the
  // airplane when asked, using the same wind triangle as the result.
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const fly=h("button",{class:"chip turn-play",type:"button"});
  controls.append(fly);
  const plane=s("g",{class:"turn-plane"},overlay);
  plane.innerHTML=dot(0,0,18,"#0a1a2ae6")+overhead(0,0,55);
  let turn, elapsed, playing, trace, readout, rollout;
  function place(){
    const pos=turn.at(elapsed), [cx,cy]=point(pos);
    plane.setAttribute("transform",`translate(${cx} ${cy}) rotate(${pos.heading})`);
    readout.textContent="HDG "+deg(Math.round(pos.heading));
    trace.setAttribute("d",track(turn,elapsed));
    rollout.setAttribute("visibility",elapsed===turn.duration?"visible":"hidden");
  }
  function updateButton(){
    fly.textContent=media.matches?"Step":playing?"Pause":elapsed===turn.duration?"Fly 5×":"Resume";
    fly.setAttribute("aria-label",media.matches?"Step through turn":playing?"Pause turn":elapsed===turn.duration?"Fly turn at 5× speed":"Resume turn");
  }
  const clock=loop(f,(_,dt)=>{
    elapsed=Math.min(turn.duration,elapsed+dt*5/1000);
    place();
    if(elapsed===turn.duration){
      playing=false;
      status.textContent="Rollout. "+svg.getAttribute("aria-label");
      updateButton();
      return false;
    }
  });
  fly.onclick=()=>{
    if(!playing)showPlayback(f.stage);
    if(media.matches){
      const next=elapsed===turn.duration?0:Math.round(elapsed/turn.duration*4)+1;
      elapsed=turn.duration*next/4;
      place();
      status.textContent=(next===4?"Rollout. ":next===0?"Turn point. ":next*25+"% through turn. ")+readout.textContent;
      return;
    }
    if(elapsed===turn.duration){elapsed=0;place();}
    playing=!playing;
    if(playing)clock.start();
    else{clock.stop();status.textContent="Paused. "+readout.textContent;}
    updateButton();
  };
  media.addEventListener("change",draw);
  f.on(()=>media.removeEventListener("change",draw));
  const model="GS is groundspeed on base. HDG shows where the nose points. This level turn omits roll time. The airplane and runway are enlarged.";
  if(teaching)f.ctrl.append(h("div",{class:"assumptions"},model));
  function draw(){
    const kt=wind.value, shift=start.value;
    clock.stop();
    playing=false;
    turn=finalTurn(kt,shift);
    elapsed=turn.duration;
    updateButton();
    const [end,high]=point(turn.end);
    const launch=point(turn.at(0))[0];
    const distance=Math.round(Math.abs(turn.end.east)/10)*10;
    const heading=deg(Math.round(turn.end.heading));
    const side=turn.end.east>0?"right":"left";
    const result=distance?distance+" ft "+side:"On centerline";
    const breeze=kt?Math.abs(kt)+" kt":"Calm";
    const tail=kt>0;
    const message=kt?(tail?"Tailwind":"Headwind")+" on base, "+breeze:"Calm";
    const gs=turn.base+" kt";
    const offset=distance?result+" of centerline":"On centerline to the nearest 10 feet";
    const story=message+". Groundspeed "+gs+" on base. "+when(shift)+" turn point. Heading "+heading+" for a northbound track. "+offset+".";
    start.input.setAttribute("aria-valuetext",(shift?Math.abs(shift)+" feet "+when(shift).toLowerCase():"Usual point")+". "+offset);
    status.textContent=story;
    svg.setAttribute("aria-label","Left turn to Runway 36. "+story);
    const flow=kt?arrow(tail?15:53,27,tail?53:15,27,blue,2.6,7):"";
    curve.innerHTML=box(6,8,127,107,"#091524ef",edge,6)+flow+
      label(kt?63:16,32,breeze,blue,"start",16)+
      label(17,54,"Base GS",dim,"start",14)+label(17,78,gs,ink,"start",18)+
      '<g class="turn-heading">'+label(17,102,"",ink,"start",15)+'</g>'+
      line(16,135,42,135,blue,1.7,"5 3")+label(51,140,"Calm path",blue,"start",14)+
      // The dotted path is the original ground track. The gold path always
      // starts at the chosen marker, even if it leaves the reference early.
      `<path d="${reference}" fill="none" stroke="${blue}" stroke-width="2" stroke-dasharray="5 4"/>`+
      line(53,y,launch,y,gold,2)+path(track(turn),gold+"50",2.65)+
      '<path class="turn-trace" fill="none" stroke="'+gold+'" stroke-width="2.65" stroke-linecap="round"/>'+
      '<g class="turn-out">'+arrow(end,high,end,60,distance?gold:green,2.2,6)+'</g>'+
      dot(launch,y,5.2,shadow,gold,2.3)+line(launch,y+6,launch,y+13,gold,1.5)+
      label(launch,240,"Turn point",gold,"middle",15);
    trace=curve.querySelector(".turn-trace");
    readout=curve.querySelector(".turn-heading text");
    rollout=curve.querySelector(".turn-out");
    place();
    f.caption("Track at rollout",teaching?"Compare with the centerline":result);
    const why=distance?(side==="right"?
      "The airplane rolls out past the line. Move the turn point left to begin sooner on base.":
      "The airplane rolls out short of the line. Move the turn point right to begin later on base."):
      kt?"The track now follows the runway. The nose points into the wind to keep it there.":
        "In calm air, the nose and track both point down the runway. Add wind and watch the same turn.";
    f.explain(`<p>${why}${distance&&side==="right"?" In flight, go around if you overshoot.":""}</p><p class="assumptions">${teaching?"":model} <span class="src">AFH 5, 7, 9 · PHAK 5</span></p>`);
  }
  draw();
  return f;
}
