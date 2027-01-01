import {plane} from "./aircraft.js?v=ab3aa35168";
import {box,line,ink,signBoard} from "./aerodrome.js?v=ab3aa35168";
import {callParts} from "./call-parts.js?v=ab3aa35168";
import {speechPrivacy,coolLanguage} from "./service.js?v=ab3aa35168";
import {rehearsal,bindRehearsal} from "./rehearsal.js?v=ab3aa35168";
import {exampleLine,replyPurpose} from "./call-examples.js?v=ab3aa35168";
import {exampleParts} from "./example.js?v=ab3aa35168";
import {nextStep,offerWeather,firstCallTip,lastInstruction,recoveryCalls,previousAttempt} from "./guidance.js?v=ab3aa35168";
import {designator,runwayPlan} from "../radio/js/runway-markings.js?v=ab3aa35168";
import {spellString,speakRunway} from "../radio/js/callsign.js?v=ab3aa35168";
import {airportColumns} from "./fields.js?v=ab3aa35168";
import {flightForecasts,degrees,runwayCaption} from "./runways.js?v=ab3aa35168";
import {moreCalls} from "./cues.js?v=ab3aa35168";
import {available,airportById,directions,directionName,missionTitle,newFlight,validTail,AIRCRAFT_TYPES,locationOf} from "./flight.js?v=ab3aa35168";
import {$,esc,text,show,entry,button,icon,channel,time,stationName,cap} from "./ui.js?v=ab3aa35168";

const options=(list,selected)=>list.map(([v,label])=>`<option value="${esc(v)}" ${v===selected?"selected":""}>${esc(label)}</option>`).join("");
const select=(id,label,list,value)=>`<label class="select-row">${label}<select id="${id}">${options(list,value)}</select></label>`;
const toggle=(id,label,yes)=>`<label class="row toggle"><span>${label}</span><input type="checkbox" id="${id}" ${yes?"checked":""}></label>`;
const blurb=s=>`<p>${esc(s)}</p>`;
const eyebrow=s=>`<div class="eyebrow">${esc(s)}</div>`;
const action=(label="Resume")=>`<div class="actionbar">${button("resume",label,"","primary wide")}</div>`;
const starts=[["hold","Runway"],["ramp","Ramp"],["inbound","Inbound"],["arrival","Arrival"]];

// Look along the runway from final. Reuse the map’s actual runway
// lettering and stripe count, even when the overhead map is rotated.
function runwayPair(w,listen){
  const {parallel}=w.field;
  const rw=w.surfaceRoute?.assignedRunway||w.field.rw;
  if(!parallel||w.com.source.field.id!==w.field.id)return "";
  const pair=[w.field.rw,parallel.rw].sort();
  const strip=end=>w.airport.runways.find(r=>r.ends.includes(end));
  const reciprocal=strip(rw).ends.find(x=>x!==rw);
  const threshold=end=>{
    const {width,stripes}=runwayPlan(strip(end));
    const bars=[];
    for(const s of [-1,1])for(let i=0;i<stripes/2;i++)
      bars.push(`<rect x="${s*(1.5+2*i)*5.75-2.875}" y="-62" width="5.75" height="57"/>`);
    const {shapes}=designator(end);
    const ink=shapes.map((shape,i)=>{
      const d=shape.map(ring=>"M"+ring.join(" ")+"Z").join("");
      const letter=i===shapes.length-1;
      return `<path d="${d}"${letter&&end===rw?' fill="#ffcb78"':""}/>`;
    }).join("");
    const title="Runway "+speakRunway(end),side=end.endsWith("L")?"Left":"Right";
    return `<div class="threshold short-example" data-end="${end}">
      <svg aria-hidden="true" viewBox="-100 -216 200 219" fill="#edf4fa">
        <rect x="${-width/2}" y="-216" width="${width}" height="216" fill="#415468"/>
        <path d="M0-216v21m0 11v14" stroke="#edf4fa" stroke-width="3"/>
        <g fill-rule="evenodd" transform="translate(0 ${stripes?-74:-18}) scale(1 -.60)">${ink}</g>
        ${bars.join("")}
      </svg>
      ${listen(title+".","Hear "+title,parseInt(end)+" "+side)}
    </div>`;
  };
  const side=rw.endsWith("L")?"left":"right";
  return `<details class="parallel-help"><summary>Which runway is ${rw}?</summary>
    ${blurb("On final, "+rw+" is on your "+side+". From the opposite direction, that same strip is "+reciprocal+".")}
    <div class="thresholds">${pair.map(threshold).join("")}</div>
    ${blurb("Say the number and side together. Listen separately for the direction of a turn or traffic pattern.")}
  </details>`;
}

