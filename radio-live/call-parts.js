// Optional study view of the exact example. Split existing words only.
// This never feeds the microphone, evaluator, or aircraft state.
const callID="Your callsign";
const position="Your position";
const stop="Where to stop";
const taxi="Taxi route";
const request="Your request";
const plan="Your plan";

function opening(w,words){
  const {field:f,cs}=w;
  const rows=[];
  const add=(label,text)=>{if(text)rows.push([label,text]);};
  const station=words.shift();
  if(words.shift()!==cs.fullSpoken||!station.startsWith(f.short+" "))return;
  if(!f.tower&&(station!==f.short+" traffic"||words.pop()!==f.short))return;
  add(f.tower?"Who you’re calling":"Who’s listening",station);
  add(callID,cs.fullSpoken);
  const [line,...rest]=words;
  if(!line||/say again/i.test(line))return;
  switch(w.need){
    case "ramp":{
      if(f.tower){
        const [where,letter]=line.split(/ (?=with information )/i);
        add(position,where);
        add("Weather you heard",letter);
        add(request,rest.join(", "));
      }else{
        const [where,route]=line.split(/ (?=to Runway )/i);
        add("Where you’re starting",where);
        add(taxi,route);
      }
      break;
    }
    case "exitReport":case "exitGround":case "clear":
      add("Where you exited",line);
      add(w.need==="exitReport"?"Where you’re parking":f.tower?request:plan,rest.join(", "));
      break;
    case "departure":
      add(/^holding/i.test(line)?position:"Departure runway",line);
      if(f.tower)add("Readiness",rest.shift());
      add(plan,rest.join(", "));
      break;
    case "listen":
      if(f.tower||w.own.phase!=="approaching"||!/\bmiles?\b/i.test(line))return;
      add(position,line);
      add(plan,rest.join(", "));
      break;
    case "inbound":{
      if(!/\bmiles?\b/i.test(line))return;
      add(position,line);
      add("Altitude",rest.shift());
      const [intent,weather]=rest.join(", ").split(/ (?=with )/i);
      add(plan,intent);
      add("Weather you heard",weather);
      break;
    }
    case "report":case "base":case "final":
      add("Leg and runway",line);
      add(plan,rest.join(", "));
      break;
    case "direct":add("Pattern entry",line);break;
    default:return;
  }
  if(!f.tower)add("Airport again",f.short);
  return rows;
}

// Keep consecutive taxiway names together. A runway assignment, a
// crossing and a hold are different parts of one readback.
function readback(w,words){
  const id=words.pop();
  if(!w.field.tower||![w.cs.fullSpoken,w.cs.abbrevSpoken].includes(id))return;
  const rows=[];
  for(const s of words){
    let label;
    if(/^runway (?!heading)/i.test(s))label=w.station==="ground"?"Assigned runway":"Runway";
    else if(w.need==="exitHold"&&/^bravo$/i.test(s))label=taxi;
    else if(/^cross runway /i.test(s))label="Where to cross";
    else if(/^hold(?:ing)? short/i.test(s))label=stop;
    else if(/^line up and wait/i.test(s))label="Stop on the centerline";
    else if(/^continuing$/i.test(s))label="Continue the approach";
    else if(/^cleared /i.test(s))label="Clearance";
    else if(/^maintain VFR$/i.test(s))label="Flight rules";
    else if(/^(?:(?:climb|descend) and )?maintain /i.test(s))label="Altitude";
    else if(/\bheading\b/i.test(s))label="Heading";
    else if(/^turn .* degrees /i.test(s))label="Amount to turn";
    else if(/^squawk /i.test(s))label="Transponder";
    else if(/^(?:Tower|Departure|Ground) one /i.test(s))label="Next frequency";
    else if(w.station==="ground"&&/^(?:turn |(?:then )?taxi |via |continue on |left on |right on )/i.test(s))label=taxi;
    else if(w.need==="takeoff"&&/(?:bound|turnout|closed traffic)$/i.test(s))label="Departure plan";
    else if(w.need==="land"&&/(?:short approach|base)$/i.test(s))label="Approach";
    else if(rows.at(-1)?.[0]===taxi&&/^[a-z]+(?: to the (?:north ramp|run-up area))?$/i.test(s)){
      rows.at(-1)[1]+=", "+s;
      continue;
    }else return;
    rows.push([label,s]);
  }
  return [...rows,[callID,id]];
}

export function callParts(w,text){
  if(!text||!text.endsWith("."))return;
  const line=text.slice(0,-1);
  const words=line.split(", ");
  const parts=words[1]===w.cs.fullSpoken&&words[0].startsWith(w.field.short+" ")?
    opening(w,words):readback(w,words);
  // Unknown variants keep the original sentence. Don't display a partial
  // clearance or let a missing comma change a learner's example.
  if(parts?.length>=2&&parts.map(([,s])=>s).join(" ").replaceAll(", "," ")===line.replaceAll(", "," "))return parts;
}
