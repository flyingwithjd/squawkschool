import {prepareBank,recordedLine} from "../radio/js/recordings.js";
import {examples} from "./help-takes.js";

// The controller and the student pilot have separate banks. Never
// substitute a nearby runway, a default aircraft or a device voice.
const pilot=prepareBank("pilot",examples);
export function exampleParts(text){
  const words=text.replaceAll("’","'").replace(/\b10 miles\b/gi,"ten miles")
    .replace(/\b9 miles\b/gi,"niner miles");
  if(/\d/.test(words))return null;
  return recordedLine(pilot,words,"pilot");
}