export function sheets(app){
  const {rx,prefs} = app;
  const dialog=$("sheet"),body=$("sheet-body");
  let selected="",previousFocus,playing=null,epoch=0,restoreMute=false;
  const samples=new Map();
  let trial;
  function listen(text,label,caption=""){
    const clips=exampleParts(text);
    if(!clips)return "";
    const k=samples.size;
    samples.set(k,{text,clips});
    return `<button type="button" class="playback" data-sample="${k}" aria-pressed="false" aria-label="${esc(label)}" title="${esc(label)}">${esc(caption)}${icon("volume",16)}</button>`;
  }
  function demonstration(text,w,primary=false,optional=false,keep=""){
    const id=[w.cs.fullSpoken,w.cs.abbrevSpoken].find(name=>text.includes(name));
    // Keep the whole sentence selectable. Highlight the callsign so
    // students can spot it whether it comes at the beginning or end.
    const line=exampleLine(w,text);
    const play=listen(text,primary?"Listen to the example":"Listen to this response");
    const parts=primary&&callParts(w,text);
    const study=parts?`<button type="button" class="text" id="split-call" aria-expanded="false" aria-controls="call-parts">Break it down</button>
      <dl id="call-parts" hidden>${parts.map(([role,words])=>`<div>
        <dt>${esc(role)}${listen(words,"Listen to “"+words+"”")}</dt>
        <dd>${words===id?`<strong>${esc(words)}</strong>`:esc(words)}</dd>
      </div>`).join("")}</dl>`:"";
    return primary?`<div class="example"><div class="sample-label">${eyebrow(optional?"Optional call":"One way to say it")}${play}</div><p>“${line}”</p>${keep}${study}</div>`:
      `<div class="short-example"><p>“${line}”</p>${play}</div>`;
  }
  const selectOn=(id,fn)=>{const el=$(id);if(el)el.onclick=fn;};
  function stop(){
    epoch++;
    if(playing){
      playing.setAttribute("aria-pressed","false");
      playing=null;
    }
    rx.audio.stop();
    if(restoreMute){rx.mute(true);restoreMute=false;}
  }
  // Students can retry a failed flight from the same initial conditions.
  // Ordinary recaps still start a fresh flight with different traffic.
  const nextAttempt=f=>f.world.done?.deviation||f.world.done?.safety?{...f.config}:
    newFlight({...f.config,tail:prefs.tail,type:prefs.type},f.world.field);
  function close(resume=true){
    if(!dialog.open)return;
    trial?.dispose();trial=null;
    stop();dialog.close();
    const ended=!!app.flight.world.done;
    selected="";
    if(resume&&ended)app.enter(nextAttempt(app.flight));
    else if(resume&&app.live)app.resume();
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
    selectOn("resume",()=>close());
  }
  function signs(w){
    const [left,right]=w.airport.runways.find(r=>r.ends.includes(w.field.rw)).ends;
    const liberty=w.field.id==="KSQM";
    const taxiway=liberty?(left==="14R"?"F":"E"):"A2";
    const face=w.airport.holdLines.find(t=>t.twy===taxiway).rwy;
    const mapLabel=liberty?left+"-"+right:face;
    const [pilotLeft,pilotRight]=face.split("-");
    header("Runway holding signs",eyebrow(w.field.name+" · Example at "+taxiway)+
      `<div class="sign-views"><button id="sign-map" type="button">Map view</button>
        <button id="sign-nose" type="button">Nose up</button></div>
      <canvas width="840" height="430" id="sign-example" role="img"></canvas>
      <p id="sign-caption"></p>`+
      blurb("Read the red sign while facing the runway at the hold line. The first number gives the threshold on your left. The second gives the one on your right.")+
      blurb("The order stays the same when the wind changes. At a runway end you may see just one number.")+action(app.live?"Back to flight":"Got it"));
    function draw(nose){
      $("sign-map").setAttribute("aria-pressed",String(!nose));
      $("sign-nose").setAttribute("aria-pressed",String(nose));
      const [lo,hi]=nose?[pilotLeft,pilotRight]:[left,right];
      const up=nose||pilotLeft===left;
      const canvas=$("sign-example"),c=canvas.getContext("2d");
      const caption=nose?"Facing the runway on "+taxiway+", "+pilotLeft+" is to your left and "+pilotRight+" to your right. The sign reads "+face+".":
        "The map puts "+left+" on the left and "+right+" on the right. "+
        (liberty?"The map label follows that order. ":"")+"Switch to Nose up to see the sign from the cockpit.";
      text("sign-caption",caption);
      canvas.setAttribute("aria-label",caption);
      c.setTransform(2,0,0,2,0,0);
      const x=up?238:182,y=up?44:171,d=up?-1:1;
      box(c,0,0,420,215,"#10212c");
      for(let i=0;i<420;i+=28)line(c,[[i,0],[i,215]],"#192f3b",1);
      for(let i=0;i<215;i+=28)line(c,[[0,i],[420,i]],"#192f3b",1);
      box(c,x-22,up?y:0,44,171,"#36495b");
      line(c,[[x,215-y+d*31],[x,y-d*55]],"#ffcb4a",2);
      line(c,[[x,y-d*38],[x,y]],"#ffcb4a",2);
      for(let i=0;i<4;i++){
        const ty=y-d*(54-i*4);
        line(c,[[x-22,ty],[x+22,ty]],"#ffdc55",2.6,i<2?[]:[7,5]);
      }
      box(c,12,y-22,396,44,"#45586c",2);
      for(const side of [-1,1]){
        line(c,[[12,y+side*20],[408,y+side*20]],"#cdd8e4",1.6);
        for(let i=0;i<6;i++)box(c,210+side*184-9,y-14+i*5,18,2.5,"#edf4ff");
      }
      line(c,[[90,y],[330,y]],"#dbe7f2",2,[16,12]);
      ink(c,lo,60,y,20,"#f4f7ff","center","monospace",700);
      ink(c,hi,360,y,20,"#f4f7ff","center","monospace",700);
      plane(c,x,215-y,up?0:Math.PI,79,{own:true,model:"c172"});
      signBoard(c,x+d*107,y-d*49,24,[["loc",taxiway],["rw",nose?face:mapLabel]]);
    }
    selectOn("sign-map",()=>draw(false));
    selectOn("sign-nose",()=>draw(true));
    draw(false);
  }
  function identity(w){
    const {cs}=w;
    const controller=w.com.onChannel&&w.field.tower&&["ground","tower","departure","approach"].includes(w.station);
    const short=controller&&w.air.short&&cs.abbrevSpoken!==cs.fullSpoken;
    const pronunciation=(label,words)=>
      `<div class="example"><div class="sample-label">${eyebrow(label)}${listen(words+".","Hear "+label.toLowerCase(),"Listen")}</div><p>${esc(words)}</p></div>`;
    const note=short?"This controller has shortened your callsign. Keep using the full one if another aircraft sounds similar.":
      w.com.source.field.tower?"Use the full callsign on first contact with each controller. Wait for that controller to shorten it first.":
      "Use the full callsign so other pilots can identify you. Say the airport name at the beginning and end of your traffic call.";
    header(cs.displayFull,eyebrow("Your callsign · Paused")+pronunciation("Full callsign",cs.fullSpoken)+
      (short?pronunciation("Short callsign",cs.abbrevSpoken):"")+blurb(note)+action("Back to flight"));
  }
  function help(f,w){
    const delta=w.field.delta;
    const {cs}=w;
    const full="November "+spellString(cs.body);
    const first=cs.fullSpoken===full?"“"+full+"”":"“"+full+"” or “"+cs.fullSpoken+"”";
    const identity=w.com.source.field.tower?
      blurb("Use your full callsign on first contact with each controller. For your airplane, say "+first+".")+
      blurb("Wait for that controller to shorten your callsign first. If another aircraft sounds similar, keep using your full ID."):
      blurb("Give your aircraft type and registration so nearby pilots can identify you. Include the airport name at the beginning and end of your traffic call.");
    const ground=w.pilot?.ground;
    const route=app.live&&!f.monitoring&&ground?.canHint?
      button("help-route",ground.hint?"Hide taxi route":"Show taxi route","map","text wx-shortcut"):"";
    const map=`${runwayPair(w,listen)}${w.pilot?`<details><summary>How to move your airplane</summary>
      ${blurb("Zoom in for names, or touch and hold a point to identify it. Tap a taxiway or use Taxi points. Add junctions in order, then a stop. Check your blue route and press Taxi. Stop pauses the plane, or press X on a keyboard.")}
      ${blurb("Blue circles are turns. The amber bars mark places to hold short. Red diamonds are on the runway. Zoom in to separate nearby points.")}
      ${blurb(w.field.tower?"Read back your clearance before moving. Help can show the cleared path in green. If you need directions one turn at a time, ask Ground for progressive taxi.":"Tell nearby traffic what you intend to do and check for conflicting traffic before you move. Wait if the runway is occupied or another airplane is on short final.")}
      ${blurb("In the pattern, choose when to turn or extend. Say “going around” on the radio to abandon a landing. When navigating on your own, tap the map or set Course and press Fly. Choose Return when you want to come back.")}
    </details>`:""}<details><summary>Using your callsign</summary>${identity}</details><details><summary>Using COM 1</summary>
      ${blurb("Tap a station key to tune immediately, even during a call. Tap the blue frequency for the full list, including other airports. The map stays with your own flight.")}
      ${blurb("Tap STBY to prepare a frequency while you listen. Press the arrows to swap. You can also enter a frequency in 25 kHz steps. Unassigned channels are silent.")}
      ${blurb("Changing frequencies stops your transmission. You still need to answer instructions on the right frequency. If you missed part of a call, ask for it again.")}
    </details><details><summary>Using the map</summary>
      ${blurb("Drag to pan. Pinch or scroll to zoom. Tap a plane, an edge arrow or a pilot’s name on the radio to follow that aircraft. Open the view menu to see all nearby callsigns.")}
      ${blurb("All traffic keeps the airport and nearby aircraft in view. The target returns to Follow me and resets the zoom. Expand beside the weather for more space. On larger maps, drag the small overview to move across the field.")}
      ${delta?blurb("The dashed blue line marks "+w.field.short+"’s simulated Class D, "+delta.radius+" NM from the airport center, from the surface through "+delta.top.toLocaleString("en-US")+" ft MSL. Actual boundaries vary by airport.")+blurb("Report midfield when requested. Stay with Tower through the crossing unless ATC authorizes a change or hands you off."):""}
      ${blurb("With the map focused, use the arrow keys, + and −. F fits traffic and Home resets the view.")}</details>`;
    if(f.monitoring&&!w.receivingWeather){
      header("Listening to traffic",blurb("The green aircraft is transmitting or being addressed. Its position appears below the map. Tap a plane to keep following it while other pilots talk.")+
        blurb("Join flight brings you into the same traffic when there’s room. "+(w.free?"Choose your route by radio.":"Your goal is to "+f.title[0].toLowerCase()+f.title.slice(1)))+
        map+action("Keep listening"));return;
    }
    const h=f.help();
    const last=lastInstruction(w);
    const extra=last?eyebrow(last.serial===w.air.lastOwn?.serial?"Your instruction":"Last call to you")+entry(last,{replay:true}):"";
    const optional=w.need==="listen"&&!w.question&&!f.goAroundDue&&!w.runwayConflict&&!w.canRecoverLanding&&
      nextStep(f)?.[0]!=="Your turn";
    const keep=line=>app.live&&app.examples?.has(line)?
      '<button type="button" class="text keep-example" title="Return to the radio with this example in view" data-keep="'+(line===h.example?"example":"alternative")+'">'+icon("mic",16)+'Show by mic</button>':"";
    const cue=h.example?demonstration(h.example,w,true,optional,keep(h.example)):"";
    const tryCall=h.example&&f.com.onChannel&&!w.pending&&!w.done&&!w.receivingWeather&&
      !w.air.active?.own&&!w.preview(h.example).issue;
    const altLabel=replyPurpose(h.alternative)||(optional?"Optional call":"Another response");
    const alt=h.alternative?`<details><summary>${altLabel}</summary>${demonstration(h.alternative,w)}${keep(h.alternative)}</details>`:"";
    const recoveries=recoveryCalls(w,h);
    const recovery=recoveries.map(({title,text})=>`<details><summary>${title}</summary>${demonstration(text,w)}</details>`).join("");
    const tip=h.example&&firstCallTip(w);
    const wx=offerWeather(w)?button("help-wx","Tune "+w.observation.station.toUpperCase()+" "+channel(w.observation.freq),"volume","text wx-shortcut"):"";
    const detail=tip&&w.need==="ramp"&&w.field.tower?
      "Give Ground your full callsign, where you’re parked and what you want to do.":h.detail;
    const checkIn=h.example?.replace(cs.fullSpoken,cs.fullSpoken+", student pilot");
    const student=checkIn&&checkIn!==h.example&&w.field.tower&&!w.contact&&
      !w.air.missed&&w.preview(checkIn).studentPilot?
      `<details id="student-id"><summary>Tell ATC you’re a student</summary>${blurb("You can add “student pilot” on first contact with each controller. In this trainer, that controller will speak a little slower to you and leave you more time to reply.")}${demonstration(checkIn,w)}</details>`:"";
    const practice=(!app.live||tip)&&w.field.tower&&h.example?
      toggle("pause-coach","Pause for help after ATC calls me",prefs.pauseReplies):"";
    const suggestions=moreCalls(f,h,recoveries.map(r=>r.text));
    const more=suggestions.length?`<details><summary>Other calls to try</summary>${suggestions.map(s=>demonstration(s,w)).join("")}</details>`:"";
    const attempt=previousAttempt(w);
    const issue=f.com.onChannel&&!w.receivingWeather&&(attempt?.hint||w.repair);
    const advice=issue?`<p class="repair">${esc(issue)}</p>`:"";
    const compare=attempt?`<details id="retry-call"><summary>Review your last call</summary><p>“${esc(attempt.text)}”</p></details>`:"";
    const notes=`<details><summary>How this flight works</summary>
      ${blurb("History pauses the flight so you can read and replay transmissions. For live text, turn on Show current transmission in Radio settings.")}
      ${w.northRamp?blurb("Use Notes for your clearance. For this exercise, read back the taxiways in order, including each runway side, crossing and hold point. If you lose your place, ask Ground to say again or request progressive taxi."):""}
      ${blurb("Wait for a gap. Hold the mic or Space while you speak, or use the keyboard to type. "+(w.pilot?"You control the airplane on the map. Taxi clearance alone won’t start it moving.":"The airplane flies automatically. Your calls and traffic affect what happens next."))}
      ${blurb(w.field.tower?"You can request a different plan or ask the controller to say again. A line-up instruction lets you enter and stop on the runway. Wait for separate takeoff clearance.":"Make position and intention reports to other pilots. No controller issues clearances on CTAF. Listen, look for traffic and leave space.")}
      ${w.field.tower?blurb(w.field.short+" simulates a towered airport with terminal radar service. Ask Ground or Tower for flight following on departure. Stay VFR and say “unable” if an assignment won’t work."):""}
      ${blurb("This is a simulated U.S. airport. Times and distances are compressed. The chart is for orientation only.")}
    </details>`;
    header("Help",eyebrow(stationName(w)+" · "+channel(w.freq)+(app.live?" · Paused":""))+
      `<h3>${esc(h.title)}</h3>${blurb(detail)}${tip?blurb(tip):""}${wx}${route}${advice}${extra}${cue}${tryCall?rehearsal():""}${compare}${practice}${student}${alt}${recovery}${more}${map}${notes}`+action(app.live?"Back to flight":"Got it"));
    for(const b of body.querySelectorAll("[data-keep]"))b.onclick=()=>{
      const line=h[b.dataset.keep];
      close();app.examples.showLine(line);
    };
    if(route)selectOn("help-route",()=>{
      const points=ground.toggleHint();
      close();
      if(points)app.fitRoute(points);
      $("map").focus({preventScroll:true});
    });
    selectOn("split-call",event=>{
      const b=event.currentTarget,split=$("call-parts").hidden;
      if(!split&&playing?.closest("#call-parts"))stop();
      b.setAttribute("aria-expanded",split);
      b.textContent=split?"Show full call":"Break it down";
      body.querySelector(".example p").hidden=split;
      show("call-parts",split);
      if(split)b.closest(".example").scrollIntoView({block:"nearest"});
    });
    if(wx)selectOn("help-wx",()=>{
      close();app.tuneWeather();
      $("back-freq")?.focus({preventScroll:true});
      $("interaction").scrollIntoView({block:"nearest"});
    });
    if(tryCall)trial=bindRehearsal(rx,h.example,stop,app.live);
    if(practice)$("pause-coach").onchange=e=>{prefs.pauseReplies=e.target.checked;app.save();};
  }
  function choose(f,w){
    const group=start=>start==="clear"?"arrival":start;
    let field=f.config.field,mission=f.mission,start=group(f.config.start),dir=f.config.direction;
    let wind=f.config.wind||"";
    const forecast=()=>[["","Vary each flight"],...flightForecasts(field,mission.id).map(r=>[r.wind,degrees(r.wind)+"° at "+r.speed+" kt"])];
    header("New flight",
      `<div id="flight-options"><div id="field" aria-label="Airport" role="group">${airportColumns.map(({title,fields})=>
        `<div class="airports">${eyebrow(title)}${fields.map(a=>
          `<button type="button" data-field="${a.id}" class="flight-card"><strong>${esc(a.name)}</strong><span>${cap(a.density)} · ${runwayCaption(a)}</span></button>`).join("")}</div>`).join("")}</div>`+
      `${select("wind","Wind",forecast(),wind)}
      <div class="group">${eyebrow("Start at")}<div class="segments">${starts.map(([id,name])=>`<button class="choice" data-start="${id}" type="button">${name}</button>`).join("")}</div></div>
      <div class="group">${eyebrow("Flight goal")}<div id="missions"></div></div>
      <div id="airplane-mode">${select("flight-controls","Airplane",[["pilot","Map + radio"],["auto","Radio only"]],f.config.controls||"pilot")}</div>
      <div id="dir">${select("direction","Direction of flight",directions.map(d=>[d,cap(directionName(d))]),dir)}</div>
      <small class="fine">Each new flight gets fresh traffic.</small></div>
      <div class="actionbar">${button("random","Surprise me","retry")}${button("new-go","Use this flight","next","primary")}</div>
      ${app.live&&!w.done?'<small class="fine">Choosing a flight ends this session.</small>':""}`);
    function draw(){
      for(const b of body.querySelectorAll("[data-field]"))b.setAttribute("aria-pressed",b.dataset.field===field);
      for(const b of body.querySelectorAll("[data-start]"))b.setAttribute("aria-pressed",b.dataset.start===start);
      const list=available(field).filter(m=>m.free||group(m.start)===start);
      if(!list.includes(mission))mission=list[0];
      const choices=forecast();
      if(!choices.some(row=>row[0]===wind))wind="";
      $("wind").innerHTML=options(choices,wind);
      $("missions").innerHTML=list.map(m=>`<button type="button" class="flight-card" data-flight="${m.id}" aria-pressed="${m===mission}"><span>${esc(m.free?"Free flight · Choose as you fly":missionTitle(m,dir,airportById(field)))}</span>${m===mission?icon("check",17):""}</button>`).join("");
      show("dir",!!mission.away);
      show("airplane-mode",mission.free);
    }
    draw();
    $("field").onclick=e=>{
      const b=e.target.closest("[data-field]");
      if(!b||b.dataset.field===field)return;
      field=b.dataset.field;
      wind="";
      const airport=airportById(field);
      if(airport.metro&&!mission.free){
        start="ramp";
        mission=available(field).find(m=>m.metro);
      }
      dir=airport.tower?"north":"straight";
      $("direction").value=dir;
      draw();
    };
    $("wind").onchange=e=>{wind=Number(e.target.value)||"";};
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
      switchFlight(newFlight({field,mission:mission.id,controls:$("flight-controls").value,start:mission.free?start:mission.start,direction:dir,wind,type:prefs.type,tail:prefs.tail},w.field));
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
      toggle("rotate-tail","New callsign each flight",prefs.rotate)+
      `<div class="aircraft-form">${select("type","Radio name",AIRCRAFT_TYPES.map(a=>[a.id,a.label]),prefs.type)}
        <label class="select-row">Tail number<input type="text" id="tail" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(prefs.tail)}" maxlength="6"></label></div>
      <p id="tail-error" class="repair" role="alert" hidden></p>`+
      eyebrow("Practice support")+
      toggle("hints","Show next-call hints",prefs.hints)+
      toggle("pause-replies","Pause for help after ATC calls me",prefs.pauseReplies)+
      eyebrow("Receiver")+
      `<label class="row volume">Volume<input id="volume" type="range" min="10" max="100" value="${Math.round(prefs.volume*100)}"></label>`+
      select("rate","Voice speed",[[.8,"0.8×"],[.9,"0.9×"],[1,"Normal"],[1.1,"1.1×"]],prefs.rate)+
      select("overlap","Overlapping transmissions",[["off","Off"],["occasional","Occasional"],["busy","More frequent"]],prefs.overlap)+
      toggle("clean","Clear audio without radio effects",prefs.clean)+
      toggle("captions",w.taxiPractice?"Show current transmission for this exercise":"Show current transmission",app.captions())+
      toggle("fast","Shorten quiet gaps in flight",prefs.fast)+
      action("Save settings")+`<small class="fine">${speechPrivacy} <a href="../radio/audio/credits.txt" target="_blank" rel="noopener">Voice credits</a></small>`);
    const tailMode=()=>{
      $("tail").disabled=$("rotate-tail").checked;
      $("tail").value=$("tail").disabled?(active?"Random":w.cs.tail):prefs.tail;
      show("tail-error",false);
    };
    $("rotate-tail").onchange=tailMode;
    tailMode();
    selectOn("resume",()=>{
      const rotate=$("rotate-tail").checked,changed=rotate!==prefs.rotate;
      const next=rotate?prefs.tail:$("tail").value.trim().toUpperCase();
      if(!validTail(next)){
        text("tail-error","Enter a U.S. registration such as N172SP.");show("tail-error");$("tail").focus();return;
      }
      const type=$("type").value,tail=next.startsWith("N")?next:"N"+next;
      app.setCaptions($("captions").checked);
      Object.assign(prefs,{tail,type,rotate,volume:+$("volume").value/100,rate:+$("rate").value,
        hints:$("hints").checked,pauseReplies:$("pause-replies").checked,overlap:$("overlap").value,fast:$("fast").checked,clean:$("clean").checked});
      app.save();
      if(!active&&(changed||!rotate&&tail!==w.cs.tail))switchFlight({...f.config,cast:null,tail,type});
      else if(!active&&type!==w.cs.type)switchFlight({...f.config,type});
      else close();
    });
  }
  function log(f,w){
    const log=w.air.received,filter=w.field.tower&&log.some(q=>q.own)&&log.some(q=>!q.own&&q.key!=="pilot");
    const paused=app.live&&!w.done;
    const meta=(paused?'<span>'+icon("pause",14)+'Paused</span>':"")+(filter?toggle("direct","Just my exchanges",false):"");
    header("Radio history",
      (meta?`<div class="history-filters">${meta}</div>`:"")+
      `<div id="ledger" tabindex="0" role="region" aria-label="Transmissions in time order">${log.map(q=>entry(q,{replay:true})).join("")||blurb("No transmissions yet.")}</div>`+
      action(w.done?"Flight review":paused?f.monitoring?"Resume listening":"Resume flight":"Close"));
    const newest=()=>{if(selected==="log")$("ledger").scrollTop=$("ledger").scrollHeight;};
    if(filter)$("direct").onchange=e=>{
      stop();body.querySelectorAll(".call:not([data-own]):not([data-user])").forEach(row=>row.hidden=e.target.checked);
      newest();
    };
    if(w.done)selectOn("resume",()=>open("review"));
    requestAnimationFrame(newest);
  }
  function review(f,w){
    const failure=w.done.safety||w.done.deviation;
    const playback=w.done.safety?.reaction||w.done.call;
    const title=w.done.safety?"Runway conflict":failure?"Possible pilot deviation":w.done.manual?"Flight recap":w.done.incomplete?"Flight incomplete":f.goalResult==="met"?"Goal reached":"Flight recap";
    // Visits include the failed transmission and earlier corrections.
    const calls=f.visits.length;
    const summary=`${time(w.now-f.began)} · ${calls} pilot call${calls===1?"":"s"}`+
      (failure?"":` · ${w.retries} retr${w.retries===1?"y":"ies"} · ${w.passes} missed`);
    const notes=w.notes.map(q=>`<li><time>${time(q.time)}</time><div><b>${esc(q.title)}</b>${blurb(q.text)}</div></li>`).join("");
    const pad=$("scratch").value.trim();
    const copies=[...w.surfaceHistory||[],w.surfaceRoute].flatMap(r=>r?.copied||[]);
    const strips=copies.map(({assign,cross,via,route,hold,bay,rw,parking})=>
      [assign&&"RWY "+rw,cross&&"Cross "+cross+" at "+via,route.slice(cross?1:0).split("").join(" → "),hold&&"Hold short "+hold,bay&&"Run-up",parking&&"North ramp"].filter(Boolean).join(" · "));
    const route=strips.length?`<div class="route-recap">${eyebrow("Taxi readbacks")}${strips.map(s=>`<div>${esc(s)}</div>`).join("")}</div>`:"";
    // Keep the last example attached to its own instruction, even if the
    // student went on to fly a different pattern or switched frequencies.
    const retries=w.air.received.filter(q=>q.revisit).reverse();
    const heard=new Map(w.air.received.filter(q=>q.own&&!q.cut&&!q.offset).map(q=>[q.serial,q]));
    const revisit=retries.map((q,i)=>{
      const original=heard.get(q.revisit.instruction);
      const label=original?.speaker||(q.station==="ctaf"?"CTAF":"Your call");
      return `<details class="review-call" ${i===0?'id="revisit"':""}>
        <summary>${esc(label)} · ${time(q.time)}</summary>
        ${original?entry(original,{replay:true}):""}
        ${eyebrow(q.revisit.voice?"What the mic heard":"Your call")}${blurb("“"+q.text+"”")}<p class="repair">${esc(q.hint)}</p>
        ${eyebrow("One way to say it")}${demonstration(q.revisit.example,w)}
      </details>`;
    }).join("");
    const cause=failure?.pilot&&w.air.received.find(q=>q.key==="pilot"&&q.serial===failure.pilot);
    const result=failure?
      `<section class="deviation-review">
        <div class="failure-status"><span>${icon("flag",15)} Flight failed</span>${esc(w.field.name)}</div>
        <h3>${esc(w.done.title)}</h3>${blurb(failure.reason)}
        ${failure.order?entry(failure.order,{replay:true}):""}
        ${cause?`<div class="failure-call">${eyebrow((failure.voice||cause.revisit?.voice?"What the mic heard":"Your call")+" · "+time(cause.time))}${blurb("“"+cause.text+"”")}</div>`:""}
        <div class="retry-advice">${eyebrow("Next flight")}${blurb(failure.advice)}</div>
        <div class="actionbar">${button("again","Retry flight","retry","primary")}${button("next","New flight","plus")}</div>
        ${playback?entry(playback,{replay:true}):""}
      </section>`:eyebrow(w.field.name)+`<h3>${esc(f.outcome)}</h3>`;
    header(title,result+`${blurb(summary)}${route}
      ${pad?`<div class="note-recap">${eyebrow("Your notes")}<div>${esc(pad)}</div></div>`:""}
      ${failure?"":`<div class="actionbar">${button("again","Fly again","retry")}${button("next","New flight","plus","primary")}</div>`}
      ${revisit?eyebrow("Calls to practice")+revisit:""}<div class="row">${notes?eyebrow("What happened"):""}<button id="review-log" class="text">Radio history ${icon("next")}</button></div>
      ${notes?`<ol class="events">${notes}</ol>`:""}`);
    selectOn("again",()=>switchFlight(nextAttempt(f)));
    selectOn("next",()=>open("new"));
    selectOn("review-log",()=>open("log"));
  }
  function open(which){
    const f=app.flight,w=f.world;
    if(!dialog.open)previousFocus=document.activeElement;
    trial?.dispose();trial=null;
    rx.pause();stop();
    if(w.done)coolLanguage();
    samples.clear();
    selected=which;
    dialog.dataset.panel=which;
    if(which==="settings")settings(f,w);
    if(which==="new")choose(f,w);
    if(which==="help")help(f,w);
    if(which==="identity")identity(w);
    if(which==="signs")signs(w);
    if(which==="pause"){
      header("Paused",eyebrow(stationName(w)+" · "+channel(w.freq))+`<h3>${esc(locationOf(w))}</h3>`+
        blurb(f.monitoring?"Traffic and radio are paused.":f.title)+action("Resume")+
        `<div class="actionbar">${button("restart","Restart flight","retry")}${button("change","New flight","plus")}</div>`+
        `<div class="actionbar flight-options">${button("flight-settings","Radio settings","settings")}${w.incursion?"":button("flight-finish",f.monitoring?"Stop listening":"End flight")}</div>`);
      selectOn("restart",()=>switchFlight(f.config));
      selectOn("change",()=>open("new"));
      selectOn("flight-settings",()=>open("settings"));
      selectOn("flight-finish",()=>f.monitoring?switchFlight(f.config):open("end"));
    }
    if(which==="log")log(f,w);
    if(which==="review")review(f,w);
    if(which==="end"){
      header("End this flight?",blurb("You can review your calls and see how the flight unfolded.")+
        `<div class="actionbar">${button("resume","Keep flying")}${button("debrief","End and review","","primary")}</div>`);
      selectOn("debrief",()=>{w.finish(w.free?"Free flight complete":"Flight ended",!w.free);w.done.manual=true;open("review");});
    }
    if(!dialog.open)dialog.showModal();
    // Hidden dialogs retain their scroll position in some mobile browsers.
    body.scrollTop=0;
    $("close").focus({preventScroll:true});
  }
  dialog.oncancel=e=>{e.preventDefault();close();};
  dialog.addEventListener("click",async e=>{
    const b=e.target.closest("[data-replay],[data-sample]");
    if(!b){
      if(e.target===dialog&&!selected.startsWith("review")){
        const r=dialog.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
      }
      return;
    }
    const sample=samples.get(Number(b.dataset.sample));
    const q=app.flight.world.air.received.find(m=>m.serial===Number(b.dataset.replay));
    trial?.cancel();
    const prior=playing;stop();
    if(prior===b||!q&&!sample)return;
    const count=epoch;
    if(rx.muted){restoreMute=true;rx.mute(false);}
    rx.audio.unlock();playing=b;b.setAttribute("aria-pressed","true");
    const result=await (sample?rx.playExample(sample.text,sample.clips):rx.play(q)).catch(()=>null);
    if(count!==epoch)return;
    const row=b.closest("#call-parts > div")?.querySelector("dd")||b.closest(".call,.example,.short-example");
    if(result?.spoken)row.querySelector(".audio-error")?.remove();
    else{
      if(!row.querySelector(".audio-error"))
        row.insertAdjacentHTML("beforeend",'<small class="audio-error" role="status">Recording unavailable. The transcript is shown above.</small>');
      row.querySelector(".audio-error").scrollIntoView({block:"nearest"});
    }
    stop();
  });
  selectOn("close",()=>close());
  return {open,dismiss:()=>close(false)};
}
