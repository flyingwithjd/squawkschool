// One practice COM. Only the standby channel is editable. No microphone,
// external service or timing requirement. Read and listen are equivalent.
import { h } from "../core/util.js?v=1b8537ec57";
import { lessonVoice } from "./lesson-voice.js?v=1b8537ec57";
import { revealInPlace } from "./reveal-in-place.js?v=1b8537ec57";

const me="Skyhawk Eight Three One Foxtrot Whiskey";
export const calls=[
  {from:"Approach", at:"East of Squawk Field",active:"124600",standby:"118025",
    role:"approach",speaker:"af_river",target:"118100",contact:"Tower One One Eight Point One",
    tip:"Check in with Squawk Tower using your full callsign. The trailing zeros on the display add no extra value."},
  {from:"Tower", at:"Clear of 27 at Alfa",active:"118100",standby:"124600",
    role:"tower",speaker:"am_echo",target:"121700",contact:"Ground One Two One Point Seven",
    tip:"Call Squawk Ground with your full callsign, position and taxi request. Wait for instructions before taxiing on."},
  {from:"Tower", at:"Climbing out of Squawk Field",active:"118100",standby:"125025",
    role:"tower",speaker:"am_echo",target:"125200",contact:"Squawk Departure One Two Five Point Two",
    tip:"Listen first. Check in with Departure using your full callsign and altitude. Keep flying the assigned departure."}
].map(c=>({...c,line:me+", contact "+c.contact+"."}));
const format=f=>f.slice(0,3)+"."+f.slice(3);
const pad=digits=>digits.padEnd(6,"0");
const valid=f=>f.length>=3&&Number(pad(f))>=118000&&Number(pad(f))<=136975&&Number(pad(f))%25===0;

export function mount(host,{draft={}}={}){
  let state=draft.handoff??={i:0};
  const call=()=>calls[state.i];
  const voice=lessonVoice(()=>call().line,"Hear ATC",call);
  const btn=(name,cls,fn,attrs={})=>h("button",{type:"button",class:"hf-"+cls,onclick:fn,...attrs},name);
  const panel=h("figure",{class:"practice-com","aria-label":"Radio handoff practice"});
  const who=h("div",{class:"label"}),where=h("b");
  const words=h("p",{class:"hf-script"});
  const show=btn("Read call","show",()=>{state.open=!state.open;paint();});
  const job=h("p",{class:"hf-job"});
  const radio=h("div",{class:"hf-face",role:"group","aria-label":"Practice COM 1"});
  const active=h("b",{class:"hf-active"}),standby=h("b",{class:"hf-stby"});
  const led=(t,n)=>h("div",{},h("span",{},t),n);
  const swap=h("span",{class:"hf-swap","aria-hidden":"true"},"⇄");
  const screen=h("div",{class:"hf-screen","aria-live":"polite"},led("Active",active),swap,led("Standby",standby));
  const keys=h("div",{class:"hf-pad"});
  const keypad=btn("Swap ⇄","enter",transfer,{"aria-label":"Swap standby and active frequencies"});
  for(const n of "1234567890")keys.append(btn(n,"number",()=>enter(n)));
  const del=btn("⌫","del",back,{"aria-label":"Backspace"});
  const clear=btn("Clear","clear",()=>{state.digits="";state.error="";paint();});
  const message=h("div",{class:"hf-result",role:"status"});
  const next=btn("","next",()=>{
    voice.stop();
    state=draft.handoff={i:(state.i+1)%calls.length};
    paint();
    revealInPlace(panel,{focus:voice.available?voice.button:keys.firstChild,preview:true});
  });
  keys.append(del,clear,keypad);
  radio.append(h("div",{class:"hf-bezel"},"COM 1"),screen,keys);
  const info=h("div",{class:"hf-brief"},who,where,h("div",{class:"hf-play"},voice.el,show),words,job);
  panel.append(info,radio,message,next);
  host.append(panel);
  function enter(n){
    if(state.done)return;
    const prev=state.digits||"";
    state.digits=(prev.length>=6||state.error?"":prev)+n;
    state.error="";
    paint();
  }
  function back(){
    if(state.done)return;
    state.error="";
    state.digits=(state.digits??call().standby).slice(0,-1);
    paint();
  }
  function transfer(){
    if(state.done)return;
    const assigned=call(),v=state.digits??assigned.standby;
    if(!valid(v))state.error="Enter a VHF frequency from 118.000 to 136.975 on a 25 kHz channel. Start with the first 1.";
    else if(pad(v)!==assigned.target){
      state.error=format(pad(v))+" doesn’t match the call. Keep "+format(assigned.active)+" active and ask for the frequency again. Replay or read the call, then retype the digits.";
    }else{
      voice.stop();
      state.error="";
      state.done=true;
    }
    paint();
    revealInPlace(message,{focus:state.done?next:null});
  }
  radio.addEventListener("keydown",e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||state.done)return;
    if(/^\d$/.test(e.key))enter(e.key);
    else if(e.key==="Backspace")back();
    else return;
    e.preventDefault();
  });
  function paint(){
    const c=call(),done=!!state.done,open=!!state.open||done||!voice.available;
    who.textContent=(state.i+1)+" / "+calls.length+" · "+c.from+" to 831FW";
    where.textContent=c.at;
    show.hidden=done||!voice.available;
    show.textContent=open?"Hide call":"Read call";
    show.setAttribute("aria-expanded",String(open));
    words.hidden=!open;
    words.textContent=open?"“"+c.line+"”":"";
    job.textContent=done?"Verify the active frequency. Listen before checking in.":"Say the new frequency and your callsign aloud. Key in the digits, check standby, then swap. You can leave off trailing zeros.";
    active.textContent=format(done?c.target:c.active);
    const digits=state.digits;
    standby.textContent=format(done?c.active:digits==null?c.standby:digits.padEnd(6,"–"));
    if(!done&&digits?.length>=3&&digits.length<6){
      const str=format(pad(digits)),len=digits.length+1;
      standby.replaceChildren(str.slice(0,len),h("i",{},str.slice(len)));
    }
    radio.classList.toggle("hf-set",done);
    for(const b of radio.querySelectorAll("button"))b.disabled=done;
    message.hidden=!done&&!state.error;
    message.classList.toggle("hf-retry",!!state.error);
    message.replaceChildren();
    if(done)message.append(h("b",{},"“"+c.contact+", "+me+".”"),c.tip+" Your last frequency is now in standby if contact fails.");
    else if(state.error)message.append(state.error);
    next.hidden=!done;
    next.textContent=state.i===calls.length-1?"Try again":"Next handoff →";
  }
  paint();
  return {destroy(){voice.destroy();panel.remove();}};
}
