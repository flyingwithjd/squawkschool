// A fictional VFR round trip. Both legs use the same Class C facility.
// The profile slices the rings along the flight path north of Metro.
import {frame, chips} from "./base.js?v=9342e66129";
import {h, s} from "../core/util.js?v=9342e66129";
import {layers} from "./airspace-data.js?v=9342e66129";
import {arrow, box, dot, label, line, path, ink, dim, gold, red, num} from "./plot.js?v=9342e66129";
import {overhead, shadow, edge} from "./drafting.js?v=9342e66129";
import {hills, river, road, lake, town, runwayIcon, compassNorth} from "./map-ink.js?v=9342e66129";

const magenta="#f0a1df", nm=16, track=75, metroX=286, metroY=117;
const pine=274, water=pine-15*nm, climb=pine-2*nm, bend=176;
const [[,inner],[,outer,floor,top]]=layers.C;
const crossing=r=>metroX-Math.sqrt((r*nm)**2-(metroY-track)**2);
const core=crossing(inner), shelf=crossing(outer);
const altitude=ft=>262-ft/50;
const tag=(x,y,w,t,c=ink)=>box(x-w/2,y-17,w,23,shadow)+label(x,y,t,c,"middle",17);

const chart=box(0,0,360,158,"#112531","none",0)+
  hills(92,-18,.86,27,"#374e51")+hills(21,166,.72,-19,"#354f52")+
  road("M-5 135L83 109 149 124 208 117 239 85 305 99 361 87")+
  road("M282 -6L258 29 239 85 269 121 270 162",1)+
  town(82,109,.51,-15)+town(311,118,.77,9)+town(259,30,.4,8)+
  river("M207 -5Q165 12 186 42T176 75Q149 89 173 116T157 164",5)+
  river("M176 75Q141 84 128 63T86 52L35 75",1.8)+
  lake(water,track,1.05,-21)+compassNorth(17,19,1.16)+
  dot(metroX,metroY,outer*nm,"#983c9038",magenta,2.2)+
  dot(metroX,metroY,inner*nm,"#af3a933b",magenta,2.2)+
  tag(87,28,113,"Outer area")+tag(223,25,87,"Class C",magenta)+
  tag(water,121,56,"Lake")+tag(bend,121,62,"River")+
  runwayIcon(metroX,metroY,31,"#89cbf8",11)+tag(metroX,151,62,"Metro")+
  runwayIcon(pine,track,90,magenta,11)+
  path("M279 62L287 52",magenta,1.5)+
  tag(311,25,53,"Pine")+tag(310,49,92,"No tower");

function route(outbound,choice){
  const contact=choice==="reply",late=choice==="river",wrong=late||choice==="ctaf";
  const x=outbound?climb:water;
  const inkRoute=contact?gold:dim;
  // Turn clear if the inbound pilot lacks contact. Departing, the airplane
  // is already inside. Never draw an escape turn in the initial climb.
  const turn="M53 75H86Q112 75 112 101V126";
  // Show only the en route leg. Stop two miles short of the field.
  const start=outbound?x-19:x+19,end=outbound?water:climb;
  return line(water,track,climb,track,shadow,5)+
    line(water,track,climb,track,inkRoute,2.4,contact?"":"6 5")+
    (wrong&&!outbound
      ?path(turn,shadow,5)+path(turn,gold,2.6)+arrow(112,120,112,133,gold,2.6,8)
      :arrow(start,track,start+(outbound?-24:24),track,inkRoute,2.5,8))+
    (contact?arrow(end+(outbound?14:-14),track,end,track,gold,2.5,8):"")+
    dot(bend,track,late?10:4,shadow,late?red:ink,1.6)+
    (late?path("M172 71L180 79M172 79L180 71",red,2):"")+
    dot(x,track,19,shadow+"ed",contact||choice==="now"?gold:"none",1.5)+overhead(x,track,57,outbound?270:90);
}

function profile(outbound){
  const x=outbound?climb:water,ft=outbound?700:2500;
  const y=altitude(ft),high=altitude(top),low=altitude(floor);
  return box(0,158,360,110,shadow,"none",0)+line(0,158,360,158,edge)+
    [shelf,core].map(x=>line(x,track+6,x,high,magenta,1,"3 5")).join("")+
    path(`M${shelf} ${low}V${high}H365V262H${core}V${low}Z`,magenta,1.9,"#472d51")+
    line(0,262,360,262,dim,1.2)+
    label(9,184,"ft MSL",dim,"start",16)+
    label(shelf-8,high+5,num(top),magenta,"end",17)+label(shelf-8,low+5,num(floor),magenta,"end",17)+
    label(bend,215,"Shelf",ink,"middle",17)+label(286,215,"To ground",ink,"middle",17)+
    dot(x,y,6,shadow,gold,2)+dot(x,y,2,gold)+label(x+12,y+6,num(ft),gold,"start",18);
}

