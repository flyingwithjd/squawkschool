import {buildCallsign,canAbbreviate} from "../js/callsign.js?v=5345620dc9";
import {spokenExample} from "../js/phraseology.js?v=5345620dc9";

// AIM 4-2-4. Each controller first identifies the aircraft in full. Only a
// later transmission from that controller can introduce a shorter address.
// Keep the long form throughout if an aircraft in this flight sounds similar.
export function controllerCalls(run,cs){
  const traffic=[...(run.initialTraffic||[]),...run.steps.flatMap(s=>s.stageTraffic||[])];
  const eligible=canAbbreviate(cs,traffic);
  const similar=cs.body.length>3 && !eligible;
  // A drill can start mid-conversation. Even then, the pilot must hear
  // this controller introduce the short form before using it.
  let station=run.establishedOn,identified=!!station,short=false;
  function tune(next){
    if(!next || next===station)return;
    station=next;
    identified=short=false;
  }
  function address(text,abbreviate){
    if(abbreviate)return text.replace(cs.fullSpoken,cs.abbrevSpoken);
    // For N12121 the short form also starts the full ID. Expanding an
    // already complete callsign would add two digits at every handoff.
    return text.includes(cs.fullSpoken) ? text : text.replace(cs.abbrevSpoken,cs.fullSpoken);
  }
  function controller(message){
    if(!message || !["approach","tower","ground","departure"].includes(message.role))return;
    if(message.trafficId)return;
    if(!message.text.startsWith(cs.fullSpoken+",") && !message.text.startsWith(cs.abbrevSpoken+","))return;
    tune(message.role);
    short=eligible && identified;
    message.text=address(message.text,short);
    message.setsAbbrev=short;
    identified=true;
  }
  for(const step of run.steps){
    tune(step.freqKey);
    controller(step.broadcast);
    if(step.evalSpec && step.freqKey!=="ctaf"){
      step.evalSpec={...step.evalSpec,allowAbbrev:short};
      if(similar)step.evalSpec.similarCallsigns=true;
      if(step.hint)step.hint=address(step.hint,short);
      if(step.also)step.also=address(step.also,short);
    }
    controller(step.atcReply || step.atcConfirm);
    controller(step.arrivalAtc);
  }
  return run;
}

// Apply this after the airport has supplied its runway number. Keep the
// intact instruction for matching the recording, but send only what the
// pilot heard to device speech, the transcript, replays and the radio log.
function lostWords(msg){
  const kind=msg?.breakup;
  if(typeof kind!=="string")return;
  const comma=msg.text.indexOf(",");
  const body=msg.text.slice(comma+1).trim();
  const instruction=spokenExample(body);
  const heard=kind==="squawk" ? body.replace(/(squawk \w+) \w+ \w+ /i,"$1 [static] "):
    kind==="taxiway" ? body.replace(/(taxi via )\w+/i,"$1[static]"):
    body.replace(/^hold short /i,"[static] ");
  if(!heard.includes("[static]"))throw Error("No dropout cue for "+instruction);
  msg.text=msg.text.slice(0,comma+1)+" "+heard;
  msg.breakup={kind,instruction};
}

// JO 7110.65 2-4-20 and 2-4-9. Use November with the full registration
// and in formal abbreviations. In real traffic, students also hear just
// the last three. Resolve the wording once so text, audio and replay agree.
const stationBits={ground:0,tower:1,approach:2,departure:3};
export function controllerDelivery(run,cs,{seed=0,guided=false}={}){
  const atc=buildCallsign(cs.tail,"November");
  let station=run.establishedOn,shortCount=0;
  function address(msg,correction=false){
    if(!msg || msg.trafficId || msg.tts || !Object.hasOwn(stationBits,msg.role))return;
    const comma=msg.text.indexOf(",");
    if(comma<0)return;
    const id=msg.text.slice(0,comma);
    if(id!==cs.fullSpoken && id!==cs.abbrevSpoken &&
       !(msg.setsAbbrev && (id===atc.abbrevSpoken || id===atc.slangSpoken)))return;
    // No shortening on a new frequency, with a similar registration or
    // during a safety correction. Never shorten another aircraft's ID.
    let name=atc.fullSpoken;
    if(!correction && msg.setsAbbrev && msg.role===station){
      // Learn models the formal abbreviation first. On busier exchanges
      // keep some prefixed calls, in a repeatable order for each station.
      const formalAt=1+((seed>>>stationBits[station])&1);
      const formal=msg.preferPrefix || (guided ? shortCount!==1 : shortCount%3===formalAt);
      name=formal?atc.abbrevSpoken:atc.slangSpoken;
      shortCount++;
    }
    msg.text=name+msg.text.slice(comma);
  }
  for(const step of run.steps){
    if(step.freqKey && station!==step.freqKey){
      station=step.freqKey;
      shortCount=0;
    }
    address(step.broadcast);
    lostWords(step.broadcast);
    address(step.atcReply || step.atcConfirm);
    address(step.arrivalAtc);
    address(step.readbackChallenge,true);
    for(const choice of step.choices || [])address(choice.atcScold,true);
  }
  return run;
}

// Keep complete flights, individual calls and the offline recording inventory
// on the same script, including branches rebuilt after a pilot request.
export function controllerScript(meta){
  if(meta.kind!=="towered")return meta;
  return {...meta,build(cs,...args){return controllerCalls(meta.build(cs,...args),cs)}};
}
