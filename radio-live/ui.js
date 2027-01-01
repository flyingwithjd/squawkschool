import {degrees} from "./runways.js?v=9c1dee524a";
import {esc} from "../js/core/util.js?v=9c1dee524a";
import {locationOf} from "./flight.js?v=9c1dee524a";
import {line,ink,dot} from "./aerodrome.js?v=9c1dee524a";

export {esc};
export const $=id=>document.getElementById(id);
import {icon} from "./icons.js?v=9c1dee524a";
export {icon};
export const time=s=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(n).padStart(2,"0")).join(":");
export const channel=freq=>(+freq).toFixed(3);
export const text=(id,t)=>{const e=$(id);if(e.textContent!==t)e.textContent=t;};
export const attr=(id,key,v)=>{const e=$(id);if(e.getAttribute(key)!==String(v))e.setAttribute(key,v);};
export const show=(id,yes=true)=>{const e=$(id);if(e.hidden===!!yes)e.hidden=!yes;};
export const stationName=w=>w.com.active.label;
export const button=(id,label,key,style="secondary")=>`<button class="button ${style}" id="${id}" type="button">${key?icon(key):""}${esc(label)}</button>`;
export const html=(id,s)=>{const e=$(id);if(e._html!==s){e.innerHTML=s;e._html=s;}};
export const cap=s=>s[0].toUpperCase()+s.slice(1);