const legs={
  arrival:{
    position:"Level at 2,500 ft MSL",
    description:"Eastbound at 2,500 feet MSL, you’re over the lake outside Charlie, in the voluntary outer area about 16 nautical miles from Metro. At this altitude you’ll enter Charlie before reaching the river.",
    prompt:"You’re over the lake. When will you call Metro Approach?",
    brief:"You’re about 16 NM from Metro in its uncharted outer area. Class C service is voluntary here. At 2,500 ft, which comes first, the river or the shelf?",
    rehearse:"You’re 15 NM west of Pine at 2,500 ft MSL. Establish two-way contact before entering the shelf. Give your position, altitude, code and destination. Ask for Class C service.",
    options:[["now","Over the lake"],["river","At the river"],["ctaf","CTAF only"]],
    river:"At 2,500 ft you’d cross the shelf edge before reaching the river. Turn away while you still have room. Establish two-way contact with Approach before you enter.",
    ctaf:"A call on Pine’s CTAF tells pilots listening there what you plan to do. You still need two-way contact with Approach. Stay outside Charlie and call Approach while you have room.",
    say:"one five miles west of Pine, two thousand five hundred, squawking one two zero zero, inbound Pine, request Class Charlie service.",
    why:"Approach used your call sign. That establishes contact before entry. Stay with Approach until ATC approves a change to Pine’s CTAF."
  },
  departure:{
    position:"Climbing west from Pine",
    description:"Westbound at 700 feet MSL, you’re still inside the surface area. The river is ahead.",
    prompt:"Your climb is stable. When will you call Metro Approach?",
    brief:"You’ve announced your departure on Pine’s CTAF. You can safely make a call now. Are you already in Charlie?",
    rehearse:"You’re 2 NM west of Pine, climbing through 700 ft MSL for 2,500 ft. Tell Approach where you took off and which way you’re headed.",
    options:[["river","At the river"],["now","In the climb"],["ctaf","CTAF only"]],
    river:"You’re already in Charlie. Establish two-way contact with Approach as soon as practicable after takeoff. You can safely make that call well before the river.",
    ctaf:"Your CTAF call lets nearby pilots know where you’re headed. Pine is inside Charlie, so establish two-way contact with Approach as soon as practicable after takeoff.",
    say:"off Pine, two miles west, seven hundred climbing to two thousand five hundred, VFR westbound.",
    why:"You’ve established contact as soon as practicable after takeoff. Stay with ATC while inside. Your first safe chance to call may come at a different altitude next time."
  }
};

export function mount(host,{draft={}}={}){
  const f=frame(host,{cls:"wx-view charlie-calls capin",heading:true,corners:{tl:"Skyhawk 831FW",tr:"VFR · Code 1200"}});
  f.stage.style.aspectRatio="360 / 268";
  const svg=s("svg",{role:"img",class:"full",viewBox:"0 0 360 268"},f.stage);
  let leg=draft.leg==="departure"?"departure":"arrival";
  chips(f.ctrl,[["arrival","Arrival"],["departure","Departure"]],leg,v=>{
    if(v===leg)return;
    leg=v;
    choices.el.remove();
    start();
  },{label:"Flight direction"});
  const prompt=h("p",{class:"call-prompt"});
  f.ctrl.append(prompt);
  const note=h("p",{"aria-live":"polite","aria-atomic":"true"});
  const exchange=h("div",{"aria-live":"polite","aria-atomic":"true"});
  const compare=h("button",{type:"button",class:"btn",onclick:()=>{
    draft[leg]=draft[leg]==="reply"?"now":"reply";
    draw();
  }});
  f.explainEl.style.display="";
  f.explainEl.append(note,exchange);
  let choices;
  function start(){
    draft.leg=leg;
    const {options,prompt:question}=legs[leg];
    prompt.textContent=question;
    const value=draft[leg]==="reply"?"now":options.some(([v])=>v===draft[leg])?draft[leg]:null;
    choices=chips(f.ctrl,options,value,v=>{
      draft[leg]=v;
      draw();
    },{label:question,toggle:true});
    draw();
  }
  function draw(){
    const out=leg==="departure",scene=legs[leg],value=choices.value;
    const now=value==="now",wrong=value&&!now,contact=draft[leg]==="reply";
    const title=contact?"Two-way contact established":now?"Say your call aloud":wrong?(out?"Call Approach now":"Stay outside Charlie"):scene.position;
    const change=contact?" Approach replies with your call sign. The solid route shows two-way contact.":wrong&&!out?" Turn away before the shelf.":wrong?" Call now in the climb.":"";
    svg.innerHTML=chart+route(out,contact?"reply":value)+profile(out);
    svg.setAttribute("aria-label","Practice map and side view. Pine has no tower and is inside Metro’s Class C surface area. The shelf over the river runs from 1,200 to 4,000 feet MSL. "+scene.description+change);
    f.caption(out?"From Pine":"To Pine",title);
    const guidance=now?scene.rehearse:wrong?scene[value]:scene.brief;
    if(note.textContent!==guidance)note.textContent=guidance;
    if(!now)compare.remove();
    else if(!compare.parentNode)exchange.before(compare);
    compare.textContent=contact?"Try again":"Compare calls";
    compare.setAttribute("aria-expanded",String(contact));
    exchange.innerHTML=contact?
      "<p><b>You</b> “Metro Approach, Skyhawk Eight Three One Foxtrot Whiskey, student pilot, "+scene.say+"”</p>"+
      "<p><b>Approach</b> “Skyhawk Eight Three One Foxtrot Whiskey, Metro Approach, stand by.”</p>"+
      "<p>"+scene.why+"</p>":"";
  }
  start();
  return f;
}
