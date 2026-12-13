// Lazy-loaded by Flight Lab. Each visit is a fresh, parked airplane. The
// course, radio flights and the six decisions in Flight Lab have separate state.
import {parked,fields,change,readings,frequency,pressure,heading,drills} from "../core/skyhawk.js?v=79c50f1534";
import {station,stations,bays} from "../viz/flightdeck.js?v=79c50f1534";
import {createDeck} from "../viz/cockpit-scene.js?v=79c50f1534";
import {sanitizeTail} from "../../radio/js/callsign.js?v=79c50f1534";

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
  yoke:"Drag the wheel or use the sliders. Switch to the outside view to see the ailerons and elevator respond.",
  trim:"The wheel moves the elevator trim tab. Zero is the takeoff mark in this trainer.",
  master:"The battery side of the split master controls power to the panel in this exercise. Ignition is independent.",
  alternator:"Watch the ammeter. With the alternator off, the battery supplies the electrical load.",
  avionics:"The avionics master powers the radio stack when the main bus is on."
};
const initial={all:"alt",flight:"alt",engine:"rpm",power:"throttle",radio:"com",switches:"ignition",outside:"yoke"};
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
function controlUI(key){
  const field=controls[key]||key,model=fields[field];
  const option=(value,label)=>'<button data-choice="'+value+'">'+label+'</button>';
  const slide=(field,name)=>{
    const [min,max,step]=fields[field];
    return '<input type="range" data-range="'+field+'" aria-label="'+name+'" min="'+min+'" max="'+max+'" step="'+step+'">';
  };
  const step=(n,label)=>'<button aria-label="'+label+'" data-step="'+n+'">'+(n<0?"−":"+")+'</button>';
  if(key==="yoke")return '<div class="ck-yoke"><label>Roll '+slide("roll","Roll")+'</label><label>Pitch '+slide("pitch","Pitch")+'</label></div><button data-center>Center</button>';
  if(key==="com")return '<div class="ck-tune">'+step(-1000,"Decrease megahertz")+'MHz'+step(1000,"Increase megahertz")+'</div><div class="ck-tune">'+step(-25,"Decrease kilohertz")+'kHz'+step(25,"Increase kilohertz")+'</div><button data-swap>Swap ⇄</button>';
  if(model===true)return option(0,key==="brake"?"Release":"Off")+option(1,key==="brake"?"Set":"On");
  if(key==="ignition")return ["R","BOTH","L"].map(v=>option(v,v)).join("");
  if(key==="flaps")return [0,10,20,30].map(n=>option(n,n?n+"°":"Up")).join("");
  if(model)return step(-model[2],"Decrease "+station(key).name)+slide(field,station(key).name)+step(model[2],"Increase "+station(key).name);
  return '<button data-related="'+({oil:"throttle",fuel:"master",vac:"alternator",tc:"master",asi:"alt",vsi:"alt"})[key]+'">Explore '+({oil:"power",fuel:"battery",vac:"alternator",tc:"battery",asi:"altimeter",vsi:"altimeter"})[key]+' →</button>';
}

