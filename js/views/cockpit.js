import { previousPage, goBack, visitState } from "../core/navigation.js?v=1b8537ec57";
// A fresh visit starts in a parked airplane, Back resumes the same one. The
// course, radio flights and the decisions in Flight Lab have separate state.
import {preferredPanel,rememberPanel,parked,fields,change,readings,frequency,pressure,heading,drills} from "../core/skyhawk.js?v=1b8537ec57";
import {station,stations,bays} from "../viz/flightdeck.js?v=1b8537ec57";
import {glassBays,glassStation,glassStations} from "../viz/glass-deck.js?v=1b8537ec57";
import {createDeck} from "../viz/cockpit-scene.js?v=1b8537ec57";
import {sanitizeTail} from "../../radio/js/callsign.js?v=1b8537ec57";

const explanations={
  asi:"The airspeed needle stays at zero while parked. The white arc shows the flap operating range.",
  ai:"Turn the adjustment knob to align the miniature airplane with the horizon. The airplane itself stays level.",
  alt:"Drag the dial sideways to set pressure. The long hand shows hundreds of feet, the short hand thousands.",
  tc:"The airplane shows rate of turn. The ball indicates slip or skid. Watch for the power flag when the battery is off.",
  dg:"Drag the dial sideways to align the gyro with the magnetic compass. The airplane is parked on a heading of 280°.",
  vsi:"The needle rests at zero here because the airplane is neither climbing nor descending.",
  rpm:"The needle reads engine revolutions per minute in hundreds. Try changing throttle or selecting a single magneto.",
  obs:"Rotate the course card with the OBS knob. The flag stays OFF because no navigation signal is simulated.",
  fuel:"Left and right tank indications. Switch off the battery to see how the electrically powered gauges respond.",
  oil:"The left needle shows oil temperature. The right shows pressure, which responds to engine speed.",
  vac:"Engine speed affects suction. Electrical load affects the ammeter. Try switching the alternator off and adding lights.",
  com:"Drag the left knob for MHz or the right for kHz. Tap ⇄ to swap. Squawk Ground is 121.700 and Tower is 118.100.",
  ignition:"Watch engine speed as you switch between BOTH and the individual magnetos. This trainer limits the key to running positions.",
  brake:"The parking brake starts set. The airplane stays parked throughout this exercise.",
  throttle:"The black knob sets engine power. Move it to see the tachometer and oil pressure respond.",
  mixture:"The red knob controls the fuel and air mixture. This warm-engine demonstration covers part of its travel.",
  flaps:"Tap a flap setting and switch to the outside view to see both flaps move together.",
  yoke:"Drag the yoke or use the sliders. Switch to the outside view to see the ailerons and elevator respond.",
  trim:"The trim wheel moves the elevator trim tab. Zero is the takeoff mark in this trainer.",
  master:"The battery side of the split master controls power to the panel in this exercise. Ignition is independent.",
  alternator:"Watch the ammeter. With the alternator off, the battery supplies the electrical load.",
  avionics:"The avionics master powers the radio stack when the main bus is on."
};
const glassNotes={
  asi:"The airspeed tape is on the left of the primary flight display. The airplane is parked.",
  ai:"The horizon separates sky and ground. The parked airplane stays level.",
  alt:"Drag the altitude tape or use the controls below to change the barometric setting. Watch the altitude change on the right of the PFD.",
  dg:"Set the cyan heading bug. The white heading readout stays at 280° while the airplane is parked.",
  obs:"Move the green course arrow on the compass rose. This exercise has no navigation signal.",
  vsi:"The vertical speed tape shows zero while parked.",
  rpm:"Adjust the throttle and watch the engine strip. A single magneto also changes the RPM.",
  oil:"Oil pressure on the engine strip responds to throttle changes in this trainer.",
  vac:"The electrical readouts show bus voltage and battery current. Try switching off the alternator and adding lights.",
  com:"Drag the standby frequency for kHz or the active frequency for MHz. Tap ⇄ to swap the two.",
  mapRange:"Change the range to zoom the simulated map around Squawk Field.",
  master:"Watch the two displays as you switch the battery master. The standby battery can keep the primary display lit.",
  standbyOn:"With the battery master off, try arming the standby battery to power the primary display.",
  avionics:"With the alternator off, try switching bus 1 on and off and compare the battery current.",
  bus2:"Switch off bus 2 to see the engine strip move from the multifunction display to the primary flight display."
};
const initial={map:"mapRange",all:"alt",flight:"alt",engine:"rpm",power:"throttle",radio:"com",switches:"ignition",outside:"yoke"};
const controls={alt:"baro",ai:"ref",rpm:"throttle",com:"standby"};
const fmt={
  alt:(s,r)=>pressure(s.baro)+" inHg  ·  "+r.altitude+" ft",dg:s=>heading(s.dg),
  ai:s=>s.ref===0?"Aligned":"Reference "+(s.ref>0?"+":"")+s.ref, asi:()=>"0 kt", tc:(s,r)=>r.powered?"Level · Centered":"Power off",
  vsi:()=>"0 ft/min",obs:s=>heading(s.obs)+" · OFF",fuel:(s,r)=>r.powered?"L 20 · R 19 gal":"Power off",
  oil:(s,r)=>r.powered?r.temp+"°F · "+r.oil+" psi":"Power off",
  vac:(s,r)=>r.vacuum.toFixed(1)+" inHg · "+r.amps+" A",
  com:(s,r)=>r.com?"STBY "+frequency(s.standby):"Radio off",
  brake:s=>s.brake?"Set":"Released",throttle:(s,r)=>r.rpm+" RPM",rpm:(s,r)=>r.rpm+" RPM",
  ignition:(s,r)=>s.ignition+" · "+r.rpm+" RPM",
  flaps:s=>s.flaps?s.flaps+"°":"Up",mixture:s=>s.mixture===100?"Full rich":s.mixture+"% travel",
  yoke:s=>"Roll "+s.roll+" · Pitch "+s.pitch,trim:s=>s.trim===0?"Takeoff":Math.abs(s.trim)+(s.trim>0?" nose up":" nose down")
};
const glassFmt={
  ...fmt,
  mapRange:(s,r)=>r.mfd?s.mapRange+" NM":"MFD off",
  standbyOn:s=>s.standbyOn?"Armed":"Off",
  ai:()=>"Level",dg:s=>"HDG "+heading(s.dg),obs:s=>"CRS "+heading(s.obs),
  oil:(s,r)=>r.powered?r.oil+" psi":"No reading",
  vac:(s,r)=>(r.charging?"28.0":"24.5")+" V · "+r.amps+" A"
};
const onDisplay=new Set(["ai","dg","obs","vsi","asi","alt","rpm","oil","fuel","vac"]);
function controlUI(key,glass){
  const info=glass?glassStation(key):station(key);
  const field=controls[key]||key,model=fields[field];
  const option=(value,label)=>'<button data-choice="'+value+'">'+label+'</button>';
  const slide=(field,name)=>{
    const [min,max,step]=fields[field];
    return '<input type="range" data-range="'+field+'" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'">';
  };
  const step=(n,label)=>'<button aria-label="'+label+'" data-step="'+n+'">'+(n<0?"−":"+")+'</button>';
  if(key==="yoke")return '<div class="ck-yoke"><label>Roll '+slide("roll","Roll")+'</label><label>Pitch '+slide("pitch","Pitch")+'</label></div><button data-center>Center</button>';
  if(key==="com")return '<div class="ck-tune">'+step(-1000,"Decrease megahertz")+'MHz'+step(1000,"Increase megahertz")+'</div><div class="ck-tune">'+step(-25,"Decrease kilohertz")+'kHz'+step(25,"Increase kilohertz")+'</div><button data-swap>Swap ⇄</button>';
  if(glass&&key==="ai")return '<button data-related="dg">Explore heading bug →</button>';
  if(key==="standbyOn")return option(0,"Off")+option(1,"Arm");
  if(model===true)return option(0,key==="brake"?"Release":"Off")+option(1,key==="brake"?"Set":"On");
  if(key==="ignition")return ["R","BOTH","L"].map(v=>option(v,v)).join("");
  if(key==="flaps")return [0,10,20,30].map(n=>option(n,n?n+"°":"Up")).join("");
  if(model)return step(-model[2],"Decrease "+info.name)+slide(field,info.name)+step(model[2],"Increase "+info.name);
  return '<button data-related="'+({oil:"throttle",fuel:"master",vac:"alternator",tc:"master",asi:"alt",vsi:"alt"})[key]+'">Explore '+({oil:"power",fuel:"battery",vac:"alternator",tc:"battery",asi:"altimeter",vsi:"altimeter"})[key]+' →</button>';
}

