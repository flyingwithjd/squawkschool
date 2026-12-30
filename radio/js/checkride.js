// These are simulator response windows, not prescribed ATC time limits.
// An absolute deadline survives re-rendering, tuning, open maps and tab changes.
export function responseClock(display,expire,now=()=>performance.now(),limit=()=>Infinity){
  let deadline=0,grace=false;
  function clear(){
    deadline=0;
    display.textContent="Live";
    display.classList.remove("urgent");
  }
  function tick(){
    if(!deadline)return true;
    const left=Math.ceil((Math.min(deadline,limit())-now())/1000);
    if(left<=0){
      clear();
      expire();
      return false;
    }
    display.classList.toggle("urgent",left<=5);
    display.textContent=left+"s";
    return true;
  }
  function start(step,typing,tuning=false){
    const window=step.kind==="listen"?15:
      (step.kind==="readback"?15:22)+(typing?20:0)+(tuning?8:0);
    deadline=now()+window*1000;
    grace=false;
    tick();
  }
  function released(){
    if(!deadline || grace || !tick())return;
    // A recording released in time may still be decoding locally.
    deadline=Math.max(deadline,now()+3500);
    grace=true;
  }
  return {start,clear,tick,released};
}

// Derive the brief from the student's own requests. A visitor's intentions
// and a controller's future clearances never belong in the student's plan.
export function landingPlan(steps,index,intents=[]){
  // Suspend the landing brief during a go-around. The student owns a
  // CTAF decision, but must still listen for any tower instructions.
  const here=steps[index];
  const goAround=s=>s?.evalSpec?.keywords?.some(k=>k.any?.includes("go around"));
  if(here?.evalSpec?.ctafGoAround)return {now:"Go around"};
  if(goAround(here) || (here?.kind==="listen" && goAround(steps[index+1])) ||
     (here?.kind==="taxi" && goAround(steps[index-1])))return null;
  const names={tng:"Touch-and-go",full:"Full stop",low:"Low approach",stopgo:"Stop-and-go"};
  let current=null,passed=false;
  for(const [i,step] of steps.entries()){
    // An in-flight change is revealed at that checkpoint, never in the
    // initial brief as a planned second circuit.
    if(step.planChange){
      if(i>index)break;
      current={now:step.planChange};
    }
    if(step.kind==="transmit"){
      const keys=step.evalSpec?.keywords || [];
      const has=word=>keys.some(k=>!k.intent && !k.optional && k.any?.includes(word));
      const choice=keys.some(k=>k.intent);
      const requested=choice ? names[intents[step.lap || 0]] :
        has("option") ? "Request the option" : has("touch and go") ? names.tng : has("full stop") ? names.full : null;
      if(choice || requested){
        if(passed){
          if(current.now===names.tng && requested===names.full)current.next=names.full;
          break;
        }
        if(!current || i<=index)current={now:requested || "Full stop or touch-and-go",choice:!requested};
      }
    }
    // A lap may include multiple reports of the same intention. Only
    // completing the actual landing / low pass changes to the next lap.
    const path=step.replyPath || step.choices?.find(c=>c.correct)?.path;
    if(path?.some(id=>/^rwy_.*_td$|^low_30$|^go_around$/.test(id))){
      if(i<index)current=null;
      else if(!current || passed)break;
      else passed=true;
    }
  }
  if(current?.now==="Request the option" && here?.kind!=="transmit")return null;
  return current;
}

