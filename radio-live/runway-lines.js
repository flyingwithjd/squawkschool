import {addStandLines} from "./visitor-ground.js?v=557c2abf23";
import {addLibertyLines} from "./liberty-traffic.js?v=557c2abf23";
import {addCtafLines} from "./ctaf-lines.js?v=557c2abf23";
import {addQueueLines} from "./departure-queue.js?v=557c2abf23";
import {addExitLines} from "./exit-crossing.js?v=557c2abf23";
import {metroTrafficLines} from "./metro-traffic.js?v=557c2abf23";
import {routePhrases} from "./ground-routes.js?v=557c2abf23";
import {prepareTraffic,castController} from "./contacts.js?v=557c2abf23";
// One script for captions, live transmissions and the offline voice
// inventory. Work on the *base* field's phrase book so that a callsign,
// transponder code, altitude or compass heading can never become a runway.
import {channelBook,conditions,radioFleet,callName} from "../radio/data/frequency-calls.js?v=557c2abf23";
import {speakRunway,spellString} from "../radio/js/callsign.js?v=557c2abf23";
import {extraLines} from "./lines.js?v=557c2abf23";
import {airportById} from "./fields.js?v=557c2abf23";
import {headingWords} from "./radar-lines.js?v=557c2abf23";
import {headingError,initialHeading,taxiName} from "./runways.js?v=557c2abf23";

function mainText(f,{key,text}){
  const {ops,baseRw}=f;
  if(!f.tower)return text.replaceAll("Runway "+speakRunway(baseRw),"Runway "+speakRunway(f.rw))
    .replaceAll("Alpha Four",f.hold).replaceAll("Alpha Two",f.exit);
  if(/^ground\.(?:route|keep|wait\d)/.test(key))return text;
  if(f.parallel&&key.endsWith(".active")){
    const runway="Runway "+speakRunway(f.rw);
    if(key==="ground.active")return "expect "+runway+" for departure.";
    if(key==="tower.active")return runway+" for arrivals, "+f.side+" traffic. Expect parallel departures.";
    if(key==="departure.active")return f.short+" is landing "+runway+".";
  }
  if(f.id==="KSQM"&&key.startsWith("ground.parkFirst")){
    // The FBO drive turns off the parallel taxiway at the hangars.
    // Only the turn from the runway exit onto the lane is specified.
    const turn=f.apronHand+" on "+taxiName[ops.via];
    return key==="ground.parkFirst"?"turn "+turn+" to the F B O ramp.":turn+", taxi to the F B O ramp.";
  }
  if(/^departure\.initial/.test(key)){
    const h=Number(key.match(/initial(\d+)/)[1]);
    return text.replace("heading "+headingWords(h),"heading "+headingWords(initialHeading(f,h)));
  }
  if(/\.wind(?:Land|Takeoff|Touch)?\d$/.test(key)){
    const i=Number(key.at(-1));
    text=text.replace(conditions[i].report,f.reports[i].report);
  }
  if(key.startsWith("departure.")&&key!=="departure.active")return text;
  // These ready calls are northbound/southbound regardless of the active
  // runway. The turn is relative to the aircraft's *actual* departure.
  if(/\.(north|south)(Read)?$/.test(key)){
    const turn=headingError(key.includes(".north")?0:180,ops.heading)>0?"right":"left";
    text=text.replace(/\b(?:left|right) turnout/,turn+" turnout");
  }
  // Local pattern directions belong to the assigned strip. Keep them
  // distinct from the parallel suffix, a turnout or a taxi direction.
  if(f.side==="left")text=text
    .replace(/\bright(?= (?:closed traffic|traffic|downwind|base|crosswind|upwind)\b)/gi,
      word=>word==="Right"?"Left":"left")
    .replace(/\bleft three sixty\b/g,"right three sixty");
  if(f.metro)text=text.replace(/\bthree two left\b/g,speakRunway(f.rw));
  else text=text.replace(/\bthree two\b(?! (?:zero|one|two|three|four|five|six|seven|eight|niner)\b)/g,speakRunway(f.rw));
  if(/\.(code|check)\d/.test(key))return text;
  if(key.startsWith("ground.last"))text=text.replace("right on",f.entryHand+" on");
  if(key.startsWith("ground.first")||key.startsWith("ground.parkFirst"))text=text.replace("left on",f.apronHand+" on");
  const lane=taxiName[ops.via];
  const parking=!f.metro?lane:["32R","14L"].includes(f.rw)?"Echo, Delta":
    f.metro&&["5L","23R"].includes(f.rw)?"Papa":"Bravo";
  const via=/\.(?:park|stay)/.test(key)?
    f.metro&&["5R","23L"].includes(f.rw)?"Bravo, November":parking:lane;
  return text
    .replace(/(^|, |\bturn )right(?=(?: turn)? at (?:Foxtrot|Golf))/i,"$1"+ops.hand)
    // Replace the through lane first. The exit at 5R/23L is itself
    // Bravo and must stay Bravo when the onward taxiway is November.
    .replace(/\b(at|of|on|via|then|Bravo,) Mike\b/g,"$1 "+f.hold)
    .replace(/\b(via|on) Bravo\b/g,"$1 "+via)
    .replace(/\b(at|of|on) Foxtrot\b/g,"$1 "+f.exit)
    .replace(/\bat Golf\b/g,"at "+(taxiName[ops.early]||f.exit))
    .replace(/^Bravo to the run-up/,lane+" to the run-up");
}