export function mountCockpit(host,mode){
  const el=document.createElement("div");el.className="page ck";
  el.innerHTML=`<header class="ck-head">
    <div><a href="#/flight" class="label">← Flight Lab</a><h1>Skyhawk cockpit</h1></div>
    <div class="ck-row">
      <div class="ck-panels" role="group" aria-label="Instrument panel">
        <button type="button" data-panel="r"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M6 12h1M12 6v1m0 5 4-4M8 17h8"/></svg>Round gauges</button>
        <button type="button" data-panel="g"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9v6M18 9v6M9 12h6"/></svg>G1000</button>
      </div>
      <select aria-label="Cockpit practice" id="ck-mode"><option value="explore">Explore freely</option><option value="setup">Panel setup</option><option value="mags">Magneto check</option></select>
      <button id="ck-reset">↻ Reset</button>
    </div>
  </header>
  <div class="ck-guide" role="status" hidden></div>
  <section class="ck-frame" aria-label="Cessna 172S training cockpit">
    <nav aria-label="Cockpit view" class="ck-tabs"></nav>
    <div class="ck-view"><span class="ck-hud">172S · Parked</span><span class="ck-rpm"></span></div>
    <div class="ck-inspect">
      <div class="ck-readout"><select id="ck-part" aria-label="Instrument or control"></select><output></output></div>
      <div class="ck-actions"></div>
      <p class="ck-note"></p>
    </div>
  </section>
  <div class="ck-footer"><a href="#/procedures/runup">Full run-up flow →</a><a href="#/procedures">All procedures →</a></div>
  <p class="ck-about">Cessna 172S · <span class="ck-kind"></span> · Stationary practice with simulated readings. Use the POH and checklist for your aircraft with your instructor. <a target="_blank" rel="noopener">Panel reference ↗</a></p>`;
  const origin = previousPage();
  const lessonLink = /^#\/lesson\/([\w-]+)/.exec(origin);
  if (lessonLink || /^#\/flight(?:\/\d+)?$/.test(origin)) {
    const link = el.querySelector(".ck-head a");
    link.className = "ck-return";
    link.href = origin;
    link.textContent = lessonLink ? "← Return to " + lessonLink[1].toUpperCase() + " lesson" : "← Return to Flight Lab";
    link.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      goBack();
    };
  }
  host.append(el);
  const q=sel=>el.querySelector(sel),part=q("#ck-part"),actions=q(".ck-actions"),guide=q(".ck-guide"),choice=q("#ck-mode");
  let s,key,bay,cursor,lesson,oldKey,right,left;
  const visit = visitState(), last = visit.cockpit;
  let panel=last?.panel ?? preferredPanel();
  const find=k=>panel==="g"?glassStation(k):station(k);
  function configure(){
    const glass=panel==="g";
    el.dataset.panel=panel;
    for(const b of el.querySelectorAll("[data-panel]"))b.setAttribute("aria-pressed",String(b.dataset.panel===panel));
    const views={...(glass?glassBays:bays),outside:["Outside"]};
    q(".ck-tabs").innerHTML=Object.entries(views).map(([k,[title]])=>'<button data-bay="'+k+'">'+title+'</button>').join("");
    if(!deck.webgl)q('[data-bay="outside"]').hidden=true;
    part.replaceChildren(...(glass?glassStations:stations).map(({name,key})=>new Option(name,key)));
    q(".ck-kind").textContent=glass?"G1000 training panel":"Conventional panel";
    q(".ck-about a").href=glass?"https://static.garmincdn.com/pumac/G1000%3ACessnaNavIII_PilotsGuide.pdf#page=21":"https://www.flykentucky.com/wp-content/uploads/2023/10/Cessna-172S-POH.pdf#page=172";
    oldKey=null;
  }
  function switchPanel(next){
    if(next===panel)return;
    panel=next;rememberPanel(panel);configure();
    // Keep the view, drill progress, tuned frequencies and physical controls.
    // Only relocate instruments which change bays or have no counterpart.
    s={...s,glass:panel==="g"};
    if(!find(key))key=({tc:"ai",standbyOn:"master",bus2:"avionics",mapRange:"rpm"})[key];
    if(bay==="map"||key==="obs"&&bay!=="all")bay=find(key).bay;
    if(lesson===drills.setup)teach();
    render();
  }
  let tail="N172SP";
  try{tail=sanitizeTail(JSON.parse(localStorage.getItem("sqs.radio.v1"))?.tail)}catch{}
  const deck=createDeck(q(".ck-view"),k=>{
    if(k==="flip"){choose("com",false);adjust("flip");return}
    if(k==="mhz"){choose("com",false);return}
    if(fields.ignition.includes(k)){choose("ignition",false);adjust("ignition",k);return}
    if(/^flap[0-9]/.test(k)){choose("flaps",false);adjust("flaps",Number(k.slice(4)));return}
    choose(k,false);
    if(fields[k]===true)adjust(k,!s[k]);
    else if(k==="ignition"||k==="flaps")actions.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  },(roll,pitch)=>{
    if(key!=="yoke")choose("yoke",false);
    s=change(change(s,"roll",roll),"pitch",pitch);render();
  },(id,base,dx)=>{
    const coarse=id==="mhz";
    if(coarse)id="com";
    const field=controls[id]||id, range=fields[field];
    if(!Array.isArray(range)||field==="ignition")return;
    if(s.glass&&(id==="ai"||onDisplay.has(id)&&!readings(s).pfd))return;
    const spacing=({flaps:38,standby:15,ref:15,trim:9,throttle:6,baro:4})[field]||3;
    if(key!==id)choose(id,false);
    const step=cursor;
    adjust(field,base[field]+Math.round(dx/spacing)*(coarse?1000:range[2]));
    // A single gesture can complete one step. Ignore further movement until
    // release, even when the next step uses the same instrument.
    return step!==cursor;
  });
  function choose(id,zoom=true){
    key=id;
    if(zoom&&bay!=="outside")bay=find(key).bay;
    render();
  }
  const view=b=>{
    bay=b;
    if(b==="outside" && !["trim","flaps","yoke"].includes(key))key="yoke";
    else if(b!=="all"&&b!=="outside"&&find(key).bay!==b)key=initial[b];
    render();
  };
  function teach(){
    if(!lesson){guide.hidden=true;guide.replaceChildren();return}
    const task=lesson[cursor];guide.hidden=false;
    if(task){
      const prompt=s.glass&&task[0]==="dg"?"Set the heading bug to the parked heading of 280°.":task[1];
      guide.innerHTML='<span class="label">'+(cursor+1)+' / '+lesson.length+'</span><strong>'+prompt+'</strong><button data-locate>Locate</button>';
      key=task[0];bay=find(key).bay;
      if(choice.value==="mags")bay="engine";
    }else{
      const report=choice.value==="mags"?
       "R dropped "+right+" RPM and L dropped "+left+" RPM. Difference "+Math.abs(left-right)+" RPM. Both drops are within 150 RPM and the difference is within 50 RPM.":
       s.glass?"Panel set. The altimeter reads field elevation, the heading bug is set to 280° and Tower is active.":
       "Panel set. The altimeter reads field elevation, the gyro matches the compass and Tower is active.";
      guide.innerHTML='<span class="label">Complete</span><strong>'+report+'</strong><button data-done>Explore</button>';
    }
  }
  function reset(){
    s={...parked(),tail,glass:panel==="g"};cursor=0;key="alt";bay=innerWidth<=640?"flight":"all";lesson=drills[choice.value];
    right=left=null;teach();render();
  }
  function adjust(field,value){
    const next=change(s,field,value);
    if(next===s)return;
    s=next;
    if(lesson&&cursor<lesson.length){
      const mags=choice.value==="mags";
      const valid=mags?s.brake&&s.mixture===100&&s.throttle===1800:s.baro===3002&&(cursor<2||s.dg===280);
      const lostSetup=cursor>0&&!valid;
      const target=lesson[cursor][0];
      const expected=lesson===drills.setup&&cursor===3?"flip":controls[target]||target;
      if(lostSetup){cursor=mags||s.baro!==3002?0:1;teach()}
      else if(field===expected&&lesson[cursor][2](s)&&(!mags||valid)){
        if(mags&&s.ignition==="R")right=1800-readings(s).rpm;
        if(mags&&s.ignition==="L")left=1800-readings(s).rpm;
        cursor++;teach();
      }
    }
    render();
  }
  function render(){
    visit.cockpit = {s, key, bay, panel, mode:choice.value, cursor, right, left};
    const r=readings(s),v=find(key);
    const glass=s.glass;
    q(".ck-view").dataset.displays=glass?(r.mfd?"both":r.pfd?"pfd":"off"):"round";
    q(".ck-view").dataset.drill=lesson&&cursor<lesson.length?choice.value:"";
    const flightOff=glass&&!r.pfd&&onDisplay.has(key);
    const format=(glass?glassFmt:fmt)[key];
    const output=key==="pitot"&&s.pitot?(r.pitotHeat?"On · powered":"On · no power"):
      flightOff?"Display off":format?.(s,r)??(s[key]?"On":"Off");
    part.value=key;q("output").textContent=output;
    q(".ck-rpm").textContent=r.rpm.toLocaleString("en-US")+" RPM";
    q(".ck-hud").textContent=bay==="outside"?"Drag to rotate":bay==="radio"?"COM 1 · "+(r.com?frequency(s.active):"OFF"):bay==="map"?"MFD · "+(r.mfd?"KSQF":"OFF"):bay==="flight"?"Compass · "+heading(r.compass):tail+" · Parked";
    q(".ck-view").dataset.bay=bay;
    q(".ck-view").dataset.control=key;
    for(const b of el.querySelectorAll("button[data-bay]"))b.setAttribute("aria-pressed",b.dataset.bay===bay);
    if(oldKey!==key){oldKey=key;actions.innerHTML=controlUI(key,glass)}
    for(const a of actions.querySelectorAll("[data-range]")){
      a.value=s[a.dataset.range];
      a.setAttribute("aria-valuetext",key==="yoke"?a.value:output);
    }
    for(const a of actions.querySelectorAll("[data-choice]")){
      const val=fields[key]===true?Number(s[key]):s[key];
      a.setAttribute("aria-pressed",a.dataset.choice===String(val));
      a.disabled=key==="flaps"&&!s.master;
    }
    const disabled=(key==="com"&&!r.com)||(key==="mapRange"&&!r.mfd)||flightOff;
    for(const a of actions.querySelectorAll("[data-step],[data-swap],[data-range]"))a.disabled=disabled;
    let description=(glass&&glassNotes[key])||explanations[key]||"Change the switch position and check the electrical load on the ammeter.";
    if(bay==="outside"&&key==="yoke")description="Watch the ailerons and elevator outlined in gold. Select Center to return to level. This preview only affects the outside view.";
    if(flightOff||glass&&key==="com"&&!r.com)description="Select Battery master or Standby battery under Switches to power the primary display.";
    if(key==="mapRange"&&!r.mfd)description="To see the map, switch on the battery master and avionics bus 2.";
    if(!glass&&key==="com"&&!r.com)description="Switch on the battery and avionics to use COM1.";
    if(!deck.webgl){
      if(key==="flaps")description="Choose a flap setting and check the position indicator.";
      if(key==="yoke")description="Use the sliders to change roll and pitch. The 3D exterior needs WebGL.";
    }
    if(key==="flaps"&&!s.master)description="The electric flaps need battery power.";
    if(key==="pitot")description="Pitot heat powers a heater in the pitot tube under the left wing. Try switching the battery master off to see the difference between switch position and power.";
    if(key==="throttle"&&lesson===drills.mags&&cursor===0&&(!s.brake||s.mixture!==100||s.ignition!=="BOTH"))description="Reset the exercise to restore the parking brake, mixture and magnetos.";
    q(".ck-note").textContent=description;
    deck.update(glass?{...s,single:!r.mfd}:s,v.key,bay);
  }
  choice.value=Object.hasOwn(drills,mode)?mode:"explore";
  choice.onchange=reset;q("#ck-reset").onclick=reset;
  part.onchange=()=>{if(bay==="outside"&&!["trim","flaps","yoke"].includes(part.value))bay="all";choose(part.value)};
  el.onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    const d=b.dataset;
    if(d.panel)switchPanel(d.panel);
    if(d.bay)view(d.bay);
    if(d.related)choose(d.related);
    if(d.step)adjust(controls[key]||key,s[controls[key]||key]+Number(d.step));
    if(d.choice!=null)adjust(key,key==="ignition"?d.choice:Number(d.choice));
    if("swap" in d)adjust("flip");
    if("center" in d){s=change(change(s,"roll",0),"pitch",0);render()}
    if("locate" in d){teach();render()}
    if("done" in d){choice.value="explore";lesson=null;teach();render()}
  };
  actions.oninput=e=>{if(e.target.dataset.range)adjust(e.target.dataset.range,Number(e.target.value))};
  configure();
  if (last) {
    ({s,key,bay,cursor,right,left} = last);
    choice.value=last.mode;
    lesson=drills[last.mode];
    teach();
    key=last.key;
    bay=last.bay==="outside"&&!deck.webgl ? "all" : last.bay;
    render();
  } else reset();
  return ()=>deck.destroy();
}
