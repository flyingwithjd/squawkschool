// Three transmissions on a single approach. ATC can change the plan
// even after the pilot has heard and read back a landing clearance.
import {frame,svg} from "./base.js?v=9f2f476199";
import {practiceCalls} from "./radio-choice.js?v=9f2f476199";
import {playReply} from "./play-reply.js?v=9f2f476199";
import {runwayView} from "./runway-view.js?v=9f2f476199";
import {ridges,controlTower,hangar,halo,tailView} from "./drafting.js?v=9f2f476199";
import {box,path,poly,many,dot} from "./plot.js?v=9f2f476199";
import {h,s} from "../core/util.js?v=9f2f476199";

const me="Skyhawk One Seven Two Sierra Papa";
export const calls=[
  {
    name:"On final",clip:"mtfad8c8aefc97d2e1",
    line:me+", Runway Two Eight Right, continue.",
    ask:"What did Tower just tell you?",
    choices:["Continue the approach and wait for clearance","You’re cleared to land on 28R","Break off the approach now"],
    why:"“Continue” keeps you on the approach. You still need landing clearance. Ask Tower early if you’re unsure, and go around if clearance doesn’t come in time.",
    reply:"Continuing Runway Two Eight Right, "+me+"."
  },
  {
    name:"Closer in",clip:"mtab7be686f097f139",
    line:me+", Runway Two Eight Right, cleared to land.",
    ask:"What changed?",
    choices:["You may land on 28R if it’s safe","You still need one more clearance to land","You must land even if the approach gets unstable"],
    why:"There it is. “Cleared to land” gives you permission to land on the named runway. You can still go around if the approach falls apart.",
    reply:"Cleared to land Runway Two Eight Right, "+me+"."
  },
  {
    name:"Short final",clip:"mt5a955de2ff29116c",
    line:"Skyhawk Two Sierra Papa, go around, fly runway heading.",
    ask:"You’ve already read back a landing clearance. What now?",
    choices:["Go around and fly runway heading","Land on 28R as cleared","Keep descending until Tower uses your full callsign"],
    why:"Tower shortened your callsign and changed your instructions. Start the go-around right away. Fly the runway’s magnetic heading without adding a wind correction. Acknowledge when able.",
    label:"Once you can transmit",
    reply:"Going around, runway heading, Skyhawk Two Sierra Papa."
  }
];

const strip=runwayView({footWidth:150,footLength:6800,approach:"precision",ends:["28R","10L"]});
function approach(i,climbing){
  // Feet, relative to the arrival threshold. The camera follows just
  // above and behind the airplane. All painted lines converge together.
  const feet=climbing?350:[1830,1020,610][i];
  const h=climbing?103:feet*.0524+65,horizon=37;
  const scale=z=>710/(z+feet);
  const project=(x,z)=>[180+x*scale(z),horizon+h*scale(z)];
  const trace=p=>poly(p.map(([x,z])=>project(x,z)));
  const fill=p=>path(trace(p)+"Z","none",0,"#27364a");
  return box(0,0,360,horizon,"#101f31")+ridges(horizon,27)+
    box(0,horizon,360,216,"#142b31","none",0)+
    many(16,j=>path(trace([[-2000,56*j*j],[2000,56*j*j]]),"#254149",.8))+
    many(17,j=>path(trace([[(j-8)*66,-feet*.7],[(j-8)*66,9000]]),"#254149",.8))+
    fill([[-650,1480],[-290,1480],[-290,4800],[-650,4800]])+
    many(4,j=>{
      const z=3820-620*j;
      return hangar(...project(-530,z),4.8*scale(z));
    })+controlTower(...project(530,2220),1.35*scale(2220))+
    fill([[270,0],[330,0],[330,6800],[270,6800]])+
    path(trace([[300,0],[300,6800]]),"#b6945d",.8)+
    [0,1600,3300,6100].map(z=>fill([[75,z],[330,z],[330,z+60],[75,z+60]])+
      path(trace([[75,z+30],[300,z+30],[300,z+225]]),"#b6945d",.9)).join("")+
    strip(project,true)+
    [-1,1].map(side=>many(22,j=>{
      const z=200*(j+1);
      return dot(...project(side*79,z),Math.max(.48,1.6*scale(z)),"#eedfc1");
    })+many(6,j=>halo(...project(side*(6+j*12.4),0),Math.min(7,7*scale(0)),"#7ef7bb"))).join("")+
    tailView(180,climbing?93:177,0,.56);
}

export function mount(host,{draft={},initial=0}={}){
  const F=frame(host,{cls:"capin taxi-readback tower-final",heading:true,corners:{tl:"You · Skyhawk 172SP",tr:"28R"}});
  F.stage.style.aspectRatio="360/218";
  const view=svg(F.stage,"0 0 360 218"),scene=s("g",{},view);
  const location=h("div",{class:"viz-key tx-position"});
  F.stage.after(location);
  const state=draft.finalCall??={index:calls[initial]?initial:0};
  const playback=playReply(()=>calls[state.index].clip,"Hear Tower");
  function draw(call,i,done){
    const climbing=i===2&&done;
    const phase=climbing?"Going around":call.name;
    const status=!done?"Runway 28R":["Awaiting clearance","Cleared to land","Runway heading"][i];
    location.replaceChildren(h("b",{},phase),h("span",{},status));
    view.setAttribute("aria-label",climbing?"Skyhawk climbing above the runway.":"Skyhawk on final for Runway 28R, getting closer to the threshold with each call.");
    scene.innerHTML=approach(i,climbing);
  }
  return practiceCalls(F,{calls,state,playback,draw,missed:"Listen again.",station:()=>"Regional Tower"});
}
