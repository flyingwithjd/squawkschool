import {draw} from "./random.js?v=6800e5bb3c";

// One optional event per Free Flight. Reserve the existing approach
// opportunities first, so a routine early call cannot crowd them out.
// An opportunity that doesn't fit the real traffic simply goes unused.
// No re-roll on a repeat, another circuit, or a change of frequency.
export function candidate(w){
  if(!w.free||w.done||w.own.phase==="observer")return;
  const r=draw(w,"flight-variation");
  if(!w.field.tower){
    if(draw(w,"departure-on-final",0)<.26)return "entry";
    if(r<.23)return "quiet";
    return;
  }
  if(draw(w,"late-exit",0)<.42)return "go";
  // Midfield starts nearly always have traffic in sight. Flights
  // from outside can arrive after the initial rush has cleared.
  if(w.start==="arrival")return r<.13?"extend":r<.30?"correction":undefined;
  if(w.start==="inbound")return r<.21?"extend":r<.40?"correction":undefined;
  if(r<.11)return "cancel";
  if(r<.22)return "extend";
  if(r<.31)return "correction";
  if(w.start==="ramp"){
    if(w.field.metro&&r<.47)return "runway";
    if(!w.field.metro&&r<.39)return "block";
  }
}

export function eligible(w,kind){
  if(!w.free||w.done||w.own.phase==="observer"||w.encounter||w.hadTowerGo||w.hadRunwayConflict||w.incursion)return false;
  const choice=candidate(w);
  // A later circuit can still produce a genuine approach conflict
  // on a flight with no other planned variation.
  return choice===kind||(!choice&&(kind==="go"||kind==="entry"));
}

export function claim(w,kind){
  if(!eligible(w,kind))return false;
  w.encounter={kind,time:w.now,phase:w.own.phase};
  return true;
}
