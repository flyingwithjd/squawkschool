import {PHONETIC} from "../js/callsign.js?v=12b6b359d5";

// Every entry names the actual turn and a stopping point on the incoming
// taxiway. Never infer a runway crossing or move on the pilot's request.
const turns={
  BC:["twy_b_c","before_c"], BF:["twy_b_f","twy_b_join"], BM:["twy_b_m","b_before_m"],
  BH:["twy_b_h","b_before_h"], BY:["bravo_bend","b_before_y"], YT:["twy_y_t","y_before_t"],
  AM:["twy_a_m","a_before_m"], AD:["twy_a_d","a_before_d"], AF:["alpha_foxtrot","a_before_f"],
  SD:["sierra_delta","s_before_d"], SM:["twy_s_m","s_before_m"], SK:["twy_s_k","s_before_k"],
  NT:["twy_n_t","n_before_t"],QU:["quebec_uniform","q_before_u"],RV:["romeo_victor","r_before_v"]
};
const clearOf={
  cross_28r:"clear_f_s",rwy_28r_c:"clear_c_s",cross_28c:"clear_28c_d",cross_28l:"clear_28l_k",
  cross_19l:"clear_19l_h",cross_19l_t:"clear_19l_t",cross_28c_north:"clear_28c_north",cross_28r_north:"clear_f",
  cross_28c_u:"clear_28c_u",cross_28l_v:"clear_28l_v",cross_19r_z:"clear_19r_z",cross_19l_z:"clear_z"
};
const movement=s=>s.replyPath || s.choices?.find(c=>c.correct)?.path;
const restrictions=["line up","entering","takeoff","rolling","cleared","turning around"];
const reference="AIM 4-3-18 · JO 7110.65 3-7-2";

// Build the possible branch from the same unrotated pavement as the
// original exercise. The menu, audio inventory and simulator share it.
export function taxiLegs(steps,index,cs){
  const step=steps[index],spec=step.evalSpec;
  if(step.progressiveLeg || step.freqKey!=="ground" || step.kind!=="readback" || !spec?.taxiways?.length ||
    (spec.taxiways.length<2 && !spec.crossAt && !spec.holdTaxiway))return;
  const move=step.replyPath ? step : steps.slice(index+1).find(s=>movement(s)?.length);
  if(!move || (move!==step && !move.choices?.some(c=>c.correct)))return;
  const path=movement(move).slice(),letters=spec.taxiways,via=letters.join("");
  const address=spec.allowAbbrev?cs.abbrevSpoken:cs.fullSpoken;
  const legs=[];
  function leg(line,checks,path){
    const message={speaker:"Squawk Ground · 121.7",role:"ground",text:address+", "+line+".",setsAbbrev:spec.allowAbbrev};
    const readback={kind:"readback",freqKey:"ground",id:step.id+"-progressive-"+(legs.length+1),ref:reference,
      progressiveLeg:true,prompt:"Read back this instruction. Stop at the new limit and wait for Ground.",
      hint:line+", "+address+".",replyPath:path,
      evalSpec:{callsign:true,allowAbbrev:spec.allowAbbrev,similarCallsigns:spec.similarCallsigns,
        forbid:restrictions,...checks}};
    legs.push({message,readback});
  }
  if(spec.crossRunway){
    const stop=clearOf[path[0]];
    if(!stop || !spec.crossAt)return;
    const crossing=[path.shift(),stop];
    if(path[0]===stop)path.shift();
    leg("Cross Runway "+spec.crossRunway+" at "+PHONETIC[spec.crossAt],
      {crossRunway:spec.crossRunway,crossAt:spec.crossAt,crossOnly:true},crossing);
    legs.at(-1).readback.prompt="Read back the crossing and intersection. Clear the runway completely before stopping.";
  }
  // The course may split Bravo and Mike over two movement decisions.
  // Keep the run-up and departure-code exchange before the next turn.
  const early=via==="BM" && !path.includes("twy_b_m");
  if(early && !move.arrivalAtc){
    const stage=steps[steps.indexOf(move)+1];
    const rest=stage?.choices?.find(c=>c.correct)?.path;
    const cut=rest?.indexOf("twy_b_m") ?? -1;
    if(cut<0)return;
    const first=path.at(-1)==="runup"?path:[...path,...rest.slice(0,cut),"b_before_m"];
    leg("Taxi via Bravo, hold short of Mike",{taxiways:["B"],taxiCritical:true,holdTaxiway:"Mike"},first);
    leg("Runway "+spec.runway+", taxi via Mike",
      {runway:spec.runway,runwayCritical:true,taxiways:["M"],taxiCritical:true,forbid:[...restrictions,"cross","crossing"]},
      rest.slice(cut));
    return {move,stage,legs,request:"Request progressive taxi, "+address+"."};
  }
  if(spec.holdTaxiway && letters.length===1){
    leg("Taxi via "+PHONETIC[letters[0]]+", hold short of "+spec.holdTaxiway,
      {taxiways:letters,taxiCritical:true,holdTaxiway:spec.holdTaxiway},path);
  }else if(early && path.at(-1)==="twy_b_join"){
    // A traffic hold will amend the clearance at Foxtrot.
    leg("Taxi via Bravo, hold short of Foxtrot",{taxiways:["B"],taxiCritical:true,holdTaxiway:"Foxtrot"},path);
  }else{
    for(let i=0;i<letters.length-1;i++){
      const pair=via.slice(i,i+2);
      const turn=turns[pair];
      if(!turn)return;
      const cut=path.indexOf(turn[0]);
      if(cut<0)return;
      const legPath=path.splice(0,cut);
      if(legPath.at(-1)!==turn[1])legPath.push(turn[1]);
      const limit=PHONETIC[letters[i+1]];
      leg("Taxi via "+PHONETIC[letters[i]]+", hold short of "+limit,
        {taxiways:[letters[i]],taxiCritical:true,holdTaxiway:limit},legPath);
    }
    const last=letters.slice(-1);
    const runway=spec.destination || spec.runway;
    const destination=via==="Z" && !spec.holdShort?" to the ramp":via==="B"?" to the FBO":"";
    const line=(runway?"Runway "+runway+", taxi":"Taxi")+destination+" via "+last.map(l=>PHONETIC[l]).join(", ")+
      (spec.holdShort?", hold short of Runway "+spec.holdShort:"")+(spec.freq?". Contact Tower "+spec.freq:"");
    leg(line,{runway,runwayCritical:!!runway,taxiways:last,taxiCritical:true,holdShort:spec.holdShort,
      freq:spec.freq,freqCritical:spec.freqCritical,keywords:spec.keywords,
      forbid:[...restrictions,"cross","crossing",...(spec.forbid||[])]},path);
  }
  return {move,legs,request:"Request progressive taxi, "+address+"."};
}

