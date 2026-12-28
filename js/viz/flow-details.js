// Off-panel checks in the guided flow. Keep the instrument panel one click
// away, and show the same 172S controls used in the inspection and emergencies.
import {box,path,line,group,many,label,dot,arrow,grid,ink,dim,gold,bg,blue} from "./plot.js?v=826de2cfe4";
import {metal,edge,steel,shadow,onRamp,hangar,ridges,flip} from "./drafting.js?v=826de2cfe4";
import {cabinAccess,controlLock,restraints,fuelSelector,fuelShutoff,toeBrakes} from "./cockpit-details.js?v=826de2cfe4";
import {profile} from "./pilot-profile.js?v=826de2cfe4";

function walkaround(){
  const board=box(-52,-64,105,136,"#28405a",steel,8)+box(-44,-55,89,116,shadow,metal,3)+
    box(-19,-68,38,21,"#384d61",metal,3)+dot(0,-61,3,bg,metal)+
    many(4,i=>group(box(0,0,13,13,bg,steel,2)+path("M1 6l5 5 10 -13",gold,2.4)+
      line(22,3,66-i%2*8,3,metal,1.75)+line(22,10,53-i%3*5,10,steel,1.4),-34,-31+24*i));
  return box(0,0,420,220,"#14253b","none",0)+group(ridges(120,55),0,-20,0,1.2)+
    box(0,123,420,97,"#162739","none",0)+
    many(9,i=>line(30+i*47,124,-190+i*100,220,edge,.8))+
    many(5,i=>line(0,125+i*i*5,420,125+i*i*5,edge,.8))+
    hangar(339,127,1.55)+hangar(149,125,1.22)+
    onRamp(272,172,286,false,true)+group(board,70,112,-7);
}

function briefing(){
  const person=group(flip(profile(0,0,.88,{headset:true,tied:true})),344,95);
  return path("M4 170L14 55Q19 20 55 18H365Q401 20 406 55L416 170Z",edge,2,"#172d42")+
    path("M9 116H411M133 18L115 170M287 18L305 170",edge,4)+
    profile(76,95,.88,{headset:true})+person+
    path("M28 132L85 169M392 132L335 169",gold,7)+
    group(restraints(true,false),110,17,0,.475)+
    path("M134 106q9 -8 0 -16M141 110q13 -12 0 -24M286 106q-9 -8 0 -16M279 110q-13 -12 0 -24",gold,2)+
    box(0,170,420,50,shadow,"none",0)+label(210,201,"Belts · Exits · When to speak up",ink,"middle",17);
}

// Show the propeller's swept disk from in front. Don't draw people
// beside it or imply a safe distance with an arbitrary perimeter.
function propeller(){
  const blade=path("M-7 -14C-16 -42 -14 -72 -4 -91H7L6 -12Z",metal,1.7,"#253c57")+
    path("M-8 -80L-4 -91H7V-80Z",gold,1,gold)+path("M-8 -25Q-13 -49 -5 -76",steel,1);
  const half=path("M0 -42Q-95 -46 -100 7L-91 38Q-83 57 0 59",steel,1.8,"#22374f")+
    path("M-18 -6Q-36 -29 -76 -15L-83 1L-60 10L-25 9Z",metal,1.4,shadow)+
    path("M-96 14L-37 21M-82 39L-33 48M-74 32L-69 24L-37 29L-41 37Z",edge,2);
  return group(half+flip(half)+
    path("M-38 56L-23 39H23L38 56L26 62H-26Z",steel,1.2,shadow)+
    many(6,i=>line(-17+i*7,44,-20+i*8,56,edge,1.2))+
    dot(0,0,93,"#feb74c0d")+`<circle r="93" fill="none" stroke="${gold}" stroke-width="1.8" stroke-dasharray="7 5"/>`+
    group(blade+group(blade,0,0,180),0,0,-34)+
    dot(0,0,21,"#263f5b",metal,1.7)+dot(0,0,14,bg,steel)+dot(-4,-6,4,steel),131,110)+
    path("M212 67L250 44H282",gold,1.6)+dot(212,67,3,gold)+
    label(332,50,"Prop arc",gold,"middle",18)+
    path("M237 159L254 141H411M237 159H411",edge,1.5)+
    many(3,i=>arrow(349,111+i*12,396+(i%2)*12,108+i*15,blue,1.8,7))+
    onRamp(288,146,118,false)+label(329,184,"Check behind",metal,"middle",17);
}

const drawings={
  pre:["Walk-around","Check off the exterior inspection before boarding.",walkaround],
  brief:["Briefing","Explain the belt, exits and quiet times. Ask passengers to point out hazards.",briefing],
  seat:["Seat & belts","Check the seat is locked on its tracks and both belts are secure.",
    ()=>restraints(true)+dot(139,196,8,"none",gold,1.4)+dot(281,196,8,"none",gold,1.4)],
  door:["Door","The forward cabin door and its latch on the pilot’s side.",()=>cabinAccess("door")],
  windows:["Window","The opening section of the pilot’s door window.",()=>cabinAccess("windows")],
  prop:["Prop area","Check the propeller arc and the area behind the airplane.",propeller],
  pedals:["Toe brakes","Use the tops of the rudder pedals for wheel braking. Leave the parking brake released.",()=>toeBrakes(true)],
  lock:["Control lock","The rod passes through the pilot’s shaft and collar. Its flag covers the ignition switch.",()=>controlLock(true)],
  fsel:["Selector","",s=>fuelSelector(s.tank)],
  fsh:["Shutoff","",s=>fuelShutoff(!s.fuelOn)]
};
export function closeupKey(id,step,flow){
  if(id==="ckl")return step.action;
  if(id==="yoke"&&flow==="secure")return "lock";
  if(step.detail)return step.detail;
  return Object.hasOwn(drawings,id)?id:null;
}
export const closeupTitle=id=>drawings[id][0];
export function drawCloseup(id,state){
  const [,desc,draw]=drawings[id];
  const alt=id==="fsel"?"Fuel selector points to "+state.tank+".":
    id==="fsh"?"Fuel shutoff "+(state.fuelOn?"pushed in, on.":"pulled out, off."):desc;
  return {alt,art:grid(0,0,420,220,18,10)+draw(state)};
}
