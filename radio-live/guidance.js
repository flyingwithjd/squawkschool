// Short listening cues only. The example and the details of a clearance
// live in Help. Nothing here sends a call, moves the airplane or grades it.
const prompts={
  atis:"Confirm the ATIS letter",spot:"Give your position",bayQuery:"Do you need a run-up?",
  bayConfirm:"Confirm your run-up plan",groundPlan:"Give your departure plan",
  bay:"Read back the route",via:"Read back the route",proceed:"Read back the route",
  first:"Confirm the first turn",second:"Read back the next turn",last:"Read back the hold",
  bayExit:"Read back the hold",taxiLimit:"Read back the hold",limit:"Read back the hold",
  parkingChoice:"Choose parking or taxi back",taxiBack:"Read back the route",
  runupReady:"Report when ready",switch:"Confirm the handoff",direction:"Give your departure plan",
  hold:"Read back the hold",lineup:"Confirm line up and wait",inPosition:"Confirm you’ll wait",
  takeoff:"Read back the clearance",land:"Read back the clearance",go:"Report the go-around",
  traffic:"Report whether you see traffic",intend:"Say what you plan to do",
  follow:"Confirm who you’ll follow",extend:"Confirm the extension",
  vector:"Read back the assignment",radarTraffic:"Report whether you see traffic",
  crosswind:"Announce crosswind",base:"Announce base",final:"Announce final",
  surfaceHold:"Confirm the hold",bayHold:"Confirm the hold",exit:"Read back the exit",
  released:"Acknowledge the change",reportNext:"Confirm where to report"
};
export function nextStep(flight){
  const w=flight.world,{field,need,air}=w;
  if(flight.monitoring||w.done||w.receivingWeather||need==="tune"||w.canChoose)return;
  if(!flight.com.onChannel)return ["Check COM","Return to "+flight.com.find(flight.com.expected).name];
  if(air.active?.own)return ["Listen",w.label+" is calling you"];
  if(air.active)return ["Listen","Wait for a gap"];
  if(air.missed&&air.missed===air.lastOwn)return ["Your turn","Ask for the call again"];
  if(w.pending)return ["Listen","Wait for "+w.label];
  if(w.gettingWeather&&!w.observation.received)return ["Weather","Tune ATIS for the letter"];
  // A CTAF final call or a late landing clearance can coincide with
  // the requested go-around. Match the call currently shown in Help.
  if(flight.goAroundDue)return ["Your turn","Report the go-around"];
  if(need==="listen"&&!w.question)return ["Listen",field.tower?"Monitor "+w.label:"Monitor traffic"];
  let action=prompts[need];
  if(need==="taxiRead"){
    const r=w.surfaceRoute,item=r?.issued;
    if(item&&(item.wait||r.holdDue===item))action="Read back the hold point";
    else action=(item?.cross?"Read back the crossing":"Read back the route")+(item?.hold?" and hold point":"");
  }
  if(["bayExit","taxiLimit","limit"].includes(need))action="Read back route and hold point";
  if(need==="entryWeather")action="Confirm the ATIS letter";
  if(need==="runupReady"&&!field.tower)action="Announce taxi from run-up";
  if(need==="switch")action=w.squawkAssigned?"Read back code and frequency":"Read back Tower’s frequency";
  if(need==="exit")action=w.exitTurn?"Read back exit and frequency":"Read back Ground’s frequency";
  if(need==="exitOnly")action=w.own.phase==="clear"?"Report clear to Tower":"Read back the exit";
  if(need==="takeoff"&&w.askDeparture)action="Read back and give direction";
  if(need==="ramp")action=field.tower?"Request taxi":"Announce your taxi";
  if(need==="clear")action=field.tower?"Call Ground for taxi":"Report clear of the runway";
  if(need==="inbound")action=field.tower?"Call Tower with your position":"Announce your arrival";
  if(need==="departure"){
    if(!field.tower&&(w.ahead||w.blocked))return ["Listen","Check runway traffic"];
    action=field.tower?"Call Tower when ready":"Announce your departure";
  }
  if(!action){
    const h=flight.help();
    if(!h.example)return ["Listen",field.tower?"Monitor "+w.label:"Monitor traffic"];
    action=h.title;
  }
  return [w.repair?"Try again":"Your turn",action];
}

// A follow-up such as “Did you copy?” is not the clearance. Surface
// only a transmission actually received on this visit to this station.
export function lastInstruction(w){
  if(!w.field.tower||!w.com.onChannel||w.receivingWeather)return;
  const relevant=q=>q.own&&q.visit===w.com.visit&&q.station===w.tuned&&!q.cut&&!q.offset;
  const current=w.air.lastOwn;
  if(current){
    if(w.air.missed===current)return;
    // Prefer the latest complete repeat, including a changed traffic
    // report or a newly shortened address. A reminder has no such link.
    return w.air.received.findLast(q=>relevant(q)&&(q.serial===current.serial||
      q.repeatOf===current.serial&&q.serial!==w.air.active?.serial));
  }
  return w.air.received.findLast(relevant);
}

// Only offer a recovery the current controller will understand.
// In particular, “stand by” on a takeoff clearance can give up the
// departure slot. Never advertise that as extra copying time.
export function recoveryCalls(w,h){
  if(!w.field.tower||!w.com.onChannel||w.receivingWeather||!w.air.lastOwn||
      w.pending||w.done||["listen","tune"].includes(w.need))return [];
  if(w.air.missed===w.air.lastOwn)return [];
  const id=w.air.short?w.cs.abbrevSpoken:w.cs.fullSpoken;
  const choices=[];
  function suggest(title,words,act){
    const text=id+", "+words+".";
    if(text===h.example||text===h.alternative)return;
    const answer=w.preview(text);
    if(!answer.issue&&answer.act===act)choices.push({title,text});
  }
  suggest("Ask for a slower repeat","say again slowly","repeat");
  const item=w.surfaceRoute?.issued;
  if(w.need==="taxiRead"&&item&&!item.wait&&w.surfaceRoute.holdDue!==item){
    suggest("Ask for time to write","stand by","copyTime");
  }else if(w.need==="vector")suggest("Ask for time to copy","stand by","copyLater");
  return choices;
}

export function firstCallTip(w){
  if(w.calls||w.air.lastOwn||w.pending||w.receivingWeather||!w.com.onChannel)return "";
  if(!w.field.tower)return "Give your callsign and say the airport name at the start and end.";
  if(w.need==="ramp")return (w.observation.received?"":"Listen to ATIS first. ")+
    "Give your full callsign. “Information "+w.weather.atisWord+"” tells Ground which report you heard.";
  if(w.need==="clear")return "Start with Ground and your full callsign. Include the runway and exit taxiway.";
  if(["departure","inbound","report"].includes(w.need))return "Start with Tower and your full callsign.";
  return "";
}

// Compare only the student's last transmission on this visit. An old
// error must not follow a student through a handoff or a later clearance.
export function previousAttempt(w){
  if(!w.com.onChannel||w.done||w.receivingWeather)return;
  const q=w.air.received.findLast(q=>q.key==="pilot");
  if(!q?.hint||q.changed||q.visit!==w.com.visit||q.station!==w.tuned)return;
  const last=w.air.lastOwn;
  if(w.repair===q.hint||last?.key==="tower.correctShort"&&q.serial<last.serial&&w.need==="hold")return q;
}
