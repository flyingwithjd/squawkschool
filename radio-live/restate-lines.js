// Read only a missing item from an issued code/frequency pair. "Contact"
// would be a premature change of controller before the actual handoff.
import {radarCodes,numberWords,radarFrequency} from "./radar-lines.js?v=d0f191212a";

export function restatements(){
  const lines=new Map();
  const freq=radarFrequency.split(".").map(numberWords).join(" point ");
  for(const station of ["ground","tower"]){
    lines.set(station+".repeatFrequency","departure frequency "+freq+".");
    for(const code of radarCodes)lines.set(station+".repeatSquawk"+code,"squawk "+numberWords(code)+".");
  }
  return lines;
}
