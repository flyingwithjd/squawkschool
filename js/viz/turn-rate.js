// Coordinated level turn at constant true airspeed (knots). Seconds for 90°.
import {rad} from "./plot.js?v=1b8537ec57";
export function levelTurn(kt,bank){
  const v=kt*1852/3600;
  const rate=9.80665*Math.tan(rad(bank))/v;
  return {feet:v/rate/.3048,deg:rate*180/Math.PI,seconds:Math.PI/(2*rate)};
}
