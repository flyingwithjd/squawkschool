import {renderVoiceButton} from "./voice-setup.js?v=557c2abf23";
import {esc} from "../js/core/util.js?v=557c2abf23";
import {icon} from "./icons.js?v=557c2abf23";
import {airportDiagram} from "./airport-diagram.js?v=557c2abf23";
import {airportColumns,frequencyFields,liveAirport} from "./fields.js?v=557c2abf23";
import {available,directions,directionName} from "./plans.js?v=557c2abf23";
import {degrees,ends,forecasts,flightForecasts,inUse,runwayCaption} from "./runways.js?v=557c2abf23";

const $=id=>document.getElementById(id);
const channel=f=>(+f).toFixed(3);
const cap=s=>s[0].toUpperCase()+s.slice(1);
const type=f=>f.tower?"Towered":"Non-towered";
const station=f=>f.tower?"Tower":"CTAF";
const groups=[
  ["free","Free flight",["free"]],
  ["taxi","Taxi",["taxi","taxi-in","exit-crossing"]],
  ["departure","Departure",["departure","depart-ramp","vectors","delay"]],
  ["pattern","Pattern",["touch","pattern","laps","around","low","stop","option"]],
  ["arrival","Arrival",["inbound","straight","overfly","midfield","arrival","return","transit","around"]]
];
const positions=["ramp","hold","arrival","inbound","clear"];
const positionLabel={clear:"Clear of the runway",ramp:"On the ramp",hold:"Holding short",arrival:"Midfield downwind",inbound:"Inbound"};
const label={
  taxi:"Taxi to the runway","taxi-in":"Taxi to parking",departure:"Depart the area",
  vectors:"Departure with flight following",inbound45:"45° entry",overfly:"Teardrop to a 45° entry",
  midfield:"Direct midfield entry",transit:"Class D transition",return:"Fly in for a touch-and-go"
};
function goalNotes(f){
  const ramp=f.metro?"the north ramp":"the ramp";
  return {
    taxi:f.metro?"Copy the route and holds, or ask for progressive taxi.":f.tower?
      "Request taxi, read back the route and stop short of the runway.":"Announce your taxi and stop short of the runway.",
    "exit-crossing":"Hold short on Bravo, cross with Tower, then switch to Ground.",
    "taxi-in":f.tower?"Start clear of the runway and request taxi to "+(f.metro?"the north ramp.":"the FBO."):"Announce you’re clear and taxi to the ramp.",
    "depart-ramp":"Taxi from "+ramp+" and fly out in a direction you choose.",
    delay:"Ask about the wait and tell Tower when you can be ready.",
    departure:"Start holding short and state your direction of flight.",
    vectors:"Start holding short. Request radar service and work with Departure.",
    pattern:"Taxi from "+ramp+", fly one lap and park.",
    touch:"Start holding short, fly one touch-and-go, then land.",
    laps:"Taxi out for two touch-and-gos and a full stop.",
    around:"Start downwind for a full stop. Go around on final.",
    low:"Fly a low approach, then return for a full stop.",
    stop:"Make a stop-and-go, then a full stop.",
    option:"Ask for the option. Choose your maneuver in flight.",
    inbound:f.tower?"Call Tower from 10 miles out, enter the pattern and land.":"Join downwind on a 45° angle, then land.",
    straight:"Call Tower inbound and report a three-mile final.",
    overfly:"Cross above the pattern and return on the 45°.",
    midfield:"Quiet pattern only. Yield to pattern traffic and arrivals on the 45°.",
    arrival:"Start downwind, land and taxi to "+ramp+".",
    return:"Join the pattern, fly a touch-and-go, then land.",
    transit:"Request a transition through the airspace and report midfield."
  };
}
function positionNotes(f){
  return {
    clear:f.tower?"Call Ground for taxi to parking or back to the runway.":"Report clear and taxi back to the ramp.",
    ramp:f.tower?"Check ATIS and request taxi from Ground.":"Check the wind and announce your taxi on CTAF.",
    hold:f.tower?"Call Tower for departure or pattern work.":"Announce your departure or stay in the pattern.",
    arrival:"Report your position and what you plan to do.",
    inbound:f.tower?"Call Tower from 10 miles out to land or transition.":"Make your first call 10 miles from the airport."
  };
}
export function practiceGroups(field){
  const offered=available(field.id);
  return groups.map(([id,title,ids])=>({
    id,title,goals:ids.map(key=>offered.find(m=>m.id===key)).filter(Boolean)
  })).filter(g=>g.goals.length);
}
function activity(f){
  return `<span class="activity" data-traffic="${f.density}"><svg width="17" height="16" aria-hidden="true" viewBox="0 0 17 16"><path d="M2 14V10M8 14V6M14 14V2" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>${f.density==="quiet"?'<path d="M8 14V6M14 14V2" fill="none" stroke="#455a66" stroke-width="3" stroke-linecap="round"/>':""}</svg>${cap(f.density)}<span class="traffic-word"> traffic</span></span>`;
}
function chart(f){
  return `<span class="mini-chart">${airportDiagram(f)}</span>`;
}
function info(f){
  return `<span class="airport-kind">${icon(f.tower?"tower":"radio",17)}${type(f)}</span>`;
}
function runwayList(f){
  if(f.metro)return "Four runways in two intersecting parallel pairs";
  if(f.id==="KSQM")return "Two parallel runways, 14 Left and Right or 32 Left and Right";
  return runwayCaption(f).replace("RWY","Runway");
}
function airportButton(f){
  return `<button type="button" class="airport-tile" data-airport="${f.id}" aria-label="${esc(f.name)}, ${f.id}, ${type(f)}, ${f.density} traffic" aria-describedby="pavement-${f.id}">
    ${chart(f)}
    <span class="tile-info">
      <span class="tile-name"><strong>${esc(f.name)}</strong><span class="icao">${f.id}</span></span>
      <span class="tile-meta">${activity(f)}<span class="meta-dot"></span><span class="rwy-label">${runwayCaption(f)}</span></span>
      <span class="tile-arrow">${icon("arrow",22)}</span>
    </span>
    <span hidden id="pavement-${f.id}">${runwayList(f)}. ${station(f)} ${channel(f.freq)} MHz.</span>
  </button>`;
}
function airports(root,navigate){
  root.innerHTML=`<div class="launch-heading">
    <div><h1>Choose an airport</h1>
      <button id="first-field" type="button"><span>New to radio?</span> Try a taxi call at Liberty ${icon("arrow",16)}</button>
    </div>
    <div class="warmups" role="group" aria-label="Before your flight">
      <button class="button secondary" id="phonetic-test" type="button" data-warmup="tails" aria-haspopup="dialog">${icon("radio",18)}Phonetic alphabet</button>
      <button class="button secondary" id="test-mic" type="button" data-warmup="mic">Checking voice…</button>
      <span id="voice-notice" class="voice-notice" role="status" aria-atomic="true"></span>
    </div>
  </div>
  <div class="airport-grid">${airportColumns.map(({tower,title,fields})=>
    `<section class="airport-column" aria-labelledby="kind-${tower}">
      <h2 id="kind-${tower}">${icon(tower?"tower":"radio",18)}${title}</h2>
      ${fields.map(airportButton).join("")}
    </section>`).join("")}</div>
  <p class="training-note">Simulated U.S. airports · For training only</p>`;
  renderVoiceButton();
  $("first-field").onclick=()=>navigate("KSQM",{group:"taxi",mission:"taxi"});
  for(const b of root.querySelectorAll("[data-airport]"))b.onclick=()=>navigate(b.dataset.airport);
}
function windChoices(f,mission){
  return `<option value="">Vary each flight</option>`+flightForecasts(f.id,mission).map(({wind,speed})=>{
    const heading=inUse(f.id,wind,speed).heading;
    const runways=mission==="exit-crossing"?inUse(f.id,wind,speed,1).rw:ends[f.id].filter(r=>r.heading===heading).map(r=>r.rw).join(" / ");
    return `<option value="${wind}">${degrees(wind)}° at ${speed} kt · RWY ${runways}</option>`;
  }).join("");
}
function setup(root,f,{settings={},openFlight,backToFields}){
  const choices=practiceGroups(f);
  let group=choices.find(g=>g.id===settings.group)||choices[0];
  let goal=group.goals.find(m=>m.id===settings.mission)||group.goals[0];
  let position=positions.includes(settings.start)?settings.start:"ramp";
  const freq=liveAirport(f).freqs;
  const frequencies=f.tower?[["ATIS",freq.atis],["Ground",freq.ground],["Tower",freq.tower]]:[["AWOS",freq.awos],["CTAF",freq.ctaf]];
  document.title=f.name+" · Squawk Radio";
  root.innerHTML=`<button type="button" id="all-airports" class="text">${icon("back",18)}All airports</button>
    <div class="plan-layout">
      <section class="selected-airport" aria-labelledby="field-title">
        <div id="diagram-panel">${chart(f)}</div>
        <div class="selected-copy">
          <button id="toggle-diagram" class="icon" type="button" aria-label="Airport diagram and frequencies" aria-expanded="false" aria-controls="diagram-panel field-channels">${icon("map")}</button>
          <div class="tile-name"><h1 id="field-title">${esc(f.name)}</h1><span class="icao">${f.id}</span></div>
          <div class="tile-meta">${info(f)}<span class="meta-dot"></span>${activity(f)}</div>
          <dl id="field-channels" class="field-frequencies">${frequencies.map(([key,v])=>`<div><dt>${key}</dt><dd>${channel(v.freq)}</dd></div>`).join("")}</dl>
          <button type="button" class="button secondary wide" id="listen-now" disabled>${icon("headset")}Listen to ${station(f)}</button>
          <p class="join-hint">Join your selected flight whenever you’re ready.</p>
        </div>
      </section>
      <section class="flight-builder" aria-labelledby="plan-title">
        <h2 id="plan-title">What would you like to practice?</h2>
        <div class="practice-tabs" role="group" aria-label="Type of flight">${choices.map(g=>`<button type="button" data-group="${g.id}">${g.title}</button>`).join("")}</div>
        <h3 id="pick-label"></h3>
        <div id="exercises" role="group" aria-labelledby="pick-label"></div>
        <div class="conditions">
          <label for="home-wind">Wind<select id="home-wind">${windChoices(f)}</select></label>
          <label for="home-controls" id="controls-row">Airplane<select id="home-controls">
            <option value="pilot">Map + radio</option><option value="auto">Radio only</option>
          </select></label>
          <label for="home-direction" id="direction-row">Departure direction<select id="home-direction">${directions.map(d=>`<option value="${d}">${cap(directionName(d))}</option>`).join("")}</select></label>
        </div>
        <div class="open-plan"><button id="open-brief" class="button primary wide" type="button" disabled>Open flight briefing ${icon("arrow")}</button></div>
      </section>
    </div>`;
  const wind=$("home-wind"),direction=$("home-direction");
  $("home-controls").value=settings.controls==="auto"?"auto":"pilot";
  if(forecasts(f.id).some(a=>a.wind===Number(settings.wind)))wind.value=settings.wind;
  direction.value=directions.includes(settings.direction)?settings.direction:f.tower?"north":"straight";
  $("toggle-diagram").onclick=e=>{
    const b=e.currentTarget;
    b.setAttribute("aria-expanded",b.getAttribute("aria-expanded")!=="true");
  };
  const plan=()=>({
    field:f.id,mission:goal.id,start:goal.free?position:goal.start,
    ...(goal.free?{controls:$("home-controls").value}:{}),
    ...(goal.away?{direction:direction.value}:{}),
    ...(wind.value?{wind:+wind.value}:{})
  });
  function update(){
    for(const b of root.querySelectorAll("[data-group]"))b.setAttribute("aria-pressed",b.dataset.group===group.id);
    for(const b of $("exercises").children){
      const picked=goal.free?b.dataset.position===position:b.dataset.practice===goal.id;
      b.setAttribute("aria-pressed",picked);
    }
    $("direction-row").hidden=!goal.away;
    const winds=windChoices(f,goal.id);
    if(wind.innerHTML!==winds){
      const old=wind.value;
      wind.innerHTML=winds;
      if([...wind.options].some(o=>o.value===old))wind.value=old;
    }
    // Butler normally runs a busy pattern. The direct crossing exercise
    // deliberately sets up a quiet one and the brief must say so too.
    const density=goal.id==="midfield"?"quiet":f.density;
    const level=root.querySelector(".activity");
    if(level.dataset.traffic!==density)level.outerHTML=activity({...f,density});
    const ground=f.tower&&!goal.free&&goal.id!=="exit-crossing"&&["ramp","clear"].includes(goal.start);
    $("listen-now").innerHTML=icon("headset")+"Listen to "+(ground?"Ground":station(f));
  }
  function option(attr,id,name,note){
    return `<button class="plan-row" type="button" data-${attr}="${id}"><span class="plan-check">${icon("check",14)}</span><span><strong>${esc(name)}</strong><small>${esc(note)}</small></span></button>`;
  }
  function draw(){
    $("controls-row").hidden=!goal.free;
    $("pick-label").textContent=goal.free?"Where do you want to start?":"Choose an exercise";
    const notes=goal.free?positionNotes(f):goalNotes(f);
    $("exercises").classList.toggle("long-list",!goal.free&&group.goals.length>4);
    $("exercises").innerHTML=goal.free?positions.map(id=>option("position",id,positionLabel[id],notes[id])).join(""):
      group.goals.map(m=>option("practice",m.id,m.id==="inbound"&&!f.tower?label.inbound45:label[m.id]||m.label,notes[m.id])).join("");
    update();
  }
  $("all-airports").onclick=backToFields;
  for(const b of root.querySelectorAll("[data-group]"))b.onclick=()=>{
    if(group.id===b.dataset.group)return;
    group=choices.find(g=>g.id===b.dataset.group);
    goal=group.goals[0];
    draw();
  };
  $("exercises").onclick=e=>{
    const b=e.target.closest("button");
    if(!b)return;
    if(goal.free)position=b.dataset.position;
    else goal=group.goals.find(m=>m.id===b.dataset.practice);
    update();
  };
  function launch(action){
    const choice=plan();
    openFlight(choice,action,{...choice,group:group.id,start:position,direction:direction.value});
  }
  $("open-brief").onclick=()=>launch("brief");
  $("listen-now").onclick=()=>launch("monitor");
  draw();
}

export function showHome(root,options){
  const f=frequencyFields.find(item=>item.id===options.field);
  if(!f){airports(root,options.navigate);return;}
  setup(root,f,options);
  return f.id;
}
