import {whenUnlocked} from "../js/gate.js?v=33d76644fd";
import {Flight,configuration,locationOf} from "./flight.js?v=33d76644fd";
import {createChart} from "./chart.js?v=33d76644fd";
import {Receiver} from "./receiver.js?v=33d76644fd";
import {sheets} from "./sheets.js?v=33d76644fd";
import {$,icon,text,attr,esc,html,show,button,time,channel,stationName,setBrief,renderLog,heightTrace} from "./ui.js?v=33d76644fd";

const key="sqs.radio.live.v1";
function read(name){
  try{return JSON.parse(localStorage.getItem(name))||{};}catch{return {};}
}
function preferences(){
  const prior=read("sqs.radio.v1"),p=read(key);
  const start=configuration({tail:p.tail??prior.tail,type:p.type??prior.type,seed:100});
  return {tail:start.tail,type:start.type,cc:p.cc!==false,fast:p.fast===true,clean:(p.clean??prior.clean)===true,
    volume:Math.max(.1,Math.min(1,Number(p.volume??prior.radioVolume)||.84)),
    overlap:["off","busy"].includes(p.overlap??prior.overlap)?p.overlap??prior.overlap:"occasional",
    rate:[.8,.9,1,1.1].includes(p.rate??prior.rate)?p.rate??prior.rate:1};
}
whenUnlocked(()=>{
  document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
  const prefs=preferences();
  const query=new URLSearchParams(location.search);
  const initial={field:query.get("field"),mission:query.get("flight"),seed:query.get("seed")??100,
    direction:query.get("direction"),type:prefs.type,tail:prefs.tail};
  let flight,w,chart,trace,live=false,typed=false,dirty=true,rev="",lastTime=0,noticeTimer,queued=false;
  const changed=()=>{dirty=true;};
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
  function switchEntry(value,focus=true){
    typed=value;
    changed();render();
    if(focus)$(typed?"words":"ptt").focus({preventScroll:true});
  }
  function edit(words,message){
    if(words)$("words").value=words;
    alert(message,8);
    switchEntry(true);
  }
  const rx=new Receiver(prefs,{changed,alert,edit});
  function enter(config,action="brief"){
    rx.pause();chart?.destroy();
    queued=false;typed=false;live=false;
    $("words").value="";
    $("calls").replaceChildren();
    $("calls")._html="";
    alert("");closeViews();
    flight=new Flight(config,action==="monitor"||action==="weather");
    w=flight.world;rx.setFlight(flight);
    trace=heightTrace();
    const url=new URL(location.href);
    url.searchParams.set("field",w.field.id);
    url.searchParams.set("flight",flight.mission.id);
    url.searchParams.set("seed",w.seed);
    if(flight.mission.away)url.searchParams.set("direction",flight.config.direction);
    else url.searchParams.delete("direction");
    history.replaceState(null,"",url);
    setBrief(flight);
    chart=createChart($("map"),flight);
    changeView(flight.monitoring?"pattern":"follow");
    if(action!=="brief"){begin();if(action==="weather")rx.weather();}
    else {dirty=true;render();}
  }
  function begin(){
    live=true;
    lastTime=0;
    typed=!rx.input.supported||rx.input.denied;
    rx.resume();
    dirty=true;render();
  }
  const panels=sheets({prefs,save,rx,get flight(){return flight;},get live(){return live;},
    enter,begin,changed,refresh(){lastTime=0;dirty=true;render();}});
  function open(id){
    closeViews();alert("");
    panels.open(id);
  }
  function closeViews(){
    show("views",false);attr("view","aria-expanded","false");
  }
  function changeView(view){
    const choices={follow:["locate","Follow"],field:["runway","Airport"],pattern:["map","Pattern"]};
    const [name,label]=choices[view];
    chart.setView(view);
    html("view",icon(name)+label+icon("down"));
    for(const b of $("views").querySelectorAll("[data-view]")){
      b.disabled=b.dataset.view==="follow"&&flight.monitoring;
      b.setAttribute("aria-pressed",b.dataset.view===view);
    }
    closeViews();
  }
  function micStatus(){
    const p=rx.input,active=w.air.active;
    const need=p.supported&&!rx.voice;
    const state=rx.state;
    show("type-row",typed);show("voice-row",!typed);
    show("back-mic",typed&&p.supported&&!p.denied);
    const mode=need&&["needed","error"].includes(p.phase);
    const ptt=$("ptt");
    const phase={opening:"Opening mic…",talking:"Transmitting",reading:"Processing…",blocked:"Blocked"}[state];
    const label=phase||(mode?"Enable voice":need?"Loading voice…":active?"Receiving…":"Hold to talk");
    text("key-label",label);
    ptt.dataset.mode=mode?"load":"talk";
    ptt.toggleAttribute("data-keyed",state==="talking");
    const wantsKey=rx.voice&&!typed;
    ptt.querySelector("kbd").hidden=!wantsKey||!!phase||!!active;
    ptt.disabled=!state&&(!mode&&!rx.voice||rx.voice&&!!active);
    attr("ptt","aria-label",label);
    $("send").disabled=!$("words").value.trim()||!!active||!!state;
    const busy=!!active?"Listen for a gap.":"";
    const note=typed?(busy||(p.denied?"Mic blocked. You can type.":"Enter to transmit.")):
      phase?(state==="talking"?"Release to send.":state==="opening"?"Allow microphone access to speak.":""):
      mode?"On-device speech · 57 MB once":need?"Loading on this device. You can type now.":
      (busy||"Hold the mic or Space while you speak.");
    text("status",note);
  }
  function interaction(){
    let box="";
    const ground=w.station==="ground";
    if(w.receivingWeather){
      const dest=w.airport.freqs[flight.returnStation];
      box=button("back-freq","Return to "+(flight.returnStation==="ctaf"?"CTAF":dest.short==="GND"?"Ground":"Tower")+" "+channel(dest.freq),"swap");
    }else if(w.need==="tune"||flight.monitoring&&w.field.tower){
      box=button("tune",`Tune ${ground?"Tower 118.100":"Ground 121.700"}`,"swap");
    }else if(w.canChoose){
      const choices=[["tng","Touch and go"],["full","Full stop"],["low","Low approach"],["stopgo","Stop and go"]];
      box=`<span class="eyebrow">Your option</span><div class="option-grid">${choices.map(([k,v])=>`<button type="button" class="choice" data-plan="${k}" aria-pressed="${w.finishPlan===k}">${v}</button>`).join("")}</div>`;
    }
    show("interaction",!!box);
    html("interaction",box);
    if($("tune"))$("tune").disabled=w.air.busy||queued;
  }
  function render(){
    if(!flight)return;
    const a=w.own;
    const monitor=flight.monitoring;
    const stamp=[w.revision,Math.floor(w.now),a.phase,Math.round(a.p.ft/10),w.air.active?.serial,rx.state].join("/");
    if(!dirty&&rev===stamp)return;
    rev=stamp;dirty=false;
    text("elapsed",time(w.now));
    show("pause",live&&!w.done);show("finish",live&&!w.done);
    text("finish",monitor?"Stop listening":"End flight");
    show("ready",!live);show("on-air",live);
    document.body.classList.toggle("active",live);
    attr("sound","aria-pressed",rx.muted);
    const action=rx.muted?"Unmute radio":"Mute radio";
    attr("sound","aria-label",action);attr("sound","title",action);
    html("sound",icon(rx.muted?"mute":"volume"));
    text("goal-caption",monitor?"Listening only":"Flight goal");
    $("wx-tune").disabled=live&&(!flight.weatherAvailable||!!rx.state);
    attr("wx-tune","aria-pressed",!!w.receivingWeather);
    attr("wx-tune","aria-label",w.receivingWeather?"Return to traffic":"Listen to "+w.observation.station.toUpperCase()+" on "+channel(w.observation.freq));
    text("goal",monitor?"Listen to "+stationName(w)+".":flight.title);
    text("station",stationName(w));
    text("freq",channel(w.freq));
    const count=w.planes.size,contact=count+" aircraft";
    const position=monitor?"Local traffic":locationOf(w);
    text("callsign",monitor?contact:w.cs.displayFull);
    text("position",position);
    const feet=Math.round(a.p.ft/10)*10;
    const altitude=feet?feet.toLocaleString("en-US")+" ft AGL":"On ground";
    text("alt",monitor?"RWY "+w.field.rw:altitude);
    attr("map","aria-label",`${w.field.name}, Runway ${w.field.rw}. ${monitor?"Listening.":w.cs.displayFull+", "+position+", "+altitude+"."} ${[...w.planes.values()].map(p=>p.actor.call+", "+locationOf(w,p)).join(". ")}`);
    const airborne=!monitor&&(a.p.ft>2||["low","around","climb"].includes(a.phase));
    show("profile");
    $("profile").classList.toggle("airborne",airborne);
    attr("profile","aria-hidden",!airborne);
    trace(w,airborne);
    const signal=!live?"":rx.state?"tx":w.air.active?"rx":"ready";
    attr("signal","data-state",signal);
    textSignal(signal);
    if(!live)return;
    show("join",monitor);show("work",!monitor&&!w.receivingWeather);
    if(monitor){
      text("join-note",queued?"Waiting for a safe opening in traffic.":flight.title);
      textJoin(queued?"Cancel join":"Join flight");
    }
    interaction();
    if(!monitor)micStatus();
    attr("cc","aria-pressed",prefs.cc);
    $("cc").disabled=rx.muted||rx.lost;
    text("log-label",rx.lost?"Audio unavailable":rx.muted?"Radio muted":"On frequency");
    renderLog(flight,{cc:prefs.cc||rx.lost||rx.muted});
  }
  function textJoin(s){
    const inner=$("join-btn").querySelector("span");
    if(inner.textContent!==s)inner.textContent=s;
  }
  function textSignal(signal){
    const inner=$("signal").querySelector("span");
    const s={tx:"TX",rx:"RX",ready:"Listening"}[signal]||"COM 1";
    if(inner.textContent!==s)inner.textContent=s;
  }
  function join(){
    if(!flight.join())return;
    queued=false;
    changeView("follow");
    dirty=true;
    render();
  }
  function step(now){
    const delta=lastTime?Math.max(0,Math.min(.28,(now-lastTime)/1000)):0;
    lastTime=now;
    if(live&&!rx.paused&&!w.done){
      rx.advance(delta,$("words").value);
      if(queued&&!w.air.busy&&flight.canJoin)join();
      if(w.done){open("review");render();}
      else if(!document.hidden)chart.draw(delta);
    }
    if(live||dirty)render();
    requestAnimationFrame(step);
  }

  const on=(id,fn)=>$(id).addEventListener("click",fn);
  on("start",begin);
  on("listen",()=>enter(flight.config,"monitor"));
  $("weather").onclick=e=>{
    if(!e.target.closest("#wx-tune"))return;
    if(!live)enter(flight.config,"weather");
    else{queued=false;rx.weather();}
  };
  on("join-btn",()=>{if(w.receivingWeather)rx.weather();queued=!queued;if(queued&&flight.canJoin&&!w.air.busy)join();changed();});
  for(const id of ["help","settings","pause","log","new"])on(id,()=>open(id));
  on("finish",()=>{if(flight.monitoring)enter(flight.config);else open("end");});
  on("sound",()=>rx.mute(!rx.muted));
  on("cc",()=>{prefs.cc=!prefs.cc;save();});
  on("view",()=>{const yes=$("views").hidden;show("views",yes);attr("view","aria-expanded",yes);});
  $("view").setAttribute("aria-controls","views");
  $("views").onclick=e=>{
    const b=e.target.closest("button");
    if(b&&!b.disabled){changeView(b.dataset.view);$("view").focus({preventScroll:true});}
  };
  document.addEventListener("pointerdown",e=>{if(!e.target.closest("#view,#views"))closeViews();});
  $("interaction").onclick=e=>{
    const target=e.target.closest("button");
    if(!target||target.disabled)return;
    if(target.id==="back-freq"){rx.weather();return;}
    if(target.id==="tune"){
      if(flight.changeStation(w.station==="tower"?"ground":"tower")){
        $("words").value="";alert("");changed();
      }
    }else if(target.dataset.plan)w.chooseOption(target.dataset.plan);
  };
  on("keyboard",()=>{if(!rx.state)switchEntry(true);});
  on("back-mic",()=>switchEntry(false));
  $("words").oninput=changed;
  $("type-row").onsubmit=e=>{
    e.preventDefault();
    if(rx.send($("words").value))$("words").value="";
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
    if(e.key==="Escape"&&!$("views").hidden){closeViews();return;}
    if(!live||rx.paused||flight.monitoring||w.receivingWeather||w.done||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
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
  enter(initial);
  requestAnimationFrame(step);
});
