import {degrees} from "./runways.js?v=eec503802a";
import {esc} from "../js/core/util.js?v=eec503802a";
import {locationOf} from "./flight.js?v=eec503802a";
import {line,ink,dot} from "./aerodrome.js?v=eec503802a";

export {esc};
export const $=id=>document.getElementById(id);
const art={
  list:"M3 5h.1M3 12h.1M3 19h.1M8 5h13M8 12h13M8 19h13",
  radio:"M2 10v4m4-7v10m4-14v18m4-13v8m4-11v14m4-9v4",
  volume:"M11 4 5 9H2v6h3l6 5V4Zm5 4q4 4 0 8m3-11q7 7 0 14",
  mute:"M11 4 5 9H2v6h3l6 5V4Zm5 5 6 6m0-6-6 6",
  settings:"M3 6h5m4 0h9M3 12h10m4 0h4M3 18h2m4 0h12M8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m5 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M5 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  expand:"M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  shrink:"M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",
  move:"M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3m14-6 3 3-3 3M9 19l3 3 3-3",
  fit:"M8 3H4v4m12-4h4v4M4 17v4h4m8 0h4v-4M6 12h3m6 0h3M12 8v8M10 14l2 1.5 2-1.5",
  minus:"M5 12h14",
  plus:"M5 12h14m-7-7v14",pause:"M7 5h3v14H7zm7 0h3v14h-3z",play:"M6 4v16l13-8z",
  pencil:"m14 5 5 5M4 20l4.8-1L21 6.8 17.2 3 5 15.2 4 20ZM13 20h8",
  log:"M5 5h14v15H5zM9 3v4m6-4v4M9 11h6m-6 4h5",
  mic:"M9 6a3 3 0 0 1 6 0v6a3 3 0 1 1-6 0V6Zm-4 5v1a7 7 0 0 0 14 0v-1m-7 8v3",
  headset:"M3 13v-1a9 9 0 1 1 18 0v4M3 13a1 1 0 0 1 1-1h3v8H5a2 2 0 0 1-2-2zm18 0a1 1 0 0 0-1-1h-3v8h2a2 2 0 0 0 2-2z",
  swap:"M3 7h18l-4-4m4 14H3l4 4",send:"M3 4l18 8-18 8 3-8-3-8zm3 8h15",
  close:"M6 6l12 12M6 18 18 6",down:"M6 9l6 6 6-6",next:"M10 6l6 6-6 6",
  cc:"M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm6 5H7v4h3m7-4h-3v4h3",
  check:"M4 12l5 5L20 6",wind:"M3 8h10a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M3 16h9a2 2 0 1 1-2 2",
  tower:"M3 3h18l-3 6H6L3 3Zm4 6 1 12m9-12-1 12M5 21h14M8 13h8",
  plane:"M11 4q1-4 2 0l.8 5 7 2v2l-7-.6-.6 5 2 2v1L12 20l-3.2.4v-1l2-2-.6-5-7 .6v-2l7-2Z",
  flag:"M5 22V4c5-4 9 4 15 0v10c-6 4-10-4-15 0",
  help:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3v.1",
  locate:"M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 12h.01",
  runway:"M6 21V3h12v18H6Zm6-16v2m0 4v2m0 4v2",
  keyboard:"M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12.3h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15.6h8",
  map:"m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15M15 6v15",
  retry:"M4 10a8 8 0 1 1 2 8M4 4v6h6"
};
export const icon=(key,size=19)=>`<svg class="svg-icon" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" fill="${["pause","play"].includes(key)?"currentColor":"none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${art[key]}"/></svg>`;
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
  html("weather",`<span>RWY <b>${f.rw}</b></span><span>${icon("wind")}${degrees(w.weather.windDir)}° / ${w.weather.windSpeed} kt</span>`+
    `<button class="wx-button" type="button" id="wx-tune" aria-label="Listen to ${f.tower?"ATIS":"AWOS"} on ${channel(w.observation.freq)}">${f.tower?"ATIS <b>"+w.weather.atisWord+"</b>":"AWOS"}${icon("volume",14)}</button>`);
  text("where",(f.tower?"Towered":"Non-towered")+" · "+(w.direct?"Quiet":cap(f.density))+" traffic");
  text("location",locationOf(w)+(w.start==="hold"?" • Runway "+f.rw:""));
  const inbound=w.direct?"Quiet pattern. ":w.start==="inbound"?"At 2,500 ft MSL. ":"";
  const stage=flight.mission.away?"":cap(f.side)+" traffic, 1,000 ft AGL. ";
  const tip=w.free?(w.start==="hold"?"Stay in the pattern or depart the area.":
    w.start==="inbound"&&f.tower?"Ask to land or request a transition across the field.":"Pick a landing, fly another circuit or go around."):"The airplane flies the route. You handle the radio.";
  let intro=inbound+stage+tip;
  if(w.start==="clear")intro="You’re clear of Runway "+f.rw+". Tell Ground where you are and where you’re parking. Copy the route or ask for progressive taxi.";
  else if(w.northRamp)intro=w.taxiOnly?"Copy Ground’s taxiways and hold points. For one turn at a time, ask for progressive taxi.":
    "Listen to ATIS, then call Ground from the north ramp. Ask for progressive taxi if you want one turn at a time.";
  else if(w.free&&w.start==="ramp")intro="You handle the radio. The simulator flies the airplane. "+
    (f.tower?"Listen to ATIS for the weather, then ask Ground to taxi.":"Check the wind on AWOS. On CTAF, tell nearby pilots where you’ll taxi.");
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
  const error=replay&&(q.hint||q.changed)?`<small>${esc(q.hint||"The situation changed while you were transmitting.")}</small>`:"";
  return `<article class="call" data-n="${q.serial}" ${tx?"data-user":""} ${q.own?"data-own":""} ${current?"data-live":""}>
    <div class="line-meta">${speaker}${tag}<time>${time(q.time)}</time>${play}</div>${station}${body}${error}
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
