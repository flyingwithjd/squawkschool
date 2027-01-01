import {eligible,claim} from "./encounters.js?v=f7f5ec18ac";
import {corrections,correctionMs} from "./self-correction-takes.js?v=f7f5ec18ac";
export {correctionMs};

// The log preserves take, including when tuning back in mid-call.
// A fresh “say again” uses the original, unambiguous clearance.
export function correctionTake(call){
  if(correctionMs[call?.take])return call.take;
}

const operations={
  "tower.clearClosed":"closed","tower.clearStraight":"takeoff",
  "tower.land":"land","tower.landAfter":"land","tower.touch":"touch"
};

// Correct a partly delivered wind report before the clearance. Don't
// change the runway, action, traffic pattern or required pilot response.
export function correctTransmission(air,q){
  if(!q.own||q.station!=="tower"||q.repeat||q.tag!=="order")return;
  const op=operations[q.instruction];
  if(!op)return;
  const {w}=air,{field:f,own:p}=w;
  if(w.slot!=="own"||w.tuned!=="tower"||!w.com?.onChannel||!eligible(w,"correction"))return;
  // Leave short final and time-critical departure instructions alone.
  if(op==="closed"||op==="takeoff"){
    if(p.phase!=="hold"||w.immediateAsked)return;
  }else if(!["downwind","base"].includes(p.phase)&&!(p.phase==="final"&&p.remaining>=42))return;
  const row=corrections[[f.id,f.rw,q.voice,w.weather.windDir].join("/")];
  const report=air.book.get("tower.wind"+w.info);
  const action=air.book.get(q.instruction==="tower.landAfter"?"tower.land":q.instruction);
  if(!row?.[op]||report?.voice!==q.voice||action?.voice!==q.voice||
     report.text!==f.report.report||!claim(w,"correction"))return;
  q.text=row.lead+", correction, "+report.text+". "+action.text[0].toUpperCase()+action.text.slice(1);
  q.take=row[op];
}
