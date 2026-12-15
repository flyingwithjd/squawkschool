// Emergency flows: pick a scenario, choose the first action, then step through the rest. Content mirrors the lesson text (AFH 11/18, C172S POH 3).
import { revealInPlace } from "./reveal-in-place.js?v=47afdaca80";
import { htmlScene } from "./kit.js?v=47afdaca80";
import { chips } from "./base.js?v=47afdaca80";
import { h, shuffle } from "../core/util.js?v=47afdaca80";
// scenario: [chip label, cue, first-step options (first is right), why, [steps...], source]
const SETS = {
  fire: [
    ["Engine fire", "In flight in the conventional 172S. Flames at the cowling.", ["Cut off the fuel: mixture idle cutoff, fuel shutoff OFF", "Open the vents to clear the smoke", "Try a restart to blow the fire out"], "Fuel feeds the fire. Starve it first, and don't restart.",
      ["Mixture idle cutoff, fuel shutoff valve OFF", "Fuel pump and master OFF", "Cabin heat and air closed", "100 KIAS (faster within limits if the fire continues)", "Forced landing; don't restart"], "AFH 18 · C172S POH 3"],
    ["Electrical fire", "The smell of burning insulation.", ["Remove electrical power", "Open the vents to clear the smell", "Reset the popped breakers"], "Electricity is the heat source. Take it away, then fight what's left.",
      ["Isolate electrical power per the checklist. In the Nav III example, standby battery then master OFF", "Close vents, heat and air", "Use the extinguisher. Follow the remaining switch steps for this panel", "Ventilate only once the fire is out", "If essential power is needed, follow the restoration procedure. Leave popped breakers open", "Land as soon as possible"], "AFH 18 · C172S POH 3"],
    ["Cabin fire", "Smoke in the cabin from a heater or wiring.", ["Shut down the faulty system", "Open every vent", "Climb to find smoother air"], "Remove the source first. Airflow can feed a fire.",
      ["Shut down the faulty system", "Use the extinguisher", "Ventilate; if smoke gets worse, close the vents immediately", "Land as soon as possible"], "AFH 18"],
  ],
  ctrl: [
    ["No flaps", "Flaps won't extend.", ["Plan a wider, longer pattern", "Dive steeply to make the runway", "Flare extra high to bleed speed"], "No-flap landings need much more runway, up to about 50% more, and a shallower approach.",
      ["Wider, longer pattern so you don't need to dive", "Expect a higher nose on final; it can hide the runway", "Expect more float in the flare", "Don't over-flare and strike the tail"], "AFH 18"],
    ["Split flaps", "A sudden roll as the flaps move.", ["Opposite aileron and rudder to hold control", "Retract the flaps immediately", "Reduce power to idle"], "One flap moved and the other didn't, so you roll toward the wing with the least flap.",
      ["Opposite aileron (can take nearly full) and rudder against the yaw", "Fly the approach faster than normal", "Avoid a crosswind from the side of the extended flap", "Fly it onto the runway; don't flare into an asymmetric stall"], "AFH 18"],
    ["Elevator cable", "The yoke goes slack in one direction.", ["Use trim and power for pitch", "Pull harder on the yoke", "Lower the flaps fully"], "Separate up and down cables mean a break usually leaves partial control, and trim can still move the elevator.",
      ["Lost up-cable: trim nose-up, fly with forward pressure", "Lost down-cable: trim nose-down, fly with back pressure", "Linkage gone: in flight, airflow on the trim tab still moves the free elevator a little", "Jammed elevator: only power and flaps remain"], "AFH 18"],
  ],
  sys: [
    ["Alternator", "LOW VOLTS and the ammeter shows a discharge.", ["Shed load and plan to land", "Keep everything on and continue", "Turn the master off and on repeatedly"], "The battery alone may last only minutes under a heavy load.",
      ["Maintain control and cross-check voltage and current", "Use the charging fault procedure for this airplane", "Reduce nonessential loads as directed", "Communicate early and arrange a timely landing", "Plan for the possible loss of electric flaps and displays"], "AFH 18 · C172S POH 3"],
    ["Static blockage", "In a descent the altimeter lags and the airspeed reads fast.", ["Open the alternate static source", "Pull the pitot heat breaker", "Trust the airspeed and pitch down"], "A static blockage hides until you change altitude.",
      ["Recognize: altimeter lags, VSI shows too little, airspeed reads fast in a descent", "Use the alternate static source as directed by the POH", "Apply the published corrections and cross-check trends", "Glass cockpits: the backups may share the same ports"], "AFH 18"],
    ["Oil pressure", "Low oil pressure with high oil temperature.", ["Prepare for a forced landing and land ASAP", "Climb to cool the engine", "Ignore it if the engine sounds normal"], "Together these mean a failing engine.",
      ["Fly the airplane first", "Turn toward the nearest landing site", "Land as soon as possible, ready for a forced landing", "Use the POH table of indications and causes"], "AFH 18"],
  ],
  imc: [
    ["Inadvertent IMC", "The natural horizon is gone.", ["Wings level on the attitude indicator", "Turn back immediately with a steep bank", "Descend quickly to find the ground"], "Losing the horizon is an emergency even on a clear night. Use the instruments to keep control and ask for help early.",
      ["Accept the emergency. Level the wings and cross-check pitch and airspeed", "Trim and use small corrections", "Declare the emergency to ATC. Give your limitations and ask for help reaching visual conditions", "If a turn is needed, keep bank shallow, at most 10°", "Avoid climbing or descending turns. Verify terrain clearance before any descent"], "AFH 18 · AIM 6-2"],
  ],
  night: [
    ["Engine failure at night", "Quiet, and dark below.", ["Best glide, turn toward an airport", "Turn on the landing light immediately", "Pull up to stretch the glide"], "Same first step as by day: fly the airplane.",
      ["Best glide; turn toward an airport or away from congested areas", "Look for the cause and restart if you can", "Declare the emergency; stay on the frequency you're on unless told to change", "Aim for an unlighted area if you know the terrain is suitable, near public access", "Land into the wind; before-landing checklist", "Landing light on in time to light the terrain", "Slowest airspeed in a normal landing attitude", "After landing: all switches off, get out quickly"], "AFH 11"],
  ],
};
export function mount(host, opts = {}) {
  const set = SETS[opts.set] || SETS.fire;
  const draft = opts.draft || {};
  let {si=0, n=0, picked=null, order=shuffle([0,1,2])} = draft;
  const { F, body } = htmlScene(host,{cls:"em-flow ctrl-top"});
  if (set.length > 1) {
    F.root.insertBefore(F.ctrl, F.stage);
    chips(F.ctrl, set.map((x,i)=>[i,x[0]]), si, v=>{
      if (v===si) return;
      si=v;
      reset();
    }, {label:"Scenario"});
  }
  const prompt=h("p",{class:"hv-q",tabindex:-1});
  const choices=h("div",{class:"em-choices",role:"group","aria-label":"What do you do first?"});
  const outcome=h("div",{class:"hv-out",role:"status"});
  const sequence=h("ol",{class:"hv-steps"});
  const count=h("span",{class:"label","aria-live":"polite"});
  const again=h("button",{type:"button",class:"btn",onclick:()=>{
    reset();
    revealInPlace(prompt);
  }},"Try again");
  const next=h("button",{type:"button",class:"btn pri",onclick:()=>{
    n++;
    advance();
    revealInPlace(sequence.lastElementChild);
  }},"Next step →");
  const steps=h("div",{class:"em-steps"},h("div",{class:"hv-row"},count,again,next),sequence);
  body.append(prompt,h("span",{class:"label"},"What do you do first?"),choices,outcome,steps);
  function reset(){
    n=0;
    picked=null;
    order=shuffle([0,1,2]);
    draw();
  }
  function advance(){
    const all=set[si][4];
    count.textContent="Step "+n+" of "+all.length;
    next.hidden=n===all.length;
    sequence.replaceChildren(...all.slice(0,n).map((t,i)=>
      h("li",{class:"hv-step "+(i===n-1?"on":"done"),tabindex:-1},t)));
  }
  function explain() {
    const example=set[si];
    for(const [index,b] of [...choices.children].entries()){
      b.setAttribute("aria-disabled","true");
      b.setAttribute("aria-pressed",String(order[index]===picked));
      b.classList.toggle("correct",order[index]===0);
    }
    outcome.replaceChildren(h("h4",{},picked===0?"Correct":"That’s not the first action"),
      h("p",{},example[3]," ",h("span",{class:"src"},example[5])));
    steps.hidden=false;
    advance();
  }
  function draw(){
    const example=set[si];
    prompt.textContent=example[1];
    choices.replaceChildren(...order.map(i=>h("button",{class:"btn",type:"button",onclick:()=>{
      if (picked!==null) return;
      picked=i;
      n=1;
      explain();
      revealInPlace(outcome,{focus:null,preview:true});
    }},example[2][i])));
    steps.hidden=true;
    outcome.replaceChildren();
    if(picked!==null) explain();
  }
  F.explain("For practice only. Follow the checklist for your airplane and review the procedure with your instructor.");
  draw();
  F.on(()=>Object.assign(draft,{si,n,picked,order}));
  return F;
}
