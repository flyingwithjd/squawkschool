// Flight Lab uses the same two screens, reversionary engine strip and switch
// shelf as the checklist trainer. Its selection, highlight and zoom follow
// the actual location of each control when display power changes.
import {bays,stations} from "./flightdeck.js?v=b9aaf965f6";
import {panelTargets,glassSwitches,controls,pfdRect} from "./flow-panel.js?v=b9aaf965f6";

const labels={
  ai:"Attitude",dg:"Heading bug",obs:"Selected course",vac:"Electrical system",
  oil:"Oil pressure",avionics:"Avionics bus 1",bus2:"Avionics bus 2",standbyOn:"Standby battery",
  mapRange:"Map range"
};
const extra=[
  {key:"bus2",bay:"switches"},{key:"standbyOn",bay:"switches"},{key:"mapRange",bay:"map"}
];
export const glassStations=[...stations.filter(t=>t.key!=="tc"),...extra]
  .map(t=>({key:t.key,name:labels[t.key]||t.name,bay:t.key==="obs"?"flight":t.bay}));
export const glassStation=k=>glassStations.find(t=>t.key===k);
export const glassBays={
  all:bays.all,flight:["PFD",351,214,696,440],engine:["Engine",944,217,316,400],
  map:["MFD",1144,214,702,440],radio:["Radios",515,127,350,198],
  switches:["Switches",365,486,734,275],power:["Power",927,497,493,251]
};
export function glassView(s,bay,key){
  if(bay==="engine"&&s.single)return ["Engine",151,217,316,400];
  if(bay==="flight"&&key==="yoke")return ["Control wheel",418,357,624,467];
  if(bay==="radio"&&s.single)return ["Radios",545,127,290,190];
  return glassBays[bay]||bays.all;
}
function locations(single){
  const rects=panelTargets(true,single),out={};
  for(const [id,key] of Object.entries(controls)){
    if(rects[id])out[key]=rects[id];
  }
  for(const [i,[id,key]] of glassSwitches.entries())out[key]=rects[id]||[246+i*46,439,44,94];
  return {...out,
    alt:pfdRect([448,96,82,248],single),
    dg:pfdRect([231,239,140,134],single),
    obs:pfdRect([372,277,73,45],single),
    com:pfdRect([362,70,240,26],single),
    mapRange:rects.mfd
  };
}
const layout=[locations(false),locations(true)];
const boxes=s=>layout[Number(s.single)];
export function glassHit(s,x,y){
  // Knobs around the PFD bezel and backup instruments between the displays.
  if(x>=625&&x<671){
    if(y>=116&&y<155)return "flip";
    if(y>=155&&y<205)return "com";
    if(y>=211&&y<260)return "alt";
  }
  if(x>=30&&x<76&&y>=204&&y<=258)return "dg";
  if(x>=698&&x<=798&&y>=66&&y<388)return y<171?"asi":y<282?"ai":"alt";
  const regions=boxes(s);
  for(const [key,[l,t,w,h]] of Object.entries(regions)){
    if(x<l||x>l+w||y<t||y>t+h)continue;
    if(key==="com"&&x<l+w*.56)return "mhz";
    return key;
  }
}
export function glassSelection(c,s,key){
  const rect=boxes(s)[key];
  if(!rect)return;
  c.save();c.beginPath();c.roundRect(...rect,key==="dg"?60:5);
  c.strokeStyle="#ffb64c";c.lineWidth=3;c.stroke();c.restore();
}
