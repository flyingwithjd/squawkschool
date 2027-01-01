import {voiceLabel,voiceTransfer} from "./voice-setup.js?v=557c2abf23";
import {closingCall,announce} from "./last-call.js?v=557c2abf23";
import {nextStep,practiceHint} from "./guidance.js?v=557c2abf23";
import {tuner} from "./tuner.js?v=557c2abf23";
import {Flight,configuration,locationOf} from "./flight.js?v=557c2abf23";
import {assignFlight} from "./roster.js?v=557c2abf23";
import {compassName} from "./routes.js?v=557c2abf23";
import {pilotPanel} from "./pilot-panel.js?v=557c2abf23";
import {createChart} from "./chart.js?v=557c2abf23";
import {flightSlots} from "./flight-slots.js?v=557c2abf23";
import {warmLanguage} from "./service.js?v=557c2abf23";
import {Receiver} from "./receiver.js?v=557c2abf23";
import {callExamples} from "./call-examples.js?v=557c2abf23";
import {sheets} from "./sheets.js?v=557c2abf23";
import {$,icon,text,attr,esc,html,show,button,time,channel,stationName,setBrief,renderSpeaker,heightTrace} from "./ui.js?v=557c2abf23";

const key="sqs.radio.live.v1";
function read(name){
  try{return JSON.parse(localStorage.getItem(name))||{};}catch{return {};}
}
function preferences(){
  const prior=read("sqs.radio.v1"),p=read(key);
  const start=configuration({tail:p.tail??prior.tail,type:p.type??prior.type,seed:100});
  return {tail:start.tail,type:start.type,rotate:p.rotate??(start.tail==="N172SP"),
    hints:p.hints!==false,pauseReplies:p.pauseReplies===true,cc:p.cc===true,notes:p.notes!==false,fast:p.fast===true,clean:(p.clean??prior.clean)===true,
    volume:Math.max(.1,Math.min(1,Number(p.volume??prior.radioVolume)||.84)),
    overlap:["off","busy"].includes(p.overlap??prior.overlap)?p.overlap??prior.overlap:"occasional",
    rate:[.8,.9,1,1.1].includes(p.rate??prior.rate)?p.rate??prior.rate:1};
}
// Created on first entry into a flight. Return to the chooser without
// leaving a recorder, audio playback or animation loop running.
export function createRadio(){
  const prefs=preferences();
  let frame=0;
  let flight,w,chart,trace,live=false,typed=false,dirty=true,rev="",lastTime=0,noticeTimer,queued=false,askedToJoin=0;
  const changed=()=>{dirty=true;};
  const active=()=>live&&flight&&!flight.monitoring&&!w.done?w:null;
  const panel=pilotPanel({active,chart:()=>chart,redraw:()=>{changed();chart?.draw(0,true);}});
  function save(){
    try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}
    changed();
  }
  function alert(message,seconds=5){
    clearTimeout(noticeTimer);
    text("notice",message);
    show("notice",message);
    if(message)noticeTimer=setTimeout(()=>show("notice",false),seconds*1000);
  }
  // Only bring the radio into view for a deliberate step into the
  // controls. A live transmission or a COM change must not move the map.
  function revealControls(){
    if(document.body.classList.contains("phone-flight"))return;
    if(document.body.classList.contains("map-open")){
      const receiver=$("radio");
      receiver.scrollTop=receiver.scrollHeight;
    }else if(matchMedia("(max-width:860px)").matches)
      $("controls").scrollIntoView({block:"nearest"});
  }
  const examples=callExamples(revealControls);
  function switchEntry(value,focus=true){
    typed=value;
    changed();render();
    if(focus)$(typed?"words":"ptt").focus({preventScroll:true});
    if(focus&&typed)revealControls();
  }
  const rx=new Receiver(prefs,{changed,alert,notRead:again=>slots.notRead(again)});
  const slots=flightSlots({rx,flight:()=>flight,live:()=>live,listen,pause:()=>open("pause"),changed});
  const drafts=new Map();
  let shownReply,stopAnnouncement;
  // Notes never enter the PTT buffer, even on a frequency change. They
  // belong to this flight and remain available for the flight review.
  let taxiCaptions=null,phoneNotes=false;
  const captions=()=>taxiCaptions??prefs.cc;
  function notepad(open){
    show("notepad",open);
    attr("pad-toggle","aria-expanded",open);
    changed();
  }
  function tune(next){
    const from=w.tuned;
    if(!next||from===next)return;
    // Checking the weather at the ramp starts this flight. Don't replace
    // the parked pilot with a listening-only observer and hide the mic
    // on return to Ground. Explicit Listen mode remains listen-only.
    const startWeather=!live&&flight.com.find(next)?.weather;
    if(startWeather){
      if(w.start==="ramp"){begin(()=>tune(next));return;}
      else listen();
    }
    alert("");
    if(!rx.tune(next))return;
    queued=false;
    if($("words").value)drafts.set(from,$("words").value);else drafts.delete(from);
    $("words").value=drafts.get(w.tuned)||"";
    changed();render();
    if(startWeather)revealControls();
  }
  const radio=tuner({getCom:()=>flight.com,tune,changed});
  function enter(config,action="brief",append=false){
    slots.clear();
    drafts.clear();shownReply=null;examples.clear();
    radio.close();
    rx.pause();chart?.destroy();
    expand(false);
    queued=false;typed=false;live=false;
    $("words").value="";
    // Traffic IDs recur across fields, but the displayed callsigns can change.
    $("contacts").replaceChildren();
    $("calls").replaceChildren();
    $("calls")._html="";
    alert("");closeViews();
    panel.close();
    config=assignFlight(config,prefs);
    flight=new Flight({...config,controls:config.controls==="auto"?"auto":"pilot"},action==="monitor");
    w=flight.world;rx.setFlight(flight);
    $("map").closest(".scene").classList.toggle("metro",!!w.field.metro);
    $("scratch").value="";
    phoneNotes=false;
    $("pad-toggle").removeAttribute("data-filled");
    taxiCaptions=w.taxiPractice&&!flight.monitoring?false:null;
    notepad(live&&phone.matches?phoneNotes:prefs.notes);
    trace=heightTrace();
    const url=new URL(location.href);
    url.searchParams.delete("airport");
    url.searchParams.set("field",w.field.id);
    url.searchParams.set("flight",flight.mission.id);
    if(flight.mission.free&&!w.pilot)url.searchParams.set("controls","auto");
    else url.searchParams.delete("controls");
    if(flight.mission.free&&w.start!=="ramp")url.searchParams.set("start",w.start);
    else url.searchParams.delete("start");
    if(flight.config.wind)url.searchParams.set("wind",flight.config.wind);
    else url.searchParams.delete("wind");
    // A shared seed reproduces a specific traffic picture. An ordinary
    // visit or new flight should get a different one even on refresh.
    if(config.seed!=null&&String(config.seed)===url.searchParams.get("seed"))url.searchParams.set("seed",w.seed);
    else url.searchParams.delete("seed");
    if(flight.mission.away)url.searchParams.set("direction",flight.config.direction);
    else url.searchParams.delete("direction");
    if(append){
      url.hash="";
      history.pushState(null,"",url);
    }else if(url.href!==location.href)history.replaceState(null,"",url);
    setBrief(flight);
    chart=createChart($("map"),flight,{onView,enabled:()=>active()&&!rx.paused,onPilot:changed,inset:$("overview"),controls:[$("map-tools"),$("zoom-tools")]});
    chart.home();
    if(action!=="brief")begin();
    else {dirty=true;render();}
  }
  function begin(after){
    if(flight.monitoring){startNow();after?.();return;}
    slots.admit(()=>{startNow();after?.();});
  }
  function startNow(){
    live=true;
    lastTime=0;
    typed=!rx.input.supported||rx.input.denied;
    rx.resume();
    dirty=true;render();
  }
  const phone=matchMedia("(max-width:860px), (max-height:540px) and (max-width:1024px)");
  let mapFull=false;
  const viewport=window.visualViewport;
  // Safari can pan the visual viewport instead of resizing the page when
  // its keyboard opens. Keep the field and Send in the visible portion.
  function fitEntry(){
    const body=document.body;
    const editing=body.classList.contains("phone-flight")&&[$("scratch"),$("words")].includes(document.activeElement);
    const height=viewport?.height??innerHeight;
    // A hardware keyboard (especially on a tablet) leaves the map in view.
    body.classList.toggle("phone-keyboard",editing&&(height<innerHeight-70||height<280||height<520&&innerWidth<540));
    if(editing&&viewport&&Math.abs(viewport.scale-1)<.01){
      body.style.setProperty("--edit-height",viewport.height+"px");
      body.style.setProperty("--edit-top",viewport.offsetTop+"px");
    }else{
      body.style.removeProperty("--edit-height");
      body.style.removeProperty("--edit-top");
    }
  }
  function adaptPilotLayout(){
    const compact=live&&phone.matches,body=document.body;
    if(compact!==body.classList.contains("phone-flight"))
      notepad(compact?phoneNotes:prefs.notes);
    body.classList.toggle("phone-flight",compact);
    body.classList.toggle("map-open",mapFull&&!compact);
    body.classList.toggle("phone-zoom",mapFull&&compact);
    const label=compact?"Pause and flight options":"Pause flight";
    attr("pause","aria-label",label);attr("pause","title",label);
    // Reparent the original mute switch, preserving playback and focus.
    const anchor=compact||body.classList.contains("map-open")?$("pause"):$("settings");
    if(anchor.previousElementSibling!==$("sound"))anchor.before($("sound"));
    fitEntry();
  }
  phone.addEventListener("change",adaptPilotLayout);
  viewport?.addEventListener("resize",fitEntry);
  viewport?.addEventListener("scroll",fitEntry);
  for(const id of ["scratch","words"]){
    $(id).addEventListener("focus",fitEntry);
    $(id).addEventListener("blur",fitEntry);
  }
  // WebKit blurs a textarea on mouse-down, including the synthetic mouse
  // event after a tap. Keep the button in place until its click is sent.
  $("flight").addEventListener("mousedown",e=>{
    if(phone.matches&&e.target.closest("button")&&[$("scratch"),$("words")].includes(document.activeElement))
      e.preventDefault();
  });
  $("notes-done").onclick=()=>{
    $("scratch").blur();
    $("pad-toggle").focus({preventScroll:true});
    phoneNotes=false;notepad(false);
  };
  $("scratch").oninput=()=>$("pad-toggle").toggleAttribute("data-filled",!!$("scratch").value.trim());
  const panels=sheets({prefs,save,rx,captions,examples,setCaptions(v){if(taxiCaptions===null)prefs.cc=v;else taxiCaptions=v;},get flight(){return flight;},get live(){return live;},
    enter,begin,resume:slots.resume,changed,fitRoute:points=>chart?.fitRoute(points),tuneWeather:()=>{tuneWeather();revealControls();},
    refresh(){lastTime=0;dirty=true;render();}});
  function open(id){
    radio.close();closeViews();alert("");
    panels.open(id);
  }
  function closeViews(){
    show("views",false);attr("view","aria-expanded","false");
  }
  function expand(yes){
    closeViews();
    mapFull=yes;
    adaptPilotLayout();
    const label=yes?"Restore layout":"Expand map";
    attr("expand","aria-pressed",yes);attr("expand","aria-label",label);attr("expand","title",label);
    html("expand",icon(yes?"shrink":"expand"));
    changed();
  }
  function onView(view,a,ended){
    const choices={follow:["plane","Follow me"],field:["runway","Airport"],pattern:["map","Pattern"],
      manual:["move","Free pan"],track:["plane",a?.actor.tail||"Traffic"],traffic:["fit","All traffic"]};
    const [name,label]=choices[view];
    html("view",icon(name)+esc(label)+icon("down"));
    attr("view","aria-label","Map views and aircraft, "+label);
    const action=flight.monitoring?"Return to pattern":"Follow my aircraft and reset zoom";
    attr("recenter","title",action);attr("recenter","aria-label",action);
    html("recenter",icon(flight.monitoring?"map":"locate"));
    $("recenter").classList.toggle("following",view==="follow");
    for(const b of $("views").querySelectorAll("[data-view]")){
      b.disabled=b.dataset.view==="follow"&&flight.monitoring;
      b.setAttribute("aria-pressed",b.dataset.view===view);
    }
    if(ended)alert(ended.actor.call+(ended.p.ft>2?" left the area.":" parked."),3);
    closeViews();changed();
  }
  const trafficAlt=a=>a.p.ft<5?"GND":(Math.round(a.p.ft/10)*10).toLocaleString("en-US")+"′";
  function roster(){
    if($("views").hidden)return;
    const list=$("contacts");
    for(const b of [...list.children])if(!flight.traffic.has(b.dataset.aircraft))b.remove();
    for(const a of flight.traffic.values()){
      let b=[...list.children].find(b=>b.dataset.aircraft===a.id);
      if(!b){
        b=document.createElement("button");
        b.type="button";b.dataset.aircraft=a.id;
        b.innerHTML=icon("plane",15)+"<span>"+esc(a.actor.call)+"</span><small></small>";
        list.append(b);
      }
      const info=trafficAlt(a);
      if(b.lastChild.textContent!==info)b.lastChild.textContent=info;
      b.setAttribute("aria-label","Follow "+a.actor.call+", "+locationOf(w,a)+", "+info);
      b.setAttribute("aria-pressed",chart.tracked===a);
      b.classList.toggle("talking",(w.air.active?.who?.id||w.air.active?.target)===a.id);
    }
  }
  function micStatus(){
    const p=rx.input,active=w.air.active;
    // The student may deny permission during an off-air check, after
    // the flight has already started. Keep the typed radio usable.
    if(p.denied)typed=true;
    $("keyboard").disabled=!!rx.state||w.radioLocked;
    $("words").disabled=w.radioLocked;
    const need=p.supported&&!rx.voice;
    const state=rx.state;
    show("type-row",typed);show("voice-row",!typed);
    show("back-mic",typed&&p.supported&&!p.denied);
    const mode=need&&["needed","error"].includes(p.phase);
    const ptt=$("ptt");
    const phase={opening:"Opening mic…",talking:"Transmitting",reading:rx.waiting?"Waiting for radio…":rx.reading?"Listening…":"Processing…",blocked:"Blocked"}[state];
    const conflict=w.incursion?.kind==="ctaf";
    const lockedLabel=conflict?"Hold position":"Listen to "+(w.incursion?.station==="tower"?"Tower":"Ground");
    const label=w.radioLocked?lockedLabel:phase||(need?voiceLabel(p):active?"Receiving…":"Hold to talk");
    text("key-label",label);
    ptt.dataset.mode=mode?"load":"talk";
    ptt.toggleAttribute("data-keyed",state==="talking");
    const wantsKey=rx.voice&&!typed;
    ptt.querySelector("kbd").hidden=w.radioLocked||!wantsKey||!!phase||!!active;
    ptt.disabled=!state&&(w.radioLocked||!mode&&!rx.voice||rx.voice&&!!active);
    attr("ptt","aria-label",label);
    $("send").disabled=w.radioLocked||!$("words").value.trim()||!!active||!!state;
    const busy=!!active?"Listen for a gap.":"";
    const note=rx.waiting?"Call queued. Flight paused until the radio responds.":typed?(busy||(p.denied?"Mic blocked. You can type.":"Enter to transmit.")):
      phase?(state==="talking"?"Release to send.":state==="opening"?"Allow microphone access to speak.":""):
      mode?voiceTransfer(p)+" · Required to use your mic.":need?"You can type while voice loads.":
      (busy||"Hold the mic or Space while you speak.");
    text("status",conflict?"A CTAF call doesn’t give you priority.":
      w.canRecoverLanding&&!state&&$("call-prompt").hidden?(w.incursion.instruction?"Traffic on the runway. Go around.":"No landing clearance. Go around."):w.radioLocked?(w.incursion.cue||w.incursion.title):note);
    $("status").toggleAttribute("data-essential",!!(typed||need||rx.waiting||w.radioLocked||conflict||w.canRecoverLanding||state==="opening"));
  }
  function interaction(){
    let box="";
    const com=flight.com;
    if(w.receivingWeather){
      const dest=com.find(flight.returnStation);
      const copy=w.field.tower?"Listen for the letter, runway and wind. You can switch back anytime.":"Listen for the wind and altimeter. You can switch back anytime.";
      if(prefs.hints&&!w.observation.received)box='<p class="wx-hint">'+copy+'</p>';
      box+=button("back-freq","Return to "+(dest.local?dest.name:dest.label)+" "+channel(dest.freq),"swap");
    }else if(!flight.monitoring&&w.need==="tune"){
      const dest=com.find(com.expected);
      box=button("tune","Tune "+dest.name+" "+channel(dest.freq),"swap");
    }else if(w.canChoose){
      const choices=[["tng","Touch and go"],["full","Full stop"],["low","Low approach"],["stopgo","Stop and go"]];
      box=`<span class="eyebrow">Your option</span><div class="option-grid">${choices.map(([k,v])=>`<button type="button" class="choice" data-plan="${k}" aria-pressed="${w.finishPlan===k}">${v}</button>`).join("")}</div>`;
    }
    if(!w.pilot&&flight.canSteer&&!w.receivingWeather){
      const home=["exit","home"].includes(w.navigation.mode);
      const nav=w.navigation;
      const mode=nav.mode==="outbound"?"Auto return in <b id=\"auto-time\"></b>":
        nav.mode==="boundary"?"Circling outside":nav.mode==="manual"?"Manual · "+compassName(nav.heading)+"°":"Returning to "+esc(w.field.short);
      const info=home?"Call once inbound":nav.mode==="boundary"?"Turn away or return":
        w.station==="tower"?"No Departure call needed":w.station==="departure"?"Radar service ended":"No call needed";
      box+=`<div class="course-status"><span>${mode}</span><span>${info}</span></div>
      <div class="course-controls" role="group" aria-label="Fly the airplane">
        <button type="button" data-course="left" aria-label="Turn left 30 degrees">↶ 30°</button>
        <button type="button" data-course="straight" aria-label="Keep flying on the current heading" ${nav.mode==="outbound"?'class="stay-out"':""}>Keep flying</button>
        <button type="button" data-course="right" aria-label="Turn right 30 degrees">30° ↷</button>
        <button type="button" data-course="return" ${home?"disabled":""}>${home?"Returning":"Return"}</button>
      </div>`;
    }
    const hint=prefs.hints&&practiceHint(flight);
    if(hint)box+=`<p class="practice-hint"${w.need==="ramp"&&!flight.visits.length?" data-intro":""}>${esc(hint)}</p>`;
    show("interaction",!!box);
    html("interaction",box);
    // Updating the timer must not replace a button during a tap or keypress.
    if($("auto-time"))text("auto-time",Math.max(0,Math.ceil(w.navigation.autoAt-w.now))+"s");
  }
  function render(){
    if(!flight)return;
    const a=w.own;
    const monitor=flight.monitoring;
    const stamp=[w.revision,Math.floor(w.now),a.phase,Math.round(a.p.ft/10),Math.round(a.hdg),w.air.active?.serial,rx.state].join("/");
    if(!dirty&&rev===stamp)return;
    rev=stamp;dirty=false;
    panel.update(w);
    text("elapsed",time(w.now));
    show("airports",!live);
    show("pause",live&&!w.done);show("finish",live&&!w.done&&!w.incursion);
    text("finish",monitor?"Stop listening":"End flight");
    show("preview-call",prefs.hints&&!live&&flight.com.onChannel);
    show("ready",!live);show("on-air",live);
    if(document.body.classList.contains("active")!==live){
      document.body.classList.toggle("active",live);
      adaptPilotLayout();
    }
    attr("sound","aria-pressed",rx.muted);
    const action=rx.muted?"Unmute radio":"Mute radio";
    attr("sound","aria-label",action);attr("sound","title",action);
    html("sound",icon(rx.muted?"mute":"volume"));
    text("goal-caption",monitor?"Listening only":w.free?"Free flight":"Flight goal");
    $("wx-tune").disabled=w.done!=null;
    attr("wx-tune","aria-pressed",!!w.receivingWeather);
    attr("wx-tune","aria-label",w.receivingWeather?"Return to traffic":"Listen to "+w.observation.station.toUpperCase()+" on "+channel(w.observation.freq));
    const listening=flight.com.active.station?"Listen to "+stationName(w)+".":"Monitor "+channel(w.freq)+" MHz.";
    text("goal",monitor?listening:w.free&&live?flight.situation:flight.title);
    const traffic=flight.traffic,contact=traffic.size+" aircraft";
    // In listen mode show the aircraft on the air, including the short
    // gap before a readback. Never pan the camera or replace a pinned
    // contact, the student's own instruments, or a different airport.
    const call=monitor&&(w.air.active||w.now<w.air.gapUntil+1)&&w.air.received.at(-1);
    const speaker=call&&!call.remote&&call.visit===w.com.visit?traffic.get(call.actor||call.target):null;
    const target=chart.tracked||speaker;
    $("callsign").parentElement.classList.toggle("speaking",!!speaker&&speaker===target&&!!w.air.active);
    const position=monitor?target?locationOf(w,target):"Local traffic":locationOf(w);
    text("callsign",monitor?target?.actor.call||contact:w.cs.displayFull);
    $("identity").disabled=monitor||!!rx.state;
    $("identity").title=monitor?"":"Hear your callsign";
    attr("identity","aria-label",monitor?target?.actor.call||contact:"Hear your callsign, "+w.cs.displayFull);
    show("contact-strip",!!target&&!monitor);
    if(target&&!monitor)html("contact-strip",`<b>${esc(target.actor.call)}</b><span>${esc(locationOf(w,target))}</span><span>${trafficAlt(target)}</span>`);
    roster();
    text("position",position);
    const feet=Math.round(a.p.ft/10)*10;
    const radar=w.station==="departure"||w.radar?.set;
    const isMSL=radar||w.transition||["inbound","returning","reposition","vectors"].includes(a.phase);
    const altitude=feet?feet.toLocaleString("en-US")+" ft "+(isMSL?"MSL":"AGL"):"On ground";
    // The mini runway links to the comparison of map and cockpit views.
    const guide=!monitor&&!w.field.metro&&["ramp","taxi","runup","hold","clear","parking"].includes(a.phase);
    show("runway-key",guide);show("alt",!guide);
    if(guide){
      const [left,right]=w.airport.runways.find(r=>r.ends.includes(w.field.rw)).ends;
      text("map-left",left);text("map-right",right);
      $("map-left").toggleAttribute("data-active",w.field.rw===left);
      $("map-right").toggleAttribute("data-active",w.field.rw===right);
      $("runway-key").disabled=!!rx.state;
      attr("runway-key","aria-label","On ground. Map ends "+left+" left, "+right+" right. Explain runway signs.");
      attr("runway-key","title","Runway ends on the map · How to read the red signs");
    }
    text("alt",monitor?target?trafficAlt(target):"RWY "+w.field.rw:altitude);
    const runway=w.surfaceRoute?.assignedRunway||w.field.rw;
    text("assigned-runway",runway);
    attr("map","aria-label",`${w.field.name}, Runway ${runway}. ${monitor?"Listening.":w.cs.displayFull+", "+position+", "+altitude+"."} ${[...traffic.values()].map(p=>p.actor.call+", "+locationOf(w,p)).join(". ")}`);
    const airborne=!monitor&&(a.p.ft>2||["low","around","climb"].includes(a.phase));
    const data=!monitor&&(airborne||w.code!=="1200");
    show("flight-data",data);
    show("course",airborne);
    const heading=compassName(a.hdg)+"°";
    text("heading",heading);
    text("code",w.code+(w.identUntil>w.now?" IDENT":""));
    const r=w.radar;
    const assigned=airborne&&r?.set&&!r.resuming&&!w.returning&&!w.returnHandoff?
      (r.hasVector?compassName(r.heading)+"° · "+r.altitude.toLocaleString("en-US")+" ft":"RWY HDG · ≤ 2,000 ft"):"";
    text("assigned",assigned);
    show("assigned",!!assigned);
    attr("assigned","aria-label","Last accepted assignment "+assigned);
    show("profile");
    $("profile").classList.toggle("airborne",airborne);
    attr("profile","aria-hidden",!airborne);
    trace(w,airborne);
    const signal=rx.state&&!rx.reading?"tx":rx.muted?"muted":rx.lost?"lost":w.air.active?"rx":"";
    radio.render(live,signal);
    if(!live)return;
    // Pausing aborts a keyed mic or an in-flight evaluation. Finish that
    // transaction first. Incoming audio itself can always be paused.
    $("log").disabled=!!rx.state;
    examples.update(flight,prefs.hints&&nextStep(flight),rx.state);
    show("join",monitor);show("work",!monitor&&!w.receivingWeather);
    if(monitor){
      const wait=w.direct?"Waiting for a gap in pattern traffic.":
        w.start==="hold"?"Waiting for the hold point at "+w.field.hold+".":
        w.start==="arrival"?"Waiting for a gap on downwind.":
        w.start==="clear"?"Waiting for the exit at "+w.field.exit+".":"Waiting for space on the ramp.";
      text("join-note",queued?wait:flight.title);
      show("join-now",queued&&w.now-askedToJoin>=10);
      textJoin(slots.checking?"Checking availability…":queued?"Cancel join":"Join flight");
    }
    interaction();
    if(!monitor)micStatus();
    renderSpeaker(flight,{captions:captions()||rx.lost||rx.muted,transmitting:rx.state==="talking"});
  }
  function textJoin(s){
    const inner=$("join-btn").querySelector("span");
    if(inner.textContent!==s)inner.textContent=s;
  }
  function endOfFlight(){
    slots.clear();
    const q=closingCall(w);
    if(!q){open("review");return;}
    radio.close();closeViews();alert("");
    stopAnnouncement=announce(rx,q,$("last-call"),captions(),()=>{
      stopAnnouncement=null;
      open("review");
    });
  }
  function join(){
    // A different pilot transmitting is no reason to miss a gap in
    // traffic. Keep their call playing on the same frequency. A station
    // change goes through the receiver so it also stops the old audio.
    if(!flight.com.onChannel)tune(flight.com.expected);
    if(!flight.join())return;
    warmLanguage();slots.activity();
    if(w.taxiPractice)taxiCaptions=false;
    queued=false;
    chart.home();
    dirty=true;
    render();
    adaptPilotLayout();
    revealControls();
  }
  function step(now){
    const delta=lastTime?Math.max(0,Math.min(.28,(now-lastTime)/1000)):0;
    lastTime=now;
    if(live&&!rx.paused&&!w.done){
      rx.advance(delta,typed&&$("words").value);
      if(queued&&flight.canJoin)join();
      if(w.done){endOfFlight();render();}
      else{
        // Students can choose to study their own calls at a standstill.
        // Count the actual end of a transmission once, even on replay,
        // and never pause for a nearby pilot or a different frequency.
        const reply=w.air.reply;
        if(shownReply!==reply){
          shownReply=reply;
          if(!w.incursion&&prefs.pauseReplies&&reply&&w.com.onChannel&&!w.pending&&!w.air.busy&&
             !flight.monitoring&&reply.station===w.tuned&&!rx.state)open("help");
        }
        if(!document.hidden)chart.draw(delta);
      }
    }else if(chart.moving&&!document.hidden)chart.draw(delta);
    if(live||dirty)render();
    frame=requestAnimationFrame(step);
  }

  const on=(id,fn)=>$(id).addEventListener("click",fn);
  on("start",()=>begin(revealControls));
  for(const id of ["preview-call","next-step"])on(id,()=>open("help"));
  on("runway-key",()=>open("signs"));
  on("identity",()=>open("identity"));
  on("free",()=>enter({...flight.config,mission:"free",start:"ramp",seed:null,cast:null}));
  function listen(){
    const {active,standby}=flight.com,{returnStation}=flight;
    enter(flight.config,"monitor");
    if(w.tuned!==active.id)tune(active.id);
    if(w.receivingWeather)flight.returnStation=returnStation;
    flight.com.preset(standby.id);
    changed();render();
  }
  on("listen",listen);
  function tuneWeather(){
    tune(w.receivingWeather?flight.returnStation:w.observation.station);
  }
  $("weather").onclick=e=>{if(e.target.closest("#wx-tune"))tuneWeather();};
  on("join-btn",()=>{
    if(w.receivingWeather)tune(flight.returnStation);
    if(queued){queued=false;slots.clear();changed();return;}
    slots.admit(()=>{
      queued=true;
      askedToJoin=w.now;
      if(flight.canJoin)join();
      changed();
    });
  });
  on("join-now",()=>{
    if(!queued||!flight.monitoring)return;
    enter(flight.config,"brief");
    begin(revealControls);
  });
  for(const id of ["help","settings","pause","log","new"])on(id,()=>open(id));
  on("finish",()=>{if(flight.monitoring)enter(flight.config);else open("end");});
  on("sound",()=>rx.mute(!rx.muted));
  on("pad-toggle",()=>{
    const opening=$("notepad").hidden;
    if(phone.matches)phoneNotes=opening;
    else{prefs.notes=opening;save();}
    notepad(opening);
    if(!$("notepad").hidden)$("scratch").focus({preventScroll:true});
  });
  $("scratch").onkeydown=e=>{
    if(e.key==="Escape"){
      e.preventDefault();e.stopPropagation();
      $("scratch").blur();
    }
  };
  $("calls").onclick=e=>{
    const button=e.target.closest("[data-follow]");
    const a=button&&flight.traffic.get(button.dataset.follow);
    if(a)chart.track(a);
  };
  on("expand",()=>expand(!mapFull));
  on("zoom-in",()=>chart.zoom(1.55));
  on("zoom-out",()=>chart.zoom(1/1.55));
  // A second press (including a double tap) resets the pilot zoom.
  // All traffic has its own menu entry and F shortcut.
  on("recenter",()=>chart.home());
  on("view",()=>{
    if(!$("views").hidden){closeViews();return;}
    show("views",true);attr("view","aria-expanded","true");roster();
    $("views").scrollTop=0;
  });
  $("views").onclick=e=>{
    const b=e.target.closest("button");
    if(!b||b.disabled)return;
    const a=flight.traffic.get(b.dataset.aircraft);
    if(a)chart.track(a);
    else if(b.dataset.view)chart.setView(b.dataset.view);
    closeViews();$("view").focus({preventScroll:true});
  };
  document.addEventListener("pointerdown",e=>{if(!e.target.closest("#view,#views"))closeViews();});
  $("interaction").onclick=e=>{
    const target=e.target.closest("button");
    if(!target||target.disabled)return;
    if(target.id==="back-freq")tune(flight.returnStation);
    else if(target.id==="tune")tune(flight.com.expected);
    else if(target.dataset.plan)w.chooseOption(target.dataset.plan);
    else if(target.dataset.course&&!rx.state&&flight.steer(target.dataset.course))changed();
  };
  on("keyboard",()=>{if(!rx.state)switchEntry(true);});
  on("back-mic",()=>switchEntry(false));
  $("words").oninput=changed;
  $("type-row").onsubmit=e=>{
    e.preventDefault();
    const input=$("words"),draft=input.value;
    rx.send(draft,false,()=>{if(input.value===draft)input.value="";changed();});
    changed();
  };
  $("words").onkeydown=e=>{
    if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){
      e.preventDefault();
      if($("send").disabled&&w.air.busy)alert("Wait for a gap. Your call is still here.",3);
      else $("type-row").requestSubmit();
    }
  };
  const ptt=$("ptt");
  let pointer=null,held=false;
  ptt.oncontextmenu=e=>e.preventDefault();
  ptt.onpointerdown=e=>{
    if(e.button!==0||!rx.voice||pointer!=null||held)return;
    e.preventDefault();pointer=e.pointerId;ptt.setPointerCapture(pointer);
    rx.start(ptt);
  };
  ptt.onpointerup=e=>{if(pointer===e.pointerId){pointer=null;rx.release();}};
  ptt.onlostpointercapture=ptt.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;rx.cancel();}};
  on("ptt",e=>{
    if(ptt.dataset.mode==="load")rx.input.download();
    else if(rx.voice&&!e.detail&&!held&&!pointer){
      if(rx.state)rx.release();else rx.start(ptt);
    }
  });
  document.addEventListener("keydown",e=>{
    if($("tuner").open)return;
    if(e.key==="Escape"&&!$("views").hidden){closeViews();$("view").focus({preventScroll:true});return;}
    if($("radio-full").open)return;
    if(e.key==="Escape"&&!rx.state&&!rx.paused&&!$("pilot-chooser").open&&examples.hide()){
      e.preventDefault();$("example-toggle").focus({preventScroll:true});return;
    }
    if(e.key==="Escape"&&!rx.state&&!$("sheet").open&&mapFull){
      expand(false);$("expand").focus({preventScroll:true});return;
    }
    if(!live||rx.paused||flight.monitoring||w.done||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    if(e.code==="KeyX"&&w.pilot?.ground.motion&&!e.target.closest("textarea,input,select,[contenteditable=true]")){
      e.preventDefault();w.pilot.ground.stop();changed();return;
    }
    if(w.receivingWeather)return;
    if(e.key==="Escape"&&rx.state){rx.cancel();held=false;pointer=null;return;}
    if(e.target.closest("textarea,input,select,[contenteditable=true]"))return;
    if(e.key==="?"&&!rx.state){e.preventDefault();open("help");return;}
    if(e.code!=="Space"||typed||pointer!=null||!rx.voice||e.target!==ptt&&e.target.matches("button:focus-visible"))return;
    e.preventDefault();held=true;rx.start(ptt);
  });
  document.addEventListener("keyup",e=>{
    if(held&&e.code==="Space"){e.preventDefault();held=false;rx.release();}
  });
  window.addEventListener("blur",()=>{held=false;pointer=null;rx.cancel();});
  function away(){
    if(!live||w.done)return;
    if(!rx.paused)open("pause");
    else rx.pause();
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden)away();});
  window.addEventListener("pagehide",away);
  window.addEventListener("resize",changed);
  // A paused brief can change height without another simulation tick.
  // Resize the altitude plot along with its container, including after
  // the ground-to-air expansion and on portrait/landscape changes.
  new ResizeObserver(changed).observe($("profile"));
  function leave(){
    if(!flight)return;
    live=false;examples.clear();
    queued=false;held=false;pointer=null;
    stopAnnouncement?.();stopAnnouncement=null;
    panels.dismiss();radio.close();rx.pause();rx.input.cool();slots.clear();
    cancelAnimationFrame(frame);
    panel.close();expand(false);chart.destroy();alert("");
    document.body.classList.remove("active");
    adaptPilotLayout();
    flight=w=chart=null;
    lastTime=0;
  }
  function display(config,action="brief",append=false){
    leave();
    const shared=!append&&/^\d{1,10}$/.test(String(config.seed));
    enter(assignFlight(config,prefs,shared),action,append);
    // Free flight starts by monitoring local traffic. A focused
    // exercise opens on the frequency of the pilot’s first call.
    if(action==="monitor"&&flight.mission.free&&w.field.tower&&w.tuned!=="tower")tune("tower");
    frame=requestAnimationFrame(step);
  }
  return {display,leave};
}