// A visitor first calls from outside the Delta on the 45. The same
// airport-specific source supplies the pilot, readback and Tower roles.
function addArrivals(f,book){
  const side=f.side,first=side==="left"?"Left":"Right",out=side==="left"?"right":"left";
  const area=(side==="left"?{32:"west",14:"east"}:{32:"north",14:"south",5:"east",23:"west"})[parseInt(f.rw)];
  const rw="Runway "+speakRunway(f.rw);
  for(const actor of radioFleet){
    const id=callName(actor),prefix=actor.id+".";
    const add=(name,source,text)=>{
      const key=prefix+name;
      book.set(key,{...book.get(prefix+source),key,text,take:f.rw+"/"+key});
    };
    for(const {word} of conditions)
      add("toTower.inbound"+word,"toTower.transit",
        `${f.short} Tower, ${id}, six miles ${area}, two thousand, inbound with ${word}.`);
    add("fromTower.joinPattern","fromTower.enter",
      `November ${spellString(actor.tail)}, ${f.short} Tower, enter ${side} downwind ${rw}, report midfield.`);
    add("toTower.joinPattern","toTower.enter",`${first} downwind ${rw}, report midfield, ${id}.`);
    // An extended downwind can run out of room if a departure holds
    // or a preceding arrival has not vacated. Orbit away from the runway.
    if(!book.has(prefix+"fromTower.turnContinue")){
      add("fromTower.turnContinue","fromTower.enter",`November ${spellString(actor.tail)}, turn ${side} base now, continue.`);
      add("toTower.turnContinue","toTower.enter",`${first} base, continuing, ${id}.`);
    }
    add("fromTower.spaceLeft","fromTower.enter",
      `November ${spellString(actor.tail)}, make one ${out} three sixty for spacing. Rejoin downwind.`);
    add("toTower.spaceLeft","toTower.enter",`One ${out} three sixty, rejoin downwind, ${id}.`);
    if(f.metro&&f.rw==="32R"){
      add("fromGround.parkGolf","fromGround.park",`November ${spellString(actor.tail)}, taxi to the ramp via Juliet, Delta.`);
      add("toGround.parkGolf","toGround.park",`Juliet, Delta to the ramp, ${id}.`);
    }
  }
}
const cache=new Map();
function scripts(f){
  const id=[f.id,f.rw,f.crew?.tower,f.crew?.ground].join("/");
  if(cache.has(id))return cache.get(id);
  const base=airportById(f.id);
  const book=new Map([...channelBook(base),...base.metro?extraLines({...base,metro:false}):[],...extraLines(base)]);
  if(f.ops&&f.rw!==base.rw){
    for(const [key,line] of book){
      const text=mainText(f,line);
      if(text!==line.text)book.set(key,{...line,text,take:f.rw+"/"+key});
    }
  }
  if(f.metro&&f.ops){
    // Secondary actors depart the other parallel. Their runway, pad,
    // turnoff and departure direction belong to the dispatch position.
    metroTrafficLines((key,who,station,text)=>{
      const line=book.get(key);
      if(text!==line.text)book.set(key,{...line,text,take:f.rw+"/"+key});
    },f);
    for(const [name,text] of routePhrases(f.ops)){
      const key="ground."+name;
      if(book.get(key)?.text===text)continue;
      book.set(key,{...book.get("ground.northSpot"),key,text,take:"taxi/"+key});
    }
    addStandLines(f,book);
  }
  if(f.ops){
    if(f.tower){
      addExitLines(f,book);
      addQueueLines(f,book);
    }
    else addCtafLines(f,book);
  }
  if(f.tower){
    if(f.ops)addArrivals(f,book);
    if(f.ops&&f.id==="KSQM"){
      const key="ground.backFirst";
      book.set(key,{...book.get("ground.first"),key,take:f.rw+"/"+key,alternateFor:null,
        text:f.entryHand+" on "+f.taxiway+", hold short of "+f.hold+"."});
      addLibertyLines(f,book,mainText);
    }
    prepareTraffic(book);
    for(const [key,line] of book)book.set(key,castController(line,f.crew));
  }
  cache.set(id,book);
  return book;
}

export const flightBook=f=>new Map(scripts(f));
export const scriptFor=(f,key)=>scripts(f).get(key);