export function mountCockpit(host,mode){
  const el=document.createElement("div");el.className="page ck";
  el.innerHTML=`<header class="ck-head">
    <div><a href="#/flight" class="label">← Flight Lab</a><h1>Skyhawk cockpit</h1></div>
    <div class="ck-row">
      <select aria-label="Cockpit practice" id="ck-mode"><option value="explore">Explore freely</option><option value="setup">Panel setup</option><option value="mags">Magneto check</option></select>
      <button id="ck-reset">↻ Reset</button>
    </div>
  </header>
  <div class="ck-guide" role="status" hidden></div>
  <section class="ck-frame" aria-label="Cessna 172S training cockpit">
    <nav aria-label="Cockpit view" class="ck-tabs">${Object.entries({...bays,outside:["Outside"]}).map(([k,[title]])=>'<button data-bay="'+k+'">'+title+'</button>').join("")}</nav>
    <div class="ck-view"><span class="ck-hud">172S · Parked</span><span class="ck-rpm"></span></div>
    <div class="ck-inspect">
      <div class="ck-readout"><select id="ck-part" aria-label="Instrument or control">${stations.map(({name,key})=>'<option value="'+key+'">'+name+'</option>').join("")}</select><output></output></div>
      <div class="ck-actions"></div>
      <p class="ck-note"></p>
    </div>
  </section>
  <div class="ck-footer"><a href="#/procedures/runup">Full run-up flow →</a><a href="#/procedures">All procedures →</a></div>
  <p class="ck-about">Cessna 172S · Conventional panel · Stationary practice with simulated readings. Use the POH and checklist for your aircraft with your instructor. <a href="https://www.flykentucky.com/wp-content/uploads/2023/10/Cessna-172S-POH.pdf#page=172" target="_blank" rel="noopener">Panel reference ↗</a></p>`;
  host.append(el);
  const q=sel=>el.querySelector(sel),part=q("#ck-part"),actions=q(".ck-actions"),guide=q(".ck-guide"),choice=q("#ck-mode");
  let s,key,bay,cursor,lesson,oldKey,right,left;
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
    const spacing=({flaps:38,standby:15,ref:15,trim:9,throttle:6,baro:4})[field]||3;
    if(key!==id)choose(id,false);
    const step=cursor;
    adjust(field,base[field]+Math.round(dx/spacing)*(coarse?1000:range[2]));
    // A single gesture can complete one step. Ignore further movement until
    // release, even when the next step uses the same instrument.
    return step!==cursor;
  });
  if(!deck.webgl)q('[data-bay="outside"]').hidden=true;
  function choose(id,zoom=true){
    key=id;
    if(zoom&&bay!=="outside")bay=station(key).bay;
    render();
  }
  const view=b=>{
    bay=b;
    if(b==="outside" && !["trim","flaps","yoke"].includes(key))key="yoke";
    else if(b!=="all"&&b!=="outside"&&station(key).bay!==b)key=initial[b];
    render();
  };
  function teach(){
    if(!lesson){guide.hidden=true;guide.replaceChildren();return}
    const task=lesson[cursor];guide.hidden=false;
    if(task){
      guide.innerHTML='<span class="label">'+(cursor+1)+' / '+lesson.length+'</span><strong>'+task[1]+'</strong><button data-locate>Locate</button>';
      key=task[0];bay=station(key).bay;
      if(choice.value==="mags")bay="engine";
    }else{
      const report=choice.value==="mags"?
       "R dropped "+right+" RPM and L dropped "+left+" RPM. Difference "+Math.abs(left-right)+" RPM. Both drops are within 150 RPM and the difference is within 50 RPM.":
       "Panel set. The altimeter reads field elevation, the gyro matches the compass and Tower is active.";
      guide.innerHTML='<span class="label">Complete</span><strong>'+report+'</strong><button data-done>Explore</button>';
    }
  }
  function reset(){
    s={...parked(),tail};cursor=0;key="alt";bay=innerWidth<=640?"flight":"all";lesson=drills[choice.value];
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
    const r=readings(s),v=station(key);
    q(".ck-view").dataset.drill=lesson&&cursor<lesson.length?choice.value:"";
    const output=fmt[key]?.(s,r)??(s[key]?"On":"Off");
    part.value=key;q("output").textContent=output;
    q(".ck-rpm").textContent=r.rpm.toLocaleString("en-US")+" RPM";
    q(".ck-hud").textContent=bay==="outside"?"Drag to rotate":bay==="radio"?"COM 1 · "+(r.com?frequency(s.active):"OFF"):bay==="flight"?"Compass · "+heading(r.compass):tail+" · Parked";
    q(".ck-view").dataset.bay=bay;
    q(".ck-view").dataset.control=key;
    for(const b of el.querySelectorAll("button[data-bay]"))b.setAttribute("aria-pressed",b.dataset.bay===bay);
    if(oldKey!==key){oldKey=key;actions.innerHTML=controlUI(key)}
    for(const a of actions.querySelectorAll("[data-range]")){
      a.value=s[a.dataset.range];
      a.setAttribute("aria-valuetext",key==="yoke"?a.value:output);
    }
    for(const a of actions.querySelectorAll("[data-choice]")){
      const val=fields[key]===true?Number(s[key]):s[key];
      a.setAttribute("aria-pressed",a.dataset.choice===String(val));
      a.disabled=key==="flaps"&&!s.master;
    }
    for(const a of actions.querySelectorAll("[data-step],[data-swap]"))a.disabled=key==="com"&&!r.com;
    let description=explanations[key]||"Change the switch position and check the electrical load on the ammeter.";
    if(bay==="outside"&&key==="yoke")description="Move the sliders to check the ailerons and elevator. Choose Wing flaps or Elevator trim in the control list to inspect those surfaces.";
    if(key==="com"&&!r.com)description="Switch on the battery and avionics to use COM1.";
    if(!deck.webgl){
      if(key==="flaps")description="Choose a flap setting and check the position indicator.";
      if(key==="yoke")description="Use the sliders to change roll and pitch. The 3D exterior needs WebGL.";
    }
    if(key==="flaps"&&!s.master)description="The electric flaps need battery power.";
    if(key==="throttle"&&lesson===drills.mags&&cursor===0&&(!s.brake||s.mixture!==100||s.ignition!=="BOTH"))description="Reset the exercise to restore the parking brake, mixture and magnetos.";
    q(".ck-note").textContent=description;
    deck.update(s,v.key,bay);
  }
  choice.value=Object.hasOwn(drills,mode)?mode:"explore";
  choice.onchange=reset;q("#ck-reset").onclick=reset;
  part.onchange=()=>{if(bay==="outside"&&!["trim","flaps","yoke"].includes(part.value))bay="all";choose(part.value)};
  el.onclick=e=>{
    const b=e.target.closest("button");if(!b)return;
    const d=b.dataset;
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
  reset();
  return ()=>deck.destroy();
}
