// Flight Lab uses the same two screens, reversionary engine strip and switch
// shelf as the checklist trainer. Its selection, highlight and zoom follow
// the actual location of each control when display power changes.
import {bays,stations,panelWire} from "./flightdeck.js?v=89951ae3a1";
import {panelTargets,glassSwitches,controls,pfdRect} from "./flow-panel.js?v=89951ae3a1";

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
  for(const [id,key] of glassSwitches)out[key]=rects[id];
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
// A bezel knob and a standby instrument can address the same reading
// as a display. Preview the target under the pointer in each case.
const bezel=[
  {key:"flip",rect:[625,116,46,39]},
  {key:"com",rect:[625,155,46,50]},
  {key:"alt",rect:[625,211,46,49]},
  {key:"dg",rect:[30,204,46,54]},
  ...["asi","ai","alt"].map((key,i)=>({key,rect:[698,66+i*111,100,100],radius:50}))
];
export function glassTarget(s,x,y){
  for(const target of bezel){
    const [l,t,w,h]=target.rect;
    if(x>=l&&x<l+w&&y>=t&&y<t+h)return target;
  }
  for(const [key,[l,t,w,h]] of Object.entries(boxes(s))){
    if(x<l||x>l+w||y<t||y>t+h)continue;
    return {key:key==="com"&&x<l+w*.56?"mhz":key};
  }
}
export function glassSelection(c,s,key,ink){
  const rect=boxes(s)[key];
  if(rect)panelWire(c,key,ink,rect,key==="dg"?60:5);
}
