// A single taxi clearance followed through the holding positions, one
// transmission at a time. Clicking a wrong answer never moves the airplane.
import {practiceCalls} from "./radio-choice.js?v=826de2cfe4";
import {frame,svg,loop} from "./base.js?v=826de2cfe4";
import {h,s,reduced} from "../core/util.js?v=826de2cfe4";
import {lessonVoice} from "./lesson-voice.js?v=826de2cfe4";
import {paintNumber} from "./number-paint.js?v=826de2cfe4";
import {box,line,path,label,group,dot,plane,many,ink,bg,gold,dim,grid} from "./plot.js?v=826de2cfe4";

const me="Skyhawk Eight Three One Foxtrot Whiskey";
const ground={role:"ground",speaker:"af_river"};
const tower={role:"tower",speaker:"am_echo"};
export const calls=[
  {
    station:ground,at:0,end:1,
    line:me+", Runway Two Seven, taxi via Bravo, hold short Runway One Eight.",
    ask:"Where does your clearance end?",
    choices:["Before the hold line for 18","Across 18 at the hold line for 27","On the centerline of 27"],
    why:"Runway 27 is the assignment. Bravo is your route. Your first limit is the hold line for 18. Keep the whole airplane behind it.",
    reply:"Runway Two Seven via Bravo, hold short of Runway One Eight, "+me+"."
  },
  {
    station:ground,at:1,end:1,
    line:"Skyhawk Eight One Three Foxtrot Whiskey, cross Runway One Eight at Alpha.",
    ask:"What changes for you?",
    choices:["Keep holding on Bravo","Cross 18 on Bravo","Turn onto 18 to reach Alpha"],
    why:"That call was for 813FW at Alpha. You’re 831FW at Bravo. Keep using the full callsign and ask Ground to verify if there’s any doubt.",
    reply:null,silence:"Leave the frequency clear for 813FW."
  },
  {
    station:ground,at:1,end:2,
    line:me+", cross Runway One Eight at Bravo.",
    ask:"After checking both ways, how far can you taxi?",
    choices:["Across 18, up to the hold line for 27","Across 18 and onto 27 to line up","Onto 18 to line up and wait"],
    why:"That clears your crossing at Bravo. Get the whole airplane past the far holding position. The original taxi route continues to 27. Runway entry needs its own clearance.",
    reply:"Cross Runway One Eight at Bravo, "+me+"."
  },
  {
    station:tower,at:2,end:3,
    line:me+", Runway Two Seven, line up and wait.",
    ask:"You have switched to Tower. What may you do?",
    choices:["Check final, line up on 27 and wait","Begin the takeoff roll on 27","Cross 27 to the other side"],
    why:"Check the approach and runway. When safe, enter 27 and align with the centerline. Wait for a takeoff clearance. Query Tower promptly if unsure or the wait seems excessive.",
    reply:"Runway Two Seven, line up and wait, "+me+"."
  },
  {
    station:tower,at:3,end:4,
    line:me+", Runway Two Seven, cleared for takeoff.",
    ask:"What did the last words authorize?",
    choices:["Take off on 27 if safe","Taxi to the next intersection","Only line up on 27"],
    why:"You heard your full callsign, runway and takeoff clearance. Keep scanning and advise Tower if you can’t depart safely.",
    reply:"Runway Two Seven, cleared for takeoff, "+me+"."
  }
];
const stops=[[47,60,90,"West ramp"],[87,60,90,"Short of 18"],[311,83,180,"Short of 27"],[286,144,270,"Lined up"],[74,144,270,"Departing"]];
const route=["M47 60H87","","M87 60H296Q311 60 311 75V83","M311 83V124Q311 144 291 144H286","M286 144H74"];
const otherCrossing="M87 202H250";
function runway(length,number,other){
  const half=length/2;
  return box(-half,-17,length,34,"#26394e","#49637c",0)+
    line(-half,-14,half,-14,dim,.9)+line(-half,14,half,14,dim,.9)+
    line(39-half,0,half-39,0,ink,1.3,"11 8")+
    many(2,i=>many(6,j=>box(i?half-10:2-half,-11+j*4,8,2,ink,"none",0)))+
    paintNumber(number,14-half,0,90,.34,ink)+paintNumber(other,half-14,0,-90,.34,ink);
}
const twy="M50 60H296Q311 60 311 75V144M39 202H262";
const lead="M50 60H296Q311 60 311 75V124Q311 144 291 144H267M39 202H262";
const hold=(x,y,a)=>group(line(-2,-9,-2,9,gold,1.3)+line(0,-9,0,9,gold,1.3)+
  line(2,-9,2,9,gold,1.2,"3 2")+line(4,-9,4,9,gold,1.2,"3 2"),x,y,a);
