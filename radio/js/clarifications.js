// A complete response is always acceptable. When one detail was missing,
// ATC can query just that detail. Every reply still needs its own ID.
import {altitudeWords} from "./altitude-coach.js?v=87a5d70b4a";
import {buildCallsign} from "./callsign.js?v=87a5d70b4a";

// A repeat can isolate one of two independent items. Only take complete
// instructions from the last transmission to this aircraft, never from
// the lesson answer. Keep corrections, conditions, taxi routes and runway
// clearances together even when the student asks about just one number.
const digit="(?:zero|one|two|three|four|five|six|seven|eight|nine|niner)";
const departureFrequency=new RegExp("^departure frequency ("+digit+" ){3}point "+digit+"( "+digit+"){0,2}$","i");
const code=new RegExp("^squawk ("+digit+" ){3}"+digit+"$","i");
const heading=new RegExp("^fly heading ("+digit+" ){2}"+digit+"$","i");
export function repeatParts(msg,cs){
  if(!msg?.text || msg.trafficId || msg.tts)return {};
  const parts=msg.text.replace(/\.$/,"").split(/,\s+/);
  const [id,a,b]=parts;
  if(parts.length!==3)return {};
  if(id!==cs.fullSpoken && id!==cs.abbrevSpoken){
    const atc=buildCallsign(cs.tail,"November");
    if(id!==atc.fullSpoken && !(msg.setsAbbrev && (id===atc.abbrevSpoken || id===atc.slangSpoken)))return {};
  }
  const line=part=>id+", "+part+".";
  if(msg.role==="ground" && departureFrequency.test(a) && code.test(b)){
    return {frequency:line(a),code:line(b)};
  }
  if(msg.role==="approach" && heading.test(a) &&
      /^climb and maintain \d{1,2},?\d{3}$/i.test(b)){
    return {heading:line(a),altitude:line(b)};
  }
  return {};
}

export function requestedPart(text){
  if(/\b(?:all|everything|before|after|entire|whole|both|except|not|negative)\b/.test(text))return;
  const keys=[];
  if(/\b(?:heading|vector)\b/.test(text))keys.push("heading");
  if(/\b(?:altitude|climb|height)\b/.test(text))keys.push("altitude");
  if(/\b(?:frequency|freq)\b/.test(text))keys.push("frequency");
  // Squawk is also the name of an airport.
  if(/\b(?:squawk(?! (?:ground|departure|tower|approach|regional|international|field)\b)|code|transponder)\b/.test(text))keys.push("code");
  return keys.length===1?keys[0]:undefined;
}

// Keep the controller lines and the offline recording inventory together.
// AIM 4-2-3/4, AIM 4-1-13, JO 7110.65 2-9-2 and PCG “Say altitude”.
export function clarifications(step,weather,cs,short=false,controller=cs){
  const s=step.evalSpec;
  if(step.kind!=="transmit" || !s)return [];
  const id=short && s.allowAbbrev?cs.abbrevSpoken:cs.fullSpoken;
  const address=short && s.allowAbbrev?controller.abbrevSpoken:controller.fullSpoken;
  const parts=[];
  function add(key,name,question,answer,spec,cue){
    parts.push({key,name,question:address+", "+question,hint:answer+", "+id+".",
      spec:{callsign:true,allowAbbrev:s.allowAbbrev,similarCallsigns:s.similarCallsigns,
        answering:[].concat(s.facility||[]).map(f=>f.toLowerCase()),...spec},
      cue:cue || "Report your "+name+" and callsign."});
  }
  if(s.altitude)add("altitude","altitude","say altitude.",altitudeWords(s.altitude),{altitude:s.altitude});
  for(const item of s.keywords||[]){
    const p=item.any.find(k=>/^\d+ miles (?:north|south|east|west)/.test(k));
    if(!p)continue;
    const distance=p.replace(/^\d+/,n=>({6:"six",8:"eight",10:"ten",12:"twelve",15:"fifteen",20:"twenty",25:"twenty five"})[n]||n);
    add("position","position","say position.",distance,{keywords:[item]},"Give your distance and direction from the field, then your callsign.");
    break;
  }
  const direction=s.travel || s.outbound?.direction;
  if(direction)add("direction","direction of flight","say direction of flight.",direction+"bound",{travel:direction});
  if(s.atis && weather.atisWord){
    const code=weather.atisWord;
    add("atis","ATIS","verify you have information "+code+".","we have information "+code,
      {atis:true,verifyAtis:true},"Confirm the code you copied. If you don’t have it, say “negative” with your callsign.");
    const atis=parts.at(-1);
    atis.advisory=address+", information "+code+" current, advise when you have "+code+".";
    atis.negative="negative, "+id+".";
  }
  return parts;
}

// A fresh initial transmission supersedes the query. Don’t let an ID in
// the original request mask a bad ID here or a full retry skip checks.
export function isShortAnswer(text,query,cs){
  if(!query)return false;
  let s=text.toLowerCase().trim().replace(/[,\s]+/g," ");
  // Re-addressing the same controller is fine. A student may also have
  // an all-numeric registration, e.g. “Liberty Tower, N12345, with Mike”.
  for(const station of query.spec.answering){
    if(s.startsWith(station+" ")){s=s.slice(station.length+1);break}
  }
  // "Northeast departure" and "request departure to the northeast"
  // answer the direction question. Leave other requests, taxi, runway and
  // position details intact so a new, complete call is still graded in full.
  if(query.key==="direction"){
    s=s.replace(/\b(?:request(?:ing)? (?:a |an )?)?((?:north|south)(?:[ -]?(?:west|east))?|east|west|ne|nw|se|sw)(?: ?bound)? departure\b/g,"$1")
      .replace(/\b(?:request(?:ing)? (?:a |an )?)?departure (?:to(?: the)? )?(?=north|south|east|west|ne\b|nw\b|se\b|sw\b)/g,"");
  }
  if(/\b(?:inbound|tower|ground|approach|departure|runway|rwy|taxi|clear(?:ed)?|hold(?:ing)?|heading|downwind|landing|full stop|touch and go|traffic pattern|request(?:ing)?)\b/.test(s))return false;
  if(query.key!=="position" && /\b(?:miles?|nm|mi)\b/.test(s))return false;
  if(query.key!=="atis" && /\b(?:information|atis)\b/.test(s))return false;
  return query.key==="altitude" || !/\b(?:thousand|hundred|\d{3,5})\b/.test(
    s.replace(/\bn?(\d{1,5}[a-z]{0,2})\b/g,(token,id)=>id===cs.bodyLower || id===cs.shortLower?"":token));
}
