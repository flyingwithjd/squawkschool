import {moreCalls} from "./cues.js?v=bd57d5d5b4";
import {available,airportById,frequencyFields,configuration,directions,directionName,missionTitle,seedFromBrowser,validTail,AIRCRAFT_TYPES,locationOf} from "./flight.js?v=bd57d5d5b4";
import {$,esc,text,show,entry,button,icon,channel,time,stationName,cap} from "./ui.js?v=bd57d5d5b4";

const options=(list,selected)=>list.map(([v,label])=>`<option value="${esc(v)}" ${v===selected?"selected":""}>${esc(label)}</option>`).join("");
const select=(id,label,list,value)=>`<label class="select-row">${label}<select id="${id}">${options(list,value)}</select></label>`;
const toggle=(id,label,yes)=>`<label class="row toggle"><span>${label}</span><input type="checkbox" id="${id}" ${yes?"checked":""}></label>`;
const blurb=s=>`<p>${esc(s)}</p>`;
const eyebrow=s=>`<div class="eyebrow">${esc(s)}</div>`;
const action=(label="Resume")=>`<div class="actionbar">${button("resume",label,"","primary wide")}</div>`;
const starts=[["hold","Runway"],["ramp","Ramp"],["inbound","Inbound"],["arrival","Downwind"]];