// Some exercises start on the ramp before Ground has issued a route.
// In that case include the station (if used) and assigned departure runway
// in the first short clearance. A pilot asking later already has both.
export function initialGuidance(previous,step,branch){
  if(previous?.kind!=="transmit" || previous.freqKey!=="ground" ||
    previous.atcReply?.role!=="ground" || previous.replyPath || !previous.evalSpec?.facility ||
    !/\btaxi\b/i.test(previous.hint) || step.evalSpec.crossRunway)return;
  const example=previous.hint.replace(/\b(?:ready to taxi|request taxi|taxi)\b/i,"request progressive taxi");
  const first=branch.legs[0];
  const station=previous.atcReply.text.match(/^[^,]+, ([^,]+ Ground, )/i)?.[1] || "";
  const runway=step.evalSpec.runway;
  const prefix=runway?"Runway "+runway+", ":"";
  const message={...first.message,text:first.message.text.replace(/, Taxi /,", "+station+prefix+"taxi ")};
  const readback={...first.readback};
  if(runway){
    readback.hint=prefix+readback.hint.replace(/^Taxi /,"taxi ");
    readback.evalSpec={...readback.evalSpec,runway,runwayCritical:true};
    readback.prompt="Read back the runway, first taxiway and stopping point. Wait there for the next instruction.";
  }
  return {example,message,readback};
}

// Expand only after a successful request. Keep guiding through subsequent
// Ground instructions, including crossing limits, until the station changes.
export function progressiveTaxi(run,cs,requests){
  const steps=[],source=run.steps;
  const afterMove=new Map();
  let guiding=false;
  for(const [i,step] of source.entries()){
    if(afterMove.has(step)){steps.push(step,afterMove.get(step));continue}
    if(step.freqKey && step.freqKey!=="ground")guiding=false;
    const branch=taxiLegs(source,i,cs);
    if(!branch){steps.push(step);continue}
    const {legs,move,stage,request}=branch;
    const prior=steps.at(-1);
    const initial=!guiding && initialGuidance(prior,step,branch);
    if(initial){
      prior.evalSpec={...prior.evalSpec,progressiveInitial:true};
      prior.progressiveExample=initial.example;
      if(requests.has(prior.id)){
        prior.progressiveRequest=true;
        legs[0]={message:initial.message,readback:initial.readback};
        guiding=true;
      }
    }
    if(!guiding){
      step.evalSpec={...step.evalSpec,canProgressive:true};
      step.progressiveExample=request;
      if(!requests.has(step.id)){steps.push(step);continue}
      // This turn is the request. The first movement is attached to a
      // separate, graded readback with its own replayable Ground call.
      steps.push({...step,atcReply:legs[0].message,atcConfirm:null,replyPath:null,routeHint:null,
        trafficMoves:null,readbackChallenge:null,progressiveRequest:true});
      guiding=true;
    }else{
      const slot=["arrivalAtc","atcReply","broadcast","atcConfirm"].find(k=>prior?.[k]?.role==="ground");
      if(!slot){steps.push(step);continue}
      prior[slot]=legs[0].message;
    }
    if(stage){
      for(const [j,action] of [move,stage].entries()){
        const {readback}=legs[j];
        const choice=action.choices.find(c=>c.correct);
        choice.path=readback.replyPath;
        action.routeHint=choice.path;
        delete readback.replyPath;
      }
      if(movement(move).at(-1)!=="runup"){
        move.choices.find(c=>c.correct).label="Follow Bravo and stop short of Mike";
        stage.prompt="Follow Mike to the departure hold line.";
      }
      steps.push(legs[0].readback);
      move.arrivalAtc=legs[1].message;
      afterMove.set(move,legs[1].readback);
      continue;
    }
    for(const [j,{readback}] of legs.entries()){
      if(j+1<legs.length)readback.atcReply=legs[j+1].message;
      else{
        // Retain the original traffic, post-taxi call and hold-line decision.
        readback.atcReply=step.atcReply;
        readback.atcConfirm=step.atcConfirm;
        readback.trafficMoves=step.trafficMoves;
        readback.trafficCue=step.trafficCue;
        readback.waitForTraffic=step.waitForTraffic;
        if(move!==step){
          const choice=move.choices.find(c=>c.correct);
          choice.path=readback.replyPath;
          move.routeHint=choice.path;
          if(legs.length>1){
            move.prompt="Check the diagram. Follow the last instruction to the cleared limit.";
            choice.label="Continue to the cleared limit";
          }
          delete readback.replyPath;
        }
      }
      steps.push(readback);
    }
  }
  run.steps=steps;
  return run;
}
