// Pilot category and class under 14 CFR 61.5. These are visual comparisons,
// not a determination that any individual may fly the pictured aircraft.
import { h } from "../core/util.js?v=4b124b0b31";
import { chips } from "./base.js?v=4b124b0b31";
import { weatherWindow } from "./weather-window.js?v=4b124b0b31";
import { ink, gold, grid, label, line, muted, group } from "./plot.js?v=4b124b0b31";
import { profile } from "./rating-art.js?v=4b124b0b31";

const pairs=[
  ["nose","tail","same","Two landplanes, one rating",
    "Both are single-engine land airplanes. The main wheels sit farther forward on the tailwheel airplane. That changes how you steer it on the ground, but your category and class stay the same.",
    "If you’ve only flown nosewheel airplanes, you’ll need tailwheel training and a logbook endorsement before acting as pilot in command. See § 61.31(i)."],
  ["nose","floats","class","One engine, different surfaces",
    "The airplane category stays the same. Trading wheels for straight floats changes the class from single-engine land to single-engine sea.",
    "For a private pilot, a tailwheel endorsement won’t add a seaplane rating. Look for single-engine sea on the certificate."],
  ["helicopter","gyro","class","Two classes of rotorcraft",
    "The helicopter uses engine-driven rotors to move forward. The gyroplane’s propeller pushes it along while airflow keeps the lifting rotor turning.",
    "A gyroplane can spin up its rotor before takeoff. The clue is what drives it in flight."],
  ["balloon","airship","class","Both are lighter than air",
    "Buoyancy supports both aircraft. The airship has engine power and can steer. The hot-air balloon uses a burner for heat and drifts with the air.",
    "Balloon and airship are two classes within the lighter-than-air category."],
  ["helicopter","tilt","category","Compare them in cruise",
    "The helicopter is a rotorcraft. This tiltrotor can lift off vertically on powered rotors, then fly on its fixed wing with the rotors tilted forward.",
    "That change in how it gets lift makes this example powered-lift, a separate pilot category."],
  ["nose","glider","category","Airplane and glider",
    "Both use fixed wings. The glider’s free flight doesn’t depend primarily on an engine, so it belongs in its own category.",
    "A glider can even have a motor. Looking for a propeller alone won’t settle this one."],
  ["trike","chute","category","Two categories on similar wheels",
    "The trike pilot steers by shifting the carriage relative to the wing. On the powered parachute the wing inflates as the aircraft moves. The pilot steers with lines.",
    "Weight-shift-control aircraft and powered parachutes have separate categories. Each has land and sea classes."]
];
const names={
  nose:["Nosewheel"],tail:["Tailwheel"],floats:["Straight","floats"],helicopter:["Helicopter"],gyro:["Gyroplane"],
  tilt:["Tiltrotor"],balloon:["Hot-air","balloon"],airship:["Airship"],glider:["Glider"],trike:["Weight-shift","trike"],chute:["Powered","parachute"]
};
const description={
  nose:"A single-engine airplane with two main wheels and a nosewheel.",
  tail:"A single-engine airplane with the main wheels farther forward and a tailwheel.",
  floats:"One propeller and pontoons on the water.",
  helicopter:"A powered main rotor and a small tail rotor.",
  gyro:"A rotor above the cabin and a pusher propeller behind it.",
  tilt:"Rotors that can tilt forward above a fixed wing.",
  balloon:"A basket below a heated envelope.",
  airship:"A gas envelope with fins, a cabin and a propeller.",
  glider:"Long fixed wings on a slender fuselage with no engine in this example.",
  trike:"A carriage suspended from a framed delta wing.",
  chute:"A carriage suspended on lines from an inflated canopy."
};
const choices=[["category","Category"],["class","Class only"],["same","Neither"]];
function row(kind,y){
  const title=names[kind];
  return group(profile(kind,4,1)+line(232,20,232,91,muted,.9)+
    title.map((t,i)=>label(296,61+23*i-(title.length-1)*11.5,t,ink,"middle",15)).join(""),0,y);
}
export function mount(host,{draft={}}={}) {
  const {F,draw}=weatherWindow(host,"pilot-ratings","Pilot ratings",228,"§ 61.5");
  let index=draft.index??0;
  const prev=h("button",{class:"chip prev-pair",type:"button",onclick:()=>step(-1)},"‹ Previous");
  const next=h("button",{class:"chip next-pair",type:"button",onclick:()=>step(1)},"Next ›");
  const count=h("span",{class:"pair-count","aria-live":"polite"});
  const result=h("div",{class:"pair-prompt",role:"status"});
  F.ctrl.append(h("div",{class:"pair-nav"},prev,count,next),result);
  const rating=chips(F.ctrl,choices,draft.pick,render,{label:"Broadest change in pilot rating"});
  function step(delta){
    index=(index+delta+pairs.length)%pairs.length;
    rating.set(null);
    render();
  }
  function render(){
    const [a,b,key,title,why,remember]=pairs[index], pick=rating.value;
    Object.assign(draft,{index,pick});
    count.textContent=`${index+1} of ${pairs.length}`;
    const answer={same:"Same category and class.",class:"Only the class changes.",category:"The category changes."}[key];
    const feedback=pick===key?"Correct. ":{
      category:"Check the aircraft family. ",
      class:"Check whether the category stays the same. ",
      same:"Look again at what supports each aircraft. "
    }[pick];
    result.textContent=pick?feedback+answer:"What changes on your pilot certificate?";
    result.classList.toggle("matched",pick===key);
    result.classList.toggle("retry",!!pick&&pick!==key);
    const alt=[a,b].map(k=>names[k].join(" ")+". "+description[k]).join(" ");
    const art='<g opacity=".48">'+grid(0,0,360,228,16,10)+'</g>'+line(0,114,360,114,muted,1)+
      line(0,114,12,114,gold,2)+row(a,1)+row(b,115);
    draw(art,alt,pick?title:"Compare the two aircraft",
      pick?why:"Start with the category, such as airplane or rotorcraft. If it stays the same, check the class. What supports each aircraft in flight, and how does it land?",
      pick?remember:"A pilot can hold the right rating and still need additional training. The drawings use different scales.");
  }
  render();
  return F;
}