export function setBrief(flight){
  const w=flight.world,f=w.field;
  text("goal",flight.title);
  text("goal-caption",w.free?"Free flight":"Flight goal");
  show("free",!w.free);
  text("start-label",w.free?"Start free flight":"Start flight");
  text("airport",f.name);
  html("weather",`<span>RWY <b id="assigned-runway">${w.surfaceRoute?.assignedRunway||f.rw}</b></span><span>${icon("wind")}${degrees(w.weather.windDir)}° / ${w.weather.windSpeed} kt</span>`+
    `<button class="wx-button" type="button" id="wx-tune" aria-label="Listen to ${f.tower?"ATIS":"AWOS"} on ${channel(w.observation.freq)}">${f.tower?"ATIS <b>"+w.weather.atisWord+"</b>":"AWOS"}${icon("volume",14)}</button>`);
  text("where",(f.tower?"Towered":"Non-towered")+" · "+(w.direct?"Quiet":cap(f.density))+" traffic");
  text("location",locationOf(w)+(w.start==="hold"?" • Runway "+f.rw:""));
  const inbound=w.direct?"Quiet pattern. ":w.start==="inbound"?"At 2,500 ft MSL. ":"";
  const stage=flight.mission.away?"":cap(f.side)+" traffic, 1,000 ft AGL. ";
  const tip=w.free?(w.start==="hold"?"Stay in the pattern or depart the area.":
    w.start==="inbound"&&f.tower?"Ask to land or request a transition across the field.":"Pick a landing, fly another circuit or go around."):"The airplane flies the route. You handle the radio.";
  let intro=inbound+stage+tip;
  if(w.start==="clear"&&!f.tower)intro="You’re clear of Runway "+f.rw+". Tell nearby traffic where you exited and that you’re taxiing to the ramp.";
  else if(w.taxiOnly&&!f.metro)intro=f.tower?"Check ATIS, call Ground for taxi and read back the runway and route. Stop short of the runway.":"Check the wind on AWOS. Announce your taxi on CTAF and stop short of the runway.";
  else if(flight.mission.id==="delay")intro="Call Tower when ready. Read back the hold, then use a quiet moment to ask about the delay. You’ll need a separate clearance to take off.";
  else if(flight.mission.id==="exit-crossing")intro="You’re clear of Runway "+f.rw+" on Bravo. Tower asked you to report clear. Listen for a separate runway crossing clearance and the handoff to Ground.";
  else if(w.start==="clear")intro="You’re clear of Runway "+f.rw+". Tell Ground where you are and where you’re parking. Copy the route or ask for progressive taxi.";
  else if(w.northRamp)intro=w.taxiOnly?"Copy Ground’s taxiways and hold points. For one turn at a time, ask for progressive taxi.":
    "Listen to ATIS, then call Ground from the north ramp. Ask for progressive taxi if you want one turn at a time.";
  else if(w.free&&w.start==="ramp")intro="You handle the radio. The simulator flies the airplane. "+
    (f.tower?"Listen to ATIS for the weather, then ask Ground to taxi.":"Check the wind on AWOS. On CTAF, tell nearby pilots where you’ll taxi.");
  if(w.pilot){
    if(w.start==="ramp"||w.start==="clear"){
      const radio=f.tower?(w.start==="ramp"?"Get ATIS, then call Ground from the "+(w.northRamp?"north ramp":"FBO")+".":"Tell Ground where you exited and request taxi."):"Listen for traffic and announce your intentions on CTAF.";
      intro=radio+" Tap taxiways and a hold point on the map. Select Taxi to move, then Stop whenever you need to.";
    }else if(w.start==="hold")intro=(f.tower?"Call Tower and wait for clearance.":"Check final and announce your departure.")+" Use Line up or Take off to move the airplane.";
    else intro+= " Tap the map to set your course or change your pattern. Say “going around” on the radio to break off the approach.";
  }
  text("intro",intro);
  text("field-note","Simulated U.S. airport · Training only");
}
export function entry(q,{cc=true,current=false,replay=false,contact=null}={}){
  const tx=q.key==="pilot";
  const heard=tx||cc||replay;
  const tag=q.cut?`<span class="tag">Tuned away</span>`:tx?"":q.own?`<span class="tag">To you</span>`:"";
  const play=replay&&!tx&&!q.cut?`<button class="playback" type="button" data-replay="${q.serial}" aria-label="Replay ${esc(q.speaker)}, ${time(q.time)}" aria-pressed="false">${icon("volume",16)}</button>`:"";
  const speaker=contact?`<button type="button" data-follow="${esc(contact.id)}" title="Follow ${esc(contact.actor.call)} on the map" aria-label="${esc(q.speaker)}, follow ${esc(contact.actor.call)} on the map"><b>${esc(q.speaker)}</b>${icon("locate",14)}</button>`:`<b>${esc(q.speaker)}</b>`;
  const body=heard?`<p>${esc(q.text)}</p>`:"";
  const station=replay&&q.frequency?`<small class="log-channel">${channel(q.frequency)} MHz</small>`:"";
  const tip=q.tip?`<small class="id-tip">${esc(q.tip)}</small>`:"";
  const error=(replay&&(q.hint||q.changed)||q.explainID)?`<small>${esc(q.hint||"The situation changed while you were transmitting.")}</small>`:"";
  return `<article class="call" data-n="${q.serial}" ${tx?"data-user":""} ${q.own?"data-own":""} ${current?"data-live":""}>
    <div class="line-meta">${speaker}${tag}<time>${time(q.time)}</time>${play}</div>${station}${body}${tip}${error}
  </article>`;
}
export function renderLog(flight,options){
  const w=flight.world;
  const messages=w.air.received.filter(q=>q.visit===w.com.visit&&q.station===w.tuned).slice(-5);
  const cc=options.cc;
  const last=$("calls");
  const nearEnd=last.scrollHeight-last.scrollTop-last.clientHeight<35;
  if(!messages.length){
    html("calls",`<div class="quiet">${icon("radio")}<span>Listening on ${channel(w.freq)}…</span></div>`);
  }else{
    if(last._html){last.replaceChildren();last._html=null;}
    // Append once, so the screen reader doesn't announce all previous
    // transmissions each time a microphone opens or closes.
    for(const child of [...last.children])if(!messages.some(q=>q.serial===+child.dataset.n))child.remove();
    const traffic=flight.traffic;
    for(const q of messages){
      const current=w.air.active?.serial===q.serial;
      let row=last.querySelector('[data-n="'+q.serial+'"]');
      // Link the speaker to this visit only. A reused tail number in an
      // old transmission must not jump to a different arrival.
      const actor=traffic.get(q.actor);
      const contact=actor&&q.time>=actor.appeared?actor:null;
      if(!row)last.insertAdjacentHTML("beforeend",entry(q,{cc,current,contact}));
      else{
        row.toggleAttribute("data-live",current);
        if(q.key!=="pilot"&&cc!==!!row.querySelector("p")||!!contact!==!!row.querySelector("[data-follow]"))
          row.outerHTML=entry(q,{cc,current,contact});
      }
    }
  }
  if(nearEnd||w.air.active?.own||messages.at(-1)?.key==="pilot"||options.reset)last.scrollTop=last.scrollHeight;
}
export function heightTrace(){
  let at=-1,points=[];
  return (w,enabled)=>{
    const c=$("history"),h=c.clientHeight,b=c.clientWidth;
    const t=Math.floor(w.now);
    if(t!==at){
      at=t;
      points.push({t,ft:w.own.p.ft});
      points=points.filter(p=>t-p.t<=160);
    }
    if(!enabled||!b||!h)return;
    const d=Math.min(2.5,devicePixelRatio||1);
    if(c.width!==Math.round(b*d)||c.height!==Math.round(h*d)){
      c.width=Math.round(b*d);c.height=Math.round(h*d);
    }
    const g=c.getContext("2d");
    const max=Math.max(1300,w.own.p.ft+200,...points.map(p=>p.ft+200));
    const y=ft=>h-10-(h-19)*ft/max;
    const x=s=>Math.max(95,b-26-(t-s)*(b-121)/160);
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,b,h);
    // Labels must still be distinct at radar altitudes on a phone.
    // During the collapse animation clear the canvas before they collide.
    if(h<36)return;
    const labelY=Math.max(10,Math.min(y(1000),h-25));
    line(g,[[94,labelY],[104,y(1000)],[b-12,y(1000)]],"#7ccbea",1.08,[4,5]);
    ink(g,"TPA 1,000′",17,labelY,11,"#94d8ff","left");
    line(g,[[94,y(0)],[b-12,y(0)]],"#4d6377",1);
    ink(g,"GROUND",17,h-10,10.5,"#8ca4b9","left");
    const path=points.map(p=>[x(p.t),y(p.ft)]);
    if(path.length>1)line(g,path,"#ffc064",2.25);
    dot(g,b-26,y(w.own.p.ft),4,"#0e1721","#ffbf60",2.5);
  };
}
