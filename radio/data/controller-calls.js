import {canAbbreviate} from "../js/callsign.js?v=ca0d48736e";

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

// Keep complete flights, individual calls and the offline recording inventory
// on the same script, including branches rebuilt after a pilot request.
export function controllerScript(meta){
  if(meta.kind!=="towered")return meta;
  return {...meta,build(cs,...args){return controllerCalls(meta.build(cs,...args),cs)}};
}
