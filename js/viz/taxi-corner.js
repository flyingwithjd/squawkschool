// Change heading, hold the wind fixed and see the same yoke from the seat.
// The two pictures show the straight segments either side of the turn.
import { frame, row, chips } from "./base.js?v=4b124b0b31";
import { s } from "../core/util.js?v=4b124b0b31";
import { drawYoke } from "./cockpit-inputs.js?v=4b124b0b31";
import { overhead, edge, halo, shadow, steel } from "./drafting.js?v=4b124b0b31";
import { grid, path, group, dot, box, many, arrow, line, label, gold, dim, ink, blue } from "./plot.js?v=4b124b0b31";

const directions={NW:315, NE:45, SE:135, SW:225};
export function taxiInputs(heading,wind){
  const relative=(directions[wind]-heading+360)%360;
  const left=relative>180;
  const tail=relative>90 && relative<270;
  return {side:left?"left":"right",tail,turn:left!==tail?"left":"right",pitch:tail?"forward":"neutral"};
}

// 90° right turn. The pavement edges, double yellow edge lines and blue
// lights are concentric around the same fillet as the taxi centerline.
function run(offset){
  const r=61+offset;
  return `M${145-r} 285V133A${r} ${r} 0 0 1 145 ${133-r}H378`;
}
const light=(x,y)=>halo(x,y,7,"#52b0ff")+dot(x,y,1.7,"#a2dcff");
const field=box(0,0,360,268,"#0d2028","none",0)+grid(0,0,360,268,12,9)+
  path(run(0),"#3b5263",75)+path(run(0),"#192839",72)+
  path(run(0),"#1d2d40",51)+
  [-32,-29,29,32].map(r=>path(run(r),"#a8975d",1.2)).join("")+
  path(run(0),gold,2)+
  [-39,39].map(d=>many(4,i=>light(84+d,134+42*i))+many(5,i=>light(145+48*i,72+d))).join("")+
  many(3,i=>light(145-100*Math.cos((i+1)*Math.PI/8),133-100*Math.sin((i+1)*Math.PI/8)))+
  light(129.5,117.5)+
  path("M77 121L85 113L93 121M149 65L157 72L149 79",gold,2.2)+
  arrow(22,44,22,14,ink,1.8,11)+label(22,65,"N",ink,"middle",16)+
  box(182,137,166,121,shadow,edge,8)+label(265,158,"YOUR YOKE",dim,"middle",14);

// Air moves toward the airplane. The same compass bearing on either leg
// gives a different quarter relative to the nose.
function scene(heading,wind){
  const [x,y]=heading?[247,72]:[84,187];
  const streaks=arrow(0,-84,0,-43,blue,3.5,12)+
    line(-8,-73,-8,-54,blue,1.3)+line(8,-77,8,-58,blue,1.3);
  return field+group(streaks,x,y,directions[wind])+
    group(dot(0,0,37,"#0b142844"),x,y)+overhead(x,y,105,heading);
}

export function mount(host,{start="NW",draft={}}={}){
  const f=frame(host,{cls:"wx-view taxi-corner capin"});
  f.stage.style.aspectRatio="360 / 268";
  const svg=s("svg",{class:"full",role:"img",viewBox:"0 0 360 268"},f.stage);
  const chart=s("g",{},svg);
  const pad=s("svg",{x:204,y:161,width:122,height:94},svg);
  const wheel=drawYoke(pad);
  const options=(name,labels,initial)=>chips(row(f.ctrl,name),labels,initial,draw,{label:name});
  const from=options("Wind from",Object.keys(directions),draft.from??start);
  const track=options("Taxi", [["0","North ↑"],["90","East →"]],draft.track??"0");
  const turn=options("Turn yoke",[["left","Left"],["right","Right"]],draft.turn??null);
  const pitch=options("Fore/aft", [["neutral","Neutral"],["forward","Forward"]],draft.pitch??null);
  const status=f.root.querySelector(".caption");
  status.setAttribute("role","status");
  function draw(){
    const hdg=Number(track.value), wind=from.value;
    const answer=taxiInputs(hdg,wind);
    const {side,tail}=answer;
    const quarter=side+(tail?" rear":" front");
    const t=turn.value,p=pitch.value;
    Object.assign(draft,{from:wind,track:track.value,turn:t,pitch:p});
    chart.innerHTML=scene(hdg,wind);
    wheel(!t?0:t==="left"?-.87:.87,p==="forward"?-1:0);
    svg.setAttribute("aria-label",`North up. Taxi ${hdg?"east after":"north before"} the turn. Wind from ${wind}, your ${quarter}. Yoke turn ${t||"unset"}, fore and aft ${p||"unset"}.`);
    const done=t&&p;
    const a=t===answer.turn,b=p===answer.pitch;
    const statusText=!done ? !t?"Which way would you turn the yoke?":"Set the elevator too."
      : a&&b?"Both controls match":a?"Check the elevator":b?"Check the ailerons":"Recheck both controls";
    status.dataset.result=done?(a&&b?"match":"change"):"";
    f.caption("From your "+quarter,statusText);
    const why=tail
      ? `The wind can get under the trailing edges. Turn ${answer.turn}, away from the wind, to lower the ${side} aileron. Push forward to lower the elevator.`
      : `The ${side} wing can lift. Turn ${answer.turn}, toward the wind, to raise the ${side} aileron. Keep the elevator neutral in this nosewheel trainer.`;
    const hint=done ? why+(a&&b?` Compare the ${hdg?"northbound":"eastbound"} leg. What needs to change?`:"")
      : "Set both controls for a nosewheel trainer. The blue arrow shows airflow. Switch taxi directions to see what changes from your seat.";
    f.explain(`<p>${hint}</p><p class="assumptions">Two snapshots at low taxi power. Adjust progressively through the turn. Check your aircraft handbook. <span class="src">AFH 2 · Fig 2-15</span></p>`);
  }
  draw();
  return f;
}
