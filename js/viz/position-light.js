// Both views concern one preflight on an eligible trainer in the lower 48.
// Civil twilight ends after the §91.209 switch-on time. All times local.
import {box,path,label,dot,grid,ink,gold,green,red} from "./plot.js?v=d1044e3f4b";
import {halo,overhead,shadow} from "./drafting.js?v=d1044e3f4b";

export const sunset=19*60+30, dusk=20*60, ends=[18*60+45,19*60+45,20*60+15];
export const fmt=m=>Math.floor(m/60)+":"+String(m%60).padStart(2,"0");
export const times=ends.map(t=>[t,fmt(t)]);

// These are the records supplied in this exercise, not an inference about
// every trainer. The third check can stop the flight even with a zero in #2.
export function lightEvidence(end){
  const night=end>=dusk, late=end>=sunset;
  return [
    {required:false, clue:"The certification record lists the position lights as optional for day VFR.",
      why:"The first check asks only about the original day VFR design. Keep looking for other requirements."},
    {required:night, clue:"Equipment list for this VFR flight · Day 0, night 1 complete set. Night begins at 20:00.",
      why:night?"You plan to operate after 20:00. A failed left light leaves you without the complete set required by the night column.":
        "You plan to finish before 20:00. The day column allows zero, but a separate rule can still require the lights."},
    {required:late, clue:"Under §91.209, position lights must be on from sunset to sunrise here. Sunset is 19:30.",
      why:late?"You would still be operating after sunset. The left position light must work even if there’s still daylight.":
        "The planned operation ends before sunset. Allow for a delay and check for any applicable directives."},
    {required:false, clue:"The mechanic checked this aircraft and its installed lights. No applicable directive addresses them.",
      why:"For this airplane there’s no directive requiring these lights to work. You still have to deal with the failed item."}
  ];
}

export function lightPlanArt(end) {
  const sky=end>=dusk?"#0e192d":end>=sunset?"#1d314b":"#233849";
  return box(0,0,360,100,sky,"none",6)+grid(0,0,360,100,12,4)+
    overhead(73,48,137).repeat(2)+halo(127,33,17,green)+halo(73,87,11,ink)+
    dot(19,33,10,shadow,red,1.6)+path("M15 29l8 8m-8 0 8-8",red,2)+
    label(149,25,"Left position light",ink,"start",16)+
    label(149,48,"Failed at preflight",red,"start",15)+
    label(149,80,"Parked by",ink,"start",15)+label(345,81,fmt(end),gold,"end",20);
}
