// Short, airport-specific radio exchanges use the same flight, COM, traffic,
// replay and grading engine as the course. Text is authored in the common
// runway frame and rotated once by runwayPlan, just like the full flights.
import {AIRPORTS} from "./airports.js?v=d20f1b508d";
import {controllerCalls} from "./controller-calls.js?v=d20f1b508d";
import {pickTraffic,trafficAt} from "./traffic.js?v=d20f1b508d";

export const item=(label,words,hint)=>({label,any:words.split("|"),critical:true,hint});
export const runway={runway:"28R",runwayCritical:true};
export const land=item("Cleared to land","cleared to land|cleared land","Read back the landing clearance, including the runway.");
export const takeoff=item("Cleared for takeoff","cleared for takeoff|cleared takeoff","Read back the takeoff clearance with the runway.");
export const position=(miles,direction)=>item("Position",miles+" miles "+direction);
export const hold=item("Hold position","hold position|holding position|holding here|stopping here","Confirm you’re stopping where you are.");
export const moving=(id,path,durationMs=4800)=>({id,path,durationMs});

export function practice({id,title,airportId,start,station="ctaf",topic,find,why,ref,levels=[],established=false,runways,lahso,departureRunway},script){
  const localService=runways?.advisories;
  const closed=airportId==="KSQM" && runways?.towerClosed;
  const fieldName=closed?"Liberty":"Squawk Field";
  const frequency=closed?{...AIRPORTS[airportId].freqs.tower,short:"CTAF"}:
    AIRPORTS[airportId].freqs[station] || (localService&&AIRPORTS.KSQR.freqs[station]);
  return {
    id:"radio-"+id,title,airportId,topic,find,levels,runways,local:true,situation:true,badge:frequency.short,
    ...(lahso&&{lahso}),...(departureRunway&&{departureRunway}),
    build(cs,w,realism,options={}){
      const steps=[], initialTraffic=[];
      const run={startNode:start,startFreq:frequency.freq,steps,initialTraffic,altitudeOverride:{},why,ref};
      let channel=station;
      const stationName=()=>(channel==="ctaf"?AIRPORTS.KSQF:AIRPORTS.KSQR).freqs[channel].label;
      const instruction=text=>({role:channel,speaker:stationName(),text:cs.fullSpoken+", "+text+(/[.!?]$/.test(text)?"":".")});
      const add=step=>{
        step.id=id+"-"+steps.length;
        step.freqKey=channel;
        // Let two pilots sharing CTAF finish before opening the student's
        // mic. Replaying or revisiting the turn must include both calls.
        const prior=steps.at(-1);
        if(channel==="ctaf"&&step.kind==="listen"&&prior?.kind==="listen"&&prior.freqKey===channel)
          prior.trafficSequence=true;
        steps.push(step);
        return step;
      };
      function hear(prompt,line) {
        return add({kind:"listen",prompt,broadcast:instruction(line)});
      }
      // A single actor has one ID, voice and position for every report
      // in the exchange. A student's own registration is never a visitor.
      function track(node,pool,key="visitor"){
        const actor=pickTraffic(pool,[cs.displayFull,...initialTraffic.map(t=>t.label)]);
        initialTraffic.push(trafficAt(actor,key,node));
        return actor;
      }
      function traffic(node,pool,key="visitor"){
        const actor=track(node,pool,key);
        const report=(prompt,line)=>add({kind:"listen",prompt,broadcast:{
          role:actor.role,trafficId:key,speaker:actor.call,
          text:`${fieldName} traffic, ${actor.spoken}, ${line}, ${fieldName}.`
        }});
        report.type=actor.short;
        return report;
      }
      function speak(kind,prompt,line,spec,{answer,path,moves,cue,goal,coach,also,change,route,study}={}){
        const first=kind==="transmit",field=channel==="ctaf";
        const name=field?fieldName:stationName();
        const phrase=text=>(field?[name+" traffic",cs.fullSpoken,text,name]:
          first?[name,cs.fullSpoken,text]:[text,cs.fullSpoken]).join(", ")+".";
        const step=add({kind:kind==="update"?"transmit":kind,prompt,hint:phrase(line),ref,
          evalSpec:{callsign:true,allowAbbrev:false,
            ...(first && {facility:field?[name]:[name,channel],facilityCritical:true}),
            ...(field && {ctafClosing:true,runway:closed?"28R":"30",runwayCritical:true}),...spec}});
        // These short captions keep the study diagram and simulator in sync.
        if(localService && !field)step.evalSpec.radarService=true;
        if(study)step.study={name:study[0],focus:study[1],when:study[2]||prompt};
        if(answer)step.atcReply=instruction(answer);
        if(path)step.replyPath=path;
        if(moves)Object.assign(step,{trafficMoves:moves,trafficCue:cue,waitForTraffic:true});
        if(route)step.routeHint=route;
        if(goal)step.pilotGoal=goal;
        if(coach)step.coach=coach;
        if(also){
          step.also=phrase(typeof also==="string" ? also : also.line);
          if(also.when)step.alsoWhen=also.when;
        }
        if(change)step.planChange=change;
        return step;
      }
      script({cs,weather:w,options,run,traffic,track,hear,tune:key=>{channel=key},
        call:(...args)=>speak("transmit",...args),reply:(...args)=>speak("readback",...args),
        update:(...args)=>speak("update",...args)});
      if(established)run.establishedOn=station;
      return station==="ctaf" && !localService?run:controllerCalls(run,cs);
    }
  };
}