const badge=(x,y,txt)=>box(x-10,y-10,20,20,bg,gold,3)+label(x,y+5,txt,gold,"middle",15);
function field(){
  const stand=x=>box(x-21,182,42,40,"#172a40","#435870")+
    many(2,i=>box(x-18+i*20,211,16,13,"#20364a","#516f8d",1)+line(x-10+i*20,212,x-10+i*20,223,dim,.7));
  return '<g opacity=".46">'+grid(0,0,360,252,18,14)+'</g>'+stand(39)+stand(262)+
    box(18,39,48,40,"#172a40","#435870")+
    many(3,i=>box(19+i*16,27,13,15,"#1d354b","#536883",1)+line(25+i*16,27,25+i*16,41,dim,.7))+
    path(twy,"#2f465e",20)+
    group(runway(244,"18","36"),151,126,90)+
    group(runway(330,"9","27"),180,144)+
    path(lead,"#d99d4d",1.6)+hold(112,60,0)+hold(190,60,180)+
    hold(311,108,90)+hold(112,202,0)+hold(190,202,180)+
    badge(242,40,"B")+badge(95,27,"B")+badge(271,88,"B")+badge(90,172,"A")+
    label(41,97,"Ramp",dim,"middle",14)+
    label(325,186,"27",ink,"middle",16)+label(180,21,"18",ink,"start",15)+
    badge(221,175,"A")+
    path("M333 43V20M328 26L333 20 338 26",dim,1.5)+label(333,13,"N",dim,"middle",12);
}
export function mount(host,{draft={}}={}){
  const F=frame(host,{cls:"capin taxi-readback",heading:true,corners:{tl:"You · Skyhawk 831FW",tr:"Practice"}});
  F.stage.style.aspectRatio="360/252";
  const map=svg(F.stage,"0 0 360 252");
  s("g",{},map).innerHTML=field();
  const live=s("g",{},map);
  const location=h("div",{class:"viz-key tx-position"});
  F.stage.after(location);
  const state=draft.clearance??={index:0};
  const current=()=>calls[state.index];
  const playback=lessonVoice(()=>current().line,"Hear ATC",()=>current().station);
  let advance=null;
  const motion=loop(F,(time)=>advance?.(time)??false);
  // Move only after a response. The line and the aircraft always use the
  // same distance on the cleared taxi route, including the turn onto 27.
  function move(marker,track,takeoff){
    const length=track.getTotalLength(),start=performance.now();
    const duration=takeoff?1100:Math.min(1750,550+length*6);
    track.setAttribute("stroke-dasharray",length+" "+length);
    advance=now=>{
      const f=Math.min(1,Math.max(0,(now-start)/duration));
      const distance=length*(takeoff?f*f:f*f*(3-2*f));
      const p=track.getPointAtLength(distance);
      const a=track.getPointAtLength(Math.max(0,distance-1));
      const b=track.getPointAtLength(Math.min(length,distance+1));
      const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
      track.setAttribute("stroke-dashoffset",length-distance);
      marker.setAttribute("transform",`translate(${p.x} ${p.y}) rotate(${angle})`);
      return f<1;
    };
    advance(start);
    motion.start();
  }
  function draw(call,i,done,fresh){
    motion.stop();
    advance=null;
    const [x,y,angle,name]=stops[state.pick===0?call.end:call.at];
    map.setAttribute("aria-label",`North up. ${name}. Bravo runs east from the ramp across Runway 18, then turns south to 27. Alpha crosses 18 south of Runway 27.`);
    map.dataset.position=name;
    const correct=state.pick===0, cross=i===1&&done;
    // A missed answer leaves both your marker and track at the last stop.
    live.replaceChildren();
    for(const d of route.slice(0,i+Number(correct))){
      if(d)s("path",{class:"tx-track",d,stroke:"#8cdefd","stroke-width":3,fill:"none"},live);
    }
    const ownTrack=live.lastElementChild;
    const ours=s("g",{class:"tx-own",transform:`translate(${x} ${y}) rotate(${angle-90})`},live);
    ours.innerHTML=dot(0,0,18,"#1d2533",gold,1.1)+plane(0,0,90,.95,gold);
    const animate=fresh&&!reduced();
    if(i===1||i===2){
      const past=cross||i===2;
      const otherTrack=past?s("path",{d:otherCrossing,stroke:dim,"stroke-width":2.5,fill:"none"},live):null;
      const other=s("g",{class:"tx-other",transform:`translate(${past?250:87} 202)`},live);
      other.innerHTML=dot(0,0,17,"#162335",dim)+plane(0,0,90,.79,dim);
      // Anchor the callsign beside its stop, clear of the Runway 36 paint.
      s("g",{},live).innerHTML=label(past?250:87,241,"813FW",dim,"middle",14);
      map.setAttribute("aria-label",map.getAttribute("aria-label")+
        (past?" 813FW has crossed 18 on Alpha.":" 813FW is holding short of 18 on Alpha."));
      if(animate&&cross)move(other,otherTrack,false);
    }
    if(animate&&correct&&route[i])move(ours,ownTrack,call.end===4);
    location.replaceChildren(h("b",{},name),h("span",{},"Runway 27"));
  }
  return practiceCalls(F,{calls,state,playback,draw,missed:"Check the limit.",
    station:call=>call.station===tower?"Tower":"Ground"});
}