// Only facts the pilot would know without the instructor. In particular,
// never expose the contents of an incoming clearance or an expected readback.
export function missionFacts(step,meta,node,run,weather,plan){
  // Even under time pressure, the pilot knows their own plan and what
  // they can see. Never give away the controller's pending instruction.
  if(meta.local)return step.pilotGoal || "";
  if(step.id==="decline" && meta.id==="liberty-full-stop")return "Too high for a stable short approach.";
  if(step.id==="decline-lahso")return "Student pilot on final. You need the full runway.";
  if(step.id==="check-alignment")return "The lights directly ahead are blue. The approach is unstable.";
  if(step.id==="alignment-report")return "You’ve started a go-around.";
  if(step.id==="verify-position")return "Your holding point differs from what you heard.";
  if(step.id==="ground-cargo")return "Clear of the runway. Destination is the cargo ramp on Zulu.";
  if(step.kind==="readback"){
    if(step.id.startsWith("intersection-"))return "Your takeoff calculation requires the entire runway.";
    if(step.evalSpec?.trafficReport==="unseen")return "You can’t see the reported traffic.";
    return "";
  }
  if(step.kind==="taxi")return "";
  const id=step.id;
  const field=["KSQA","KSQT","KSQF"].includes(meta.airportId);
  const goals={
    "sqf-first-flight":node.ground?"Fly a right-hand circuit.":"",
    "sqf-dep":"Departure to the north.",
    "county-go-around":"Your plan is a full stop.",
    "twin-departure-gap":"Northbound departure.",
    "liberty-full-stop":"One right-hand circuit, then a full stop.",
    "regional-revision":"Ready to taxi for departure.",
    "field-to-regional":meta.arrival ? (id==="following"?"Flight following to Regional.":"") : "Northbound departure for Regional.",
    "sqr-cold-dep":"VFR departure to the west.",
    "regional-to-twin":"VFR departure to the west for Twin Star.",
    "sqf-busy-saturday":id==="ctaf-sequence" ? "You see the straight-in traffic. You’ll follow it." : "",
    "radio-intersection":"You need the full runway for performance."
  };
  let task=goals[meta.id]||"";
  if(/^(taxi-0|call-ground-hs|ramp-1)$/.test(id))task="Ready to taxi for departure.";
  if(/^(check|verify)$/.test(id))task="You’re unsure of your landing clearance.";
  if(/^unfamiliar/.test(id))task="Stopped. You’re unsure how to reach the runway.";
  if(/^intersection/.test(id))task="Your takeoff calculation requires the entire runway.";
  if(/^unstable/.test(id))task="High and fast. You’ve discontinued the approach.";
  if(/^wait-/.test(id))task="Ready for departure. Landing traffic has priority.";
  if(/^occupied-/.test(id))task="The runway is occupied. You’re discontinuing the approach.";
  if(id==="go-around" && meta.id==="county-go-around")task="You’ve started a go-around. You’ll stay in the pattern.";
  if(id==="tower-luaw-call")task="Ready for departure at the assigned entry.";
  if(/^short-/.test(id))task="Run-up complete. Ready for departure.";
  if(/^spacing/.test(id))task="Traffic in sight. Extend downwind to follow.";
  if(/^merge/.test(id))task="Traffic in sight. Stay outside the pattern until you can follow.";
  if(/^distance|^finish/.test(id))task="This landing ends your flight.";
  if(/^touch|^circuit/.test(id))task="You plan a touch-and-go.";
  if(/^option|^opt-request/.test(id))task="You want the option.";
  if(/^closed|^local|^crosswind/.test(id))task="You’re staying in the pattern.";
  if(/^depart-/.test(id))task="Departure to the north.";
  if(/^entry-|^initial|^inbound|^st-call/.test(id))task="Inbound for landing.";
  if(step.kind==="transmit" && node.ground && /clear|parking|ramp$/.test(id))task="Destination is the FBO ramp.";
  if(/^exchange/.test(id)){
    if(step.evalSpec?.altitude)task="Inbound to land and park.";
    else if(node.ground)task=field?"Destination is the FBO ramp.":"Ready for departure.";
    else task="";
  }
  const conditions=[];
  if(field){
    if(step.evalSpec?.altitude && /^(?:ctaf-10mi|rk-10mi|inbound-|overfly-)/.test(id)){
      const altitude=step.evalSpec.altitude.toLocaleString("en-US");
      const entry=id.startsWith("overfly-")?"overfly midfield above the pattern for":"join";
      task=`At ${altitude} ft. Plan to ${entry} right downwind.`;
    }
    if(id.endsWith("-tng-crosswind"))task="Turning right crosswind. You’re staying in the pattern.";
    if(meta.id==="twin-departure-gap"){
      if(id==="away")return "Six miles north. You’ve left the pattern and are continuing northbound.";
      if(id==="holding")task="Remain behind the hold line for the arrival.";
    }
    const runway=plan.text("Runway 30");
    if(!node.area?.includes(runway))conditions.push(runway);
    conditions.push(plan.text("Right traffic"));
  }
  if(step.evalSpec?.atis && !run.steps.some(s=>s.freqKey==="atis"))conditions.push("ATIS "+weather.atisWord);
  // Authored goals have already been rotated with the rest of the scenario.
  if(step.pilotGoal || task)conditions.push(step.pilotGoal || plan.text(task));
  return conditions.join(" · ");
}