export function sheets(app){
  const {rx,prefs} = app;
  const dialog=$("sheet"),body=$("sheet-body");
  let selected="",previousFocus,playing=null,epoch=0;
  const selectOn=(id,fn)=>{const el=$(id);if(el)el.onclick=fn;};
  function stop(){
    epoch++;
    if(playing){
      playing.setAttribute("aria-pressed","false");
      playing=null;
    }
    rx.audio.stop();
  }
  function close(resume=true){
    if(!dialog.open)return;
    stop();dialog.close();
    const ended=!!app.flight.world.done;
    selected="";
    if(resume&&ended)app.enter(app.flight.config);
    else if(resume&&app.live)rx.resume();
    if(resume)app.refresh();
    if(previousFocus?.isConnected&&resume&&!ended)previousFocus.focus({preventScroll:true});
  }
  function switchFlight(config,stage){
    close(false);app.enter(config,stage);
    $("flight").focus({preventScroll:true});
  }
  function header(name,html){
    text("sheet-title",name);
    body.innerHTML=html;
    body.scrollTop=0;
    selectOn("resume",()=>close());
  }
  function help(f,w){
    const delta=w.field.delta;
    const map=`<details><summary>Using COM 1</summary>
      ${blurb("Tap a station key to tune immediately, even during a call. Tap the blue frequency for the full list, including other airports. The map stays with your own flight.")}
      ${blurb("Tap STBY to prepare a frequency while you listen. Press the arrows to swap. You can also enter a frequency in 25 kHz steps. Unassigned channels are silent.")}
      ${blurb("Changing frequencies stops your transmission. You still need to answer instructions on the right frequency. If you missed part of a call, ask for it again.")}
    </details><details><summary>Using the map</summary>
      ${blurb("Drag to pan. Pinch or scroll to zoom. Tap a plane, an edge arrow or a pilot’s name on the radio to follow that aircraft. Open the view menu to see all nearby callsigns.")}
      ${blurb("Fit traffic keeps the airport and every active plane in view. Use the target to return to your own plane. Expand beside the weather for more space. On larger maps, drag the small overview to move across the field.")}
      ${delta?blurb("The dashed blue line marks "+w.field.short+"’s simulated Class D, "+delta.radius+" NM from midfield, from the surface through "+delta.top.toLocaleString("en-US")+" ft MSL. Actual boundaries vary by airport.")+blurb("Report midfield when requested. Stay with Tower through the crossing unless ATC authorizes a change or hands you off."):""}
      ${blurb("With the map focused, use the arrow keys, + and −. F fits traffic and Home resets the view.")}</details>`;
    if(f.monitoring&&!w.receivingWeather){
      header("Listening to traffic",blurb("The green aircraft is transmitting or being addressed. Its position appears below the map. Tap a plane to keep following it while other pilots talk.")+
        blurb("Join flight brings you into the same traffic when there’s room. "+(w.free?"Choose your route by radio.":"Your goal is to "+f.title[0].toLowerCase()+f.title.slice(1)))+
        map+action("Keep listening"));return;
    }
    const h=f.help();
    const last=[...w.air.received].reverse().find(e=>e.own&&e.station===w.tuned&&e.visit===w.com.visit&&!e.cut);
    const extra=last&&w.field.tower?eyebrow("Last call to you")+entry(last,{replay:true}):"";
    const cue=h.example?`<div class="example">${eyebrow("One way to say it")}<p>“${esc(h.example)}”</p></div>`:"";
    const altLabel=/request progressive taxi/i.test(h.alternative)?"Request progressive taxi":"Another response";
    const alt=h.alternative?`<details><summary>${altLabel}</summary>${blurb(h.alternative)}</details>`:"";
    const suggestions=f.com.onChannel?moreCalls(f,h):[];
    const more=suggestions.length?`<details><summary>Other calls to try</summary>${suggestions.map(s=>blurb("“"+s+"”")).join("")}</details>`:"";
    const advice=w.repair?`<p class="repair">${esc(w.repair)}</p>`:"";
    const notes=`<details><summary>How this flight works</summary>
      ${w.northRamp?blurb("Use the pencil for private notes and CC for captions. For this exercise, read back the taxiways in order, including each runway side, crossing and hold point. If you lose your place, ask Ground to say again or request progressive taxi."):""}
      ${blurb("Wait for a gap. Hold the mic or Space while you speak, or use the keyboard to type. The airplane flies automatically. Your calls and traffic affect what happens next.")}
      ${blurb(w.field.tower?"You can request a different plan or ask the controller to say again. A line-up instruction lets you enter and stop on the runway. Wait for separate takeoff clearance.":"Make position and intention reports to other pilots. No controller issues clearances on CTAF. Listen, look for traffic and leave space.")}
      ${w.field.tower?blurb(w.field.short+" simulates a towered airport with terminal radar service. Ask Ground or Tower for flight following on departure. Stay VFR and say “unable” if an assignment won’t work."):""}
      ${blurb("This is a simulated U.S. airport. Times and distances are compressed. The chart is for orientation only.")}
    </details>`;
    header("Help",eyebrow(stationName(w)+" · "+channel(w.freq))+
      `<h3>${esc(h.title)}</h3>${blurb(h.detail)}${advice}${cue}${alt}${more}${extra}${map}${notes}`+action(app.live?"Back to flight":"Got it"));
  }
  function choose(f,w){
    let field=f.config.field,mission=f.mission,start=f.config.start,dir=f.config.direction;
    header("New flight",
      `<div id="field" aria-label="Airport" role="group">${[true,false].map(tower=>
        `<div class="airports">${eyebrow(tower?"Towered":"Non-towered")}${frequencyFields.filter(a=>!!a.tower===tower).map(a=>
          `<button type="button" data-field="${a.id}" class="flight-card"><strong>${esc(a.name)}</strong><span>${cap(a.density)} · ${a.metro?"4 runways":"RWY "+a.rw}</span></button>`).join("")}</div>`).join("")}</div>`+
      `<div class="group">${eyebrow("Start at")}<div class="segments">${starts.map(([id,name])=>`<button class="choice" data-start="${id}" type="button">${name}</button>`).join("")}</div></div>
      <div class="group">${eyebrow("Flight goal")}<div id="missions"></div></div>
      <div id="dir">${select("direction","Direction of flight",directions.map(d=>[d,cap(directionName(d))]),dir)}</div>
      <div class="actionbar">${button("random","Surprise me","retry")}${button("new-go","Use this flight","next","primary")}</div>
      <small class="fine">${app.live&&!w.done?"Choosing a flight ends the current session. ":""}Each new flight gets fresh traffic.</small>`);
    function draw(){
      for(const b of body.querySelectorAll("[data-field]"))b.setAttribute("aria-pressed",b.dataset.field===field);
      for(const b of body.querySelectorAll("[data-start]"))b.setAttribute("aria-pressed",b.dataset.start===start);
      const list=available(field).filter(m=>m.free||m.start===start);
      if(!list.includes(mission))mission=list[0];
      $("missions").innerHTML=list.map(m=>`<button type="button" class="flight-card" data-flight="${m.id}" aria-pressed="${m===mission}"><span>${esc(m.free?"Free flight · Choose as you fly":missionTitle(m,dir))}</span>${m===mission?icon("check",17):""}</button>`).join("");
      show("dir",!!mission.away);
    }
    draw();
    $("field").onclick=e=>{
      const b=e.target.closest("[data-field]");
      if(!b||b.dataset.field===field)return;
      field=b.dataset.field;
      const airport=airportById(field);
      if(airport.metro){
        start="ramp";
        mission=available(field).find(m=>m.metro);
      }
      dir=airport.tower?"north":"straight";
      $("direction").value=dir;
      draw();
    };
    $("direction").onchange=e=>{dir=e.target.value;draw();};
    body.querySelector(".segments").onclick=e=>{const b=e.target.closest("[data-start]");if(b){start=b.dataset.start;draw();}};
    $("missions").onclick=e=>{
      const b=e.target.closest("[data-flight]");
      if(b){
        mission=available(field).find(m=>m.id===b.dataset.flight);
        draw();body.querySelector('[data-flight="'+mission.id+'"]').focus({preventScroll:true});
      }
    };
    function chooseNew(){
      switchFlight({field,mission:mission.id,start:mission.free?start:mission.start,direction:dir,seed:seedFromBrowser(),type:prefs.type,tail:prefs.tail});
    }
    selectOn("new-go",chooseNew);
    selectOn("random",()=>{
      const list=available(field).filter(m=>m!==f.mission);
      mission=list[Math.floor(Math.random()*list.length)];
      if(airportById(field).tower)dir=directions[Math.floor(Math.random()*directions.length)];
      chooseNew();
    });
  }
  function settings(f,w){
    const active=app.live&&!w.done;
    header("Radio settings",
      eyebrow(active?"Your next flight":"Your aircraft")+
      `<div class="aircraft-form">${select("type","Radio name",AIRCRAFT_TYPES.map(a=>[a.id,a.label]),prefs.type)}
        <label class="select-row">Tail number<input type="text" id="tail" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(prefs.tail)}" maxlength="6"></label></div>
      <p id="tail-error" class="repair" role="alert" hidden></p>`+
      eyebrow("Receiver")+
      `<label class="row volume">Volume<input id="volume" type="range" min="10" max="100" value="${Math.round(prefs.volume*100)}"></label>`+
      select("rate","Voice speed",[[.8,"0.8×"],[.9,"0.9×"],[1,"Normal"],[1.1,"1.1×"]],prefs.rate)+
      select("overlap","Overlapping transmissions",[["off","Off"],["occasional","Occasional"],["busy","More frequent"]],prefs.overlap)+
      toggle("clean","Clear audio without radio effects",prefs.clean)+
      toggle("captions",w.taxiOnly?"Show captions for this exercise":"Show captions",app.captions())+
      toggle("fast","Shorten quiet gaps in flight",prefs.fast)+
      action("Save settings")+`<small class="fine">Speech is recognized on this device. Your mic audio isn’t saved.</small>`);
    selectOn("resume",()=>{
      const next=$("tail").value.trim().toUpperCase();
      if(!validTail(next)){
        text("tail-error","Enter a U.S. registration such as N172SP.");show("tail-error");$("tail").focus();return;
      }
      const type=$("type").value,tail=next.startsWith("N")?next:"N"+next;
      app.setCaptions($("captions").checked);
      Object.assign(prefs,{tail,type,volume:+$("volume").value/100,rate:+$("rate").value,
        overlap:$("overlap").value,fast:$("fast").checked,clean:$("clean").checked});
      app.save();
      if(!active&&(tail!==w.cs.tail||type!==w.cs.type))switchFlight({...f.config,tail,type});
      else close();
    });
  }
  function log(f,w){
    const log=w.air.received,filter=w.field.tower&&log.some(q=>q.own)&&log.some(q=>!q.own&&q.key!=="pilot");
    header("Radio log",
      (filter?toggle("direct","Just my exchanges",false):"")+
      `<div id="ledger">${log.map(q=>entry(q,{replay:true})).join("")||blurb("No transmissions yet.")}</div>`+
      action(w.done?"Flight review":app.live?"Back to flight":"Close"));
    if(filter)$("direct").onchange=e=>{
      stop();body.querySelectorAll(".call:not([data-own]):not([data-user])").forEach(row=>row.hidden=e.target.checked);
    };
    if(w.done)selectOn("resume",()=>open("review"));
    requestAnimationFrame(()=>{if(selected==="log")body.scrollTop=body.scrollHeight;});
  }
  function review(f,w){
    const title=w.done.incomplete?"Flight incomplete":f.goalResult==="met"?"Goal reached":"Flight recap";
    const summary=`${time(w.now-f.began)} · ${w.calls} pilot calls · ${w.retries} retr${w.retries===1?"y":"ies"} · ${w.passes} missed`;
    const notes=w.notes.map(q=>`<li><time>${time(q.time)}</time><div><b>${esc(q.title)}</b>${blurb(q.text)}</div></li>`).join("");
    const pad=$("scratch").value.trim();
    const copies=w.surfaceRoute?.copied||[];
    const strips=copies.map(({assign,cross,via,route,hold,bay})=>
      [assign&&"RWY 32L",cross&&"Cross "+cross+" at "+via,route.slice(cross?1:0).split("").join(" → "),hold&&"Hold short "+hold,bay&&"Run-up"].filter(Boolean).join(" · "));
    const route=strips.length?`<div class="route-recap">${eyebrow("Taxi readbacks")}${strips.map(s=>`<div>${esc(s)}</div>`).join("")}</div>`:"";
    header(title,eyebrow(w.field.name)+`<h3>${esc(f.outcome)}</h3>${blurb(summary)}${route}
      ${pad?`<div class="note-recap">${eyebrow("Your notes")}<div>${esc(pad)}</div></div>`:""}
      <div class="actionbar">${button("again","Fly again","retry")}${button("next","New flight","plus","primary")}</div>
      <div class="row">${eyebrow("What happened")}<button id="review-log" class="text">Radio log ${icon("next")}</button></div>
      <ol class="events">${notes||"<li>No flight events recorded.</li>"}</ol>`);
    selectOn("again",()=>switchFlight({...f.config,tail:prefs.tail,type:prefs.type,seed:seedFromBrowser()}));
    selectOn("next",()=>open("new"));
    selectOn("review-log",()=>open("log"));
  }
  function open(which){
    const f=app.flight,w=f.world;
    if(!dialog.open)previousFocus=document.activeElement;
    rx.pause();stop();
    selected=which;
    dialog.dataset.panel=which;
    if(which==="settings")settings(f,w);
    if(which==="new")choose(f,w);
    if(which==="help")help(f,w);
    if(which==="pause"){
      header("Paused",eyebrow(stationName(w)+" · "+channel(w.freq))+`<h3>${esc(locationOf(w))}</h3>`+
        blurb(f.monitoring?"Traffic and radio are paused.":f.title)+action("Resume")+
        `<div class="actionbar">${button("restart","Restart flight","retry")}${button("change","New flight","plus")}</div>`);
      selectOn("restart",()=>switchFlight({...f.config,type:prefs.type,tail:prefs.tail}));
      selectOn("change",()=>open("new"));
    }
    if(which==="log")log(f,w);
    if(which==="review")review(f,w);
    if(which==="end"){
      header("End this flight?",blurb("You can review your calls and see how the flight unfolded.")+
        `<div class="actionbar">${button("resume","Keep flying")}${button("debrief","End and review","","primary")}</div>`);
      selectOn("debrief",()=>{w.finish(w.free?"Free flight complete":"Flight ended",!w.free);open("review");});
    }
    if(!dialog.open)dialog.showModal();
    $("close").focus({preventScroll:true});
  }
  dialog.oncancel=e=>{e.preventDefault();close();};
  dialog.addEventListener("click",async e=>{
    const b=e.target.closest("[data-replay]");
    if(!b){
      if(e.target===dialog&&!selected.startsWith("review")){
        const r=dialog.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
      }
      return;
    }
    const q=app.flight.world.air.received.find(m=>m.serial===Number(b.dataset.replay));
    const prior=playing;stop();
    if(prior===b||!q)return;
    const count=epoch;
    if(rx.muted)rx.mute(false);
    rx.audio.unlock();playing=b;b.setAttribute("aria-pressed","true");
    const result=await rx.play(q).catch(()=>null);
    if(count!==epoch)return;
    if(!result?.spoken&&!b.closest(".call").querySelector(".audio-error"))
      b.closest(".call").insertAdjacentHTML("beforeend",'<small class="audio-error">Recording unavailable. The transcript is shown above.</small>');
    stop();
  });
  selectOn("close",()=>close());
  return {open};
}
