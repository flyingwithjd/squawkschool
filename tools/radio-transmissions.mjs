// Build-time inventory of the lines handed to voiceParts in Radio School.
// Keep the original punctuation, spelling and speaker, even for near duplicates.
import {course,practiceCases,randomPractice} from "../radio/data/school.js";
import {ATIS_LETTERS,createAirport,randomWeather} from "../radio/data/airports.js";
import {arrivals} from "../radio/data/cross-country.js";
import {pickAmbientChatter} from "../radio/data/missions.js";
import {runwayPlan} from "../radio/data/runways.js";
import {taxiLegs,initialGuidance} from "../radio/data/progressive-taxi.js";
import {visitors} from "../radio/data/traffic.js";
import {buildCallsign,RANDOM_TAILS} from "../radio/js/callsign.js";
import {towerStations} from "../radio/js/controller-voices.js";
import {drillRole,identificationRound,questions} from "../radio/js/drills.js";
import {spokenExample,spokenPilotCall} from "../radio/js/phraseology.js";
import {clarifications,repeatParts} from "../radio/js/clarifications.js";

// Keep the ID from the Bravo 16 example natural across every station.
// A recording for a selected tail does not change the random ID drills.
export const recordedTails=[...RANDOM_TAILS,"N816CM"];

// Draw from the actual school decks so levels, airport assignments and
// encounter branches stay in sync with the random-situation button.
function encounters() {
  const flights=[];
  for(const level of ["easy","medium","hard"]){
    const store={level},seen=new Set();
    for(;;){
      const meta=randomPractice(store,"any");
      if(seen.has(meta.id))break;
      seen.add(meta.id);
      flights.push(meta);
    }
  }
  return flights;
}

export function transmissions({byAirport=false}={}) {
  let airportId;
  const cs=buildCallsign("N172SP","Skyhawk");
  const lines=new Map();
  function add(role,text,drill=false){
    if(byAirport) lines.set(airportId+"\n"+role+"\n"+text,{text,role,airportId,drill});
    else lines.set(role+"\n"+text,{text,role});
  }
  function broadcast(msg){
    if(!msg)return;
    const role=msg.voiceRole || msg.role || "ground";
    if(role!=="atis" && role!=="awos")add(role,msg.tts || spokenExample(msg.text));
    for(const line of Object.values(repeatParts(msg,cs)))add(role,spokenExample(line));
  }
  function pilot(hint){
    add("pilot",spokenPilotCall(hint,cs));
  }
  const duplicateTails=new Map([
    ["county-go-around","N412M"],["twin-departure-gap","N412M"],
    ["radio-shared-frequency","N77X"],["radio-local-or-lakeside","N509K"]
  ]);
  function collect(meta){
    airportId=meta.airportId;
    const id=meta.airportId,selection=meta.runways || {crosswindBank:meta.crosswindBank};
    const plan=runwayPlan(id,selection),airport=createAirport(id,selection);
    const weather=randomWeather(id,airport);
    // A student with the usual visitor's registration gets a different
    // traffic aircraft. Include its calls without changing the student ID
    // used to build all of the other recordings.
    if(duplicateTails.has(meta.id)){
      const alternate=meta.build(buildCallsign(duplicateTails.get(meta.id),"Cherokee"),weather,"guided",{});
      for(const step of alternate.steps){
        if(step.broadcast?.role?.startsWith("traffic"))broadcast(plan.scenario(step.broadcast));
      }
    }
    if(meta.departureRunway)weather.departureRunway=meta.departureRunway;
    if(meta.lahso)weather.lahso=true;
    // Sample each decision independently of the full sequence of earlier laps.
    // Entry calls pair each of four randomized altitudes with an ATIS letter.
    const draws=meta.id.startsWith("radio-entry-") ? 384 : meta.situation ? 96 : 32;
    const intents=[[],["tng","tng","full"],["low","full"],["stopgo","full"]];
    for(let i=0;i<draws;i++){
      const letter=ATIS_LETTERS[i%ATIS_LETTERS.length];
      weather.atisCode=letter.code;
      weather.atisWord=letter.word;
      // All 15 wind readings can also occur inside a Tower clearance.
      weather.windDir=airport.defaultWind.dir+(i%3-1)*10;
      weather.windSpd=airport.defaultWind.speed+i%5;
      const opts={intents:intents[Math.floor(i/ATIS_LETTERS.length)%intents.length],
        unable:i%2===1,contact:[undefined,"searching","sighted"][i%3]};
      // Practice and Checkride both use the real-time script.
      const run=meta.build(cs,weather,i%2?"real":"guided",opts);
      for(const [index,step] of run.steps.entries()){
        if(step.evalSpec?.taxiways && step.freqKey==="ground"){
          const branch=taxiLegs(run.steps,index,cs);
          if(branch){
            const initial=initialGuidance(run.steps[index-1],step,branch);
            if(initial){
              pilot(plan.text(initial.example));
              broadcast(plan.scenario(initial.message));
              pilot(plan.text(initial.readback.hint));
            }
            pilot(branch.request);
            for(const {message,readback} of branch.legs){
              broadcast(plan.scenario(message));
              pilot(plan.text(readback.hint));
            }
          }
        }
        for(const msg of [step.broadcast,step.atcReply,step.atcConfirm,step.readbackChallenge,step.arrivalAtc]){
          if(msg)broadcast(plan.scenario(msg));
        }
        for(const choice of step.choices || [])if(choice.atcScold)broadcast(plan.scenario(choice.atcScold));
        if(step.hint && step.evalSpec)pilot(plan.text(step.hint));
        // These exchanges depend on which detail the pilot leaves out.
        if(step.kind==="transmit" && airport.type==="towered"){
          for(const q of clarifications(plan.scenario(step),weather,cs,true)){
            add(step.freqKey,q.question);
            pilot(q.hint);
            if(q.advisory){
              add(step.freqKey,q.advisory);
              pilot(q.negative);
            }
          }
        }
      }
    }
  }
  const original=Math.random;
  let seed=159;
  try {
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(const meta of [...course,...arrivals,...practiceCases,...encounters()])collect(meta);
    // Exclude each previous actor to walk every eligible background call.
    for(const id of new Set(course.map(m=>m.airportId))){
      airportId=id;
      const plan=runwayPlan(id);
      for(const channel of ["tower","ground","ctaf"]){
        const excluded=[cs.displayFull];
        for(let i=0;i<visitors.length;i++){
          const msg=pickAmbientChatter(id,channel,excluded);
          if(!msg)break;
          excluded.push(msg.spawn.label);
          broadcast(plan.scenario(msg));
        }
      }
    }
    // Use the same cadence for our registration and near matches. A longer
    // pause between digits would give away which aircraft was called.
    const identification=RANDOM_TAILS.flatMap(tail=>identificationRound({tail,type:cs.type}));
    for(const q of [...questions,...identification]){
      airportId=q.towerId;
      add(drillRole(q),q.text,true);
    }
    airportId=undefined;
    add("pilot","Twin Star traffic, "+cs.fullTts+", right downwind runway three zero, Twin Star.");
    for(const [id,station] of Object.entries(towerStations)){
      airportId=id;
      add("tower",cs.fullTts+", "+station.preview);
    }
    return [...lines.values()];
  } finally {
    Math.random=original;
  }
}
