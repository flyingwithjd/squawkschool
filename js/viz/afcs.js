// Concept trainer, no dynamics predictions. Garmin Cessna Nav III CRG §6.
// One preset climb. The pitch mode changes from VS to selected altitude
// capture, then to altitude hold. Each transition is visible at all frame rates.
export function verticalModes(ap,axes,mode){
  if(!ap||axes!==2)return ["",""];
  return [mode,mode==="ALTS"?"ALT":["PIT","VS"].includes(mode)?"ALTS":""];
}
export function climbStep(mode,alt,target,seconds){
  if(!["VS","ALTS"].includes(mode))return {mode,alt,rate:0};
  const left=Math.max(0,target-alt);
  const rate=mode==="VS"?500:Math.min(500,500*Math.sqrt(left/125));
  const next=Math.min(target,alt+rate*seconds/60);
  if(target-next<1)return {mode:"ALT",alt:target,rate:0};
  return {mode:target-next<=125?"ALTS":mode,alt:next,rate};
}
