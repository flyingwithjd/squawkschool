// Independent draws keep the forecast, runway sequence and control choices
// reproducible. Playing a repeat or asking for wind doesn't reroll traffic.
export function draw(w,name,index=0){
  let h=(w.seed^0x811c9dc5)>>>0;
  for(const c of name+"#"+index)h=Math.imul(h^c.charCodeAt(0),16777619);
  h=Math.imul(h^(h>>>16),0x7feb352d);
  h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967296;
}
