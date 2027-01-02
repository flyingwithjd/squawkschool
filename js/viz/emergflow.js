// Emergency flows: pick a scenario, choose the first action, then step through the rest. Content mirrors the lesson text (AFH 11/18, C172S POH 3).
import { revealInPlace } from "./reveal-in-place.js?v=026efb1c50";
import { htmlScene } from "./kit.js?v=026efb1c50";
import { chips } from "./base.js?v=026efb1c50";
import { h, s, shuffle } from "../core/util.js?v=026efb1c50";
import { clue,comparison } from "./emergency-clues.js?v=026efb1c50";
// scenario: [chip label, cue, first-step options (first is right), why, [steps...], source]
const SETS = {
  fire: [
    ["Cowling", "You see flames on the cowling in flight. The round-gauge 172S is under control.", ["Cut off mixture and shut off the fuel supply", "Leave fuel on and turn off the ignition", "Open the cabin heat to check for smoke"], "Fuel can feed the fire. Remove the fuel supply and prepare to land without power. Keep the engine shut down even if the flames disappear.",
      ["Pull the mixture to idle cutoff, then pull the fuel shutoff valve off.", "Switch off the auxiliary fuel pump and master.", "Close cabin heat and air. The overhead vents are excepted in this engine fire procedure.", "Establish 100 KIAS. If the fire persists, use the handbook guidance for increasing glide speed within limits.", "Carry out the forced landing without restarting the engine."], "AFH 18 · 172SIM §3"],
    ["Panel", "You smell burning insulation and see smoke from behind the panel in the G1000 172S.", ["Isolate standby and main electrical power", "Reset breakers until you find the faulty circuit", "Open cabin air to draw smoke off the panel"], "The standby battery can keep a circuit energized after the master is off. The Nav III checklist accounts for both power sources.",
      ["Turn off standby battery, then master.", "Close vents. Push cabin heat and cabin air controls in to prevent drafts.", "Use the extinguisher if available. Follow the checklist to turn off both avionics buses and remaining switches except magnetos.", "Once certain the fire is out, ventilate as directed.", "Head for the nearest suitable landing area. Only restore power if essential, with the fire out, using the aircraft procedure. Leave open breakers out."], "172SPHBUS-04 §3"],
    ["Cabin", "Fabric is smoldering on the rear seat. This 172S has the round-gauge panel.", ["Master off, close vents, cabin air and heat, then use the extinguisher", "Open vents and cabin air, then use the extinguisher", "Leave power on and move the fabric to the baggage area"], "The cabin fire procedure removes electrical power and reduces drafts while you fight the fire. Ventilation helps clear the cabin once the fire is out.",
      ["Switch off the master.", "Close vents, cabin air and heat.", "Use the extinguisher.", "When sure the fire is completely out, ventilate the cabin.", "Land as soon as possible and have the airplane inspected."], "172SIM §3"],
  ],
  ctrl: [
    ["No flaps", "Both flaps stay up. The planned runway is short and a longer one is available.", ["Recheck performance and set up for more runway", "Use the usual full-flap speed and touchdown point", "Keep the steep approach and dive to make the threshold"], "Without the extra drag, the airplane can float farther. The correct approach speed may also be higher. Choose a runway with room to stop.",
      ["Check the airplane’s procedure, performance and speed.", "Allow more time and distance to set up a shallower approach.", "Anticipate a higher nose attitude on final. Guard against extra speed, float and an excessive flare."], "AFH 18"],
    ["Uneven flaps", "As you select flaps the airplane rolls left and yaws. The right flap is down.", ["Control the roll and yaw while protecting airspeed", "Cycle the flap switch before correcting the bank", "Reduce speed to your normal full-flap target"], "Extra lift on the right rolls you left. Extra drag on the right can yaw you right. Oppose each motion with the appropriate control.",
      ["Use aileron against the roll and rudder against the yaw. You may need substantial control deflection.", "Follow the aircraft procedure. Avoid a crosswind from the extended-flap side because you may have very little roll authority left.", "Keep the extra speed margin described in the handbook. Avoid an excessive flare and stay safely above the flaps-up stall speed at touchdown."], "AFH 18"],
    ["Elevator cable", "In the handbook’s two-cable example, pushing lowers the nose but pulling has no effect.", ["Use nose-up trim and modulate forward pressure", "Use nose-down trim and pull against it", "Keep pulling harder until the nose rises"], "The down cable still works. Nose-up trim supplies the missing tendency to pitch up. Forward pressure can oppose it.",
      ["Keep control with the remaining cable and trim. Check the aircraft procedure.", "Adjust forward pressure to control pitch. Relaxing it allows the nose to rise in this example.", "Distinguish this from a jammed elevator. A trim tab needs a movable elevator to deflect it."], "AFH 18"],
  ],
  sys: [
    ["Alternator", "In cruise you see LOW VOLTS and a steady discharge. There’s no smoke or odor.", ["Use the charging checklist and conserve power as directed", "Cycle the alternator repeatedly until voltage recovers", "Keep all equipment on to verify how long the battery will last"], "The battery may be supporting the entire load. Its remaining time is uncertain. Preserve the equipment you need to land.",
      ["Maintain control and confirm the voltage and current indications.", "Use the checklist that matches the panel. Avoid repeated resets.", "If charging does not return, shed nonessential loads as directed, communicate early and arrange a prompt landing.", "Plan for the possible loss of electric flaps, radios and displays."], "AFH 18 · 172S POH §3"],
    ["Static source", "In a steady descent, the altimeter lags high, the vertical speed indicator lags and the airspeed reads fast.", ["Use the alternate static source per the 172S checklist", "Rely on pitot heat alone to clear the static source", "Follow the high airspeed indication and raise the nose"], "Outside pressure rises in descent. If the static line traps lower pressure, indicated altitude and airspeed can both be too high.",
      ["Keep control by reference to reliable attitude and power cues.", "In this airplane, pull the alternate static source on.", "Check the Section 5 corrections and compare independent indications. Standby instruments may use the same ports."], "PHAK 8 · 172S POH §3"],
    ["Oil pressure", "Oil pressure drops to zero and oil temperature climbs in your 172S.", ["Reduce power and select a forced-landing site", "Increase power to check for a gauge fault", "Keep cruise power while looking for an airport"], "The two readings together warn of possible imminent engine failure. Preserve a reachable place to land.",
      ["Reduce power immediately and select a suitable field.", "Use only the minimum power needed to reach that site.", "Be ready for the engine to stop. Get assistance as time permits."], "172S POH §3"],
  ],
  imc: [
    ["Inadvertent IMC", "Cloud hides the horizon. You feel level, but the attitude indicator shows a shallow right bank. Your instruments are working normally.", ["Level the wings by reference to the instruments", "Make a sharp turn back toward the last clear area", "Start down to look for landmarks under the cloud"], "A gradual bank can feel level. Follow reliable instruments and cross-check pitch and airspeed so a turn doesn’t tighten into a spiral.",
      ["Restore wings-level flight, check pitch and airspeed, and trim.", "Make small corrections. Don’t follow the sensation of turning.", "Once in control, promptly make a level 180° turn back toward the clear air you left. Use the shallowest practical bank, up to 10° in the handbook example. If you know the way back is blocked or can’t hold control in a turn, stay straight and level.", "Declare the emergency to ATC as soon as you can. Describe your instrument experience and equipment and ask for help returning to visual conditions.", "Avoid combining turns with altitude changes. Confirm safe terrain clearance before descending."], "AFH 18 · AIM 6-2"],
  ],
  night: [
    ["Power loss", "The engine goes quiet. Two rows of lights are visible beyond a dark area. What comes first?", ["Establish best glide and identify a reachable site", "Turn for the lights before checking glide range", "Keep altitude while searching for the cause"], "Here’s the same view with the terrain revealed for review. Wires and water were hidden. The lights ahead might be beyond gliding range.",
      ["Protect glide speed. Select a suitable area in reach using known terrain and wind.", "Use the aircraft emergency checklist. Attempt a restart only if appropriate and time permits.", "Call for help while able. Give your position and intentions.", "Check wind and obstacles again. A site near public access can help rescuers.", "Prepare for landing. Check the landing light and use it in time to see the terrain.", "Stay in control through touchdown. Secure the airplane and evacuate as appropriate."], "AFH 11"],
    ["Low volts", "In night VFR cruise the 172S NAV III engine runs normally. LOW VOLTS stays on after the checklist attempt to restore charging. No smoke. What now?", ["Follow the load reduction checklist and plan a prompt landing", "Repeat the alternator reset while the main battery still works", "Leave the loads on until the standby battery takes over"], "The minus sign shows current leaving the main battery. Without charging, every load draws on the energy left for the approach and landing.",
      ["Maintain control and keep a flashlight ready. Use the checklist for a persistent warning. Don’t repeat the reset.", "Reduce loads immediately in the specified order. The checklist includes radio selections before turning off an avionics bus.", "Plan to land as soon as practical. Communicate while able. The standby battery powers only the essential bus.", "Conserve power for landing. In this version, defer flap extension until a successful landing is assured and use the light as required."], "C172S NAV III POH 3, 7"],
  ],
};
export function mount(host, opts = {}) {
  const set = SETS[opts.set] || SETS.fire;
  const draft = opts.draft || {};
  let {si=Math.max(0,set.findIndex(([name])=>name===opts.initial?.case)), n=0, picked=null, order=shuffle([0,1,2])} = draft;
  const { F, body } = htmlScene(host,{cls:"em-flow ctrl-top"});
  if (set.length > 1) {
    F.root.insertBefore(F.ctrl, F.stage);
    chips(F.ctrl, set.map((x,i)=>[i,x[0]]), si, v=>{
      if (v===si) return;
      si=v;
      reset();
    }, {label:"Scenario"});
  }
  const picture=s("svg",{class:"em-clue",viewBox:"0 0 360 158",role:"img"});
  const prompt=h("p",{class:"hv-q",tabindex:-1});
  const choices=h("div",{class:"em-choices",role:"group","aria-label":"What takes priority?"});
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
  body.append(h("div",{class:"em-evidence"},picture,prompt),
    h("div",{class:"em-actions"},h("span",{class:"label"},"What takes priority?"),choices),outcome,steps);
  function reset(){
    n=0;
    picked=null;
    order=shuffle([0,1,2]);
    draw();
  }
  function advance(){
    const all=set[si][4];
    n=Math.min(n,all.length);
    count.textContent="Step "+n+" of "+all.length;
    next.hidden=n===all.length;
    sequence.replaceChildren(...all.slice(0,n).map((t,i)=>
      h("li",{class:"hv-step "+(i===n-1?"on":"done"),tabindex:-1},t)));
  }
  function explain() {
    if(opts.set==="night"&&si===0) evidence(true);
    const example=set[si];
    for(const [index,b] of [...choices.children].entries()){
      b.setAttribute("aria-disabled","true");
      b.setAttribute("aria-pressed",String(order[index]===picked));
      b.classList.toggle("correct",order[index]===0);
    }
    outcome.replaceChildren(h("h4",{},picked===0?"Good priority":"Recheck the priority"),
      h("p",{},example[3]," ",h("span",{class:"src"},example[5])));
    const result=comparison(opts.set,si);
    if(result){
      const [art,description]=result;
      const pair=s("svg",{class:"em-result",viewBox:"0 0 360 134",role:"img","aria-label":description});
      pair.style.cssText="display:block;width:100%;max-width:440px;margin:12px auto 0";
      pair.innerHTML=art;
      outcome.append(pair);
    }
    steps.hidden=false;
    advance();
  }
  function evidence(reveal){
    const [art,description]=clue(opts.set||"fire",si,reveal);
    picture.setAttribute("aria-label",description);
    picture.innerHTML=art;
  }
  function draw(){
    const example=set[si];
    evidence(false);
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
