// These are four pilot controls in physical fuel-path order (172S POH 7),
// not checklist order or an indication that fuel is actually reaching the engine.
import {s} from "../core/util.js?v=9342e66129";
import {arrow,box,dot,group,label,line,path,bg,dim,gold,red,muted} from "./plot.js?v=9342e66129";

const controls=[
  ["Selector",["selector","fsel","parkTank"],c=>path("M-10 -7H-5L0 0L5 -7H10M0 0V9",c,2.4)],
  ["Aux pump",["pumpOn","pumpOff","pon","poff"],c=>dot(0,0,10,bg,c,1.6)+path("M-4 -5L5 0L-4 5Z",c,1,c)],
  ["Shutoff",["fuelOn","fuelOff","fsh"],c=>path("M-10 -6L10 6V-6L-10 6ZM0 0V-9M-5 -9H5",c,1.8)],
  ["Mixture",["cut","rich","prime"],c=>dot(0,0,10,bg,c,1.8)+dot(0,0,5,c)]
];

export function fuelControls(key,{mixtureAtCutoff=false,shutoffClosed=false}={}) {
  const index=controls.findIndex(([,keys])=>keys.includes(key));
  if(index<0)return null;
  // Highlight the requested action. For the other controls keep the actual
  // settings, including idle cutoff on both sides of the priming step.
  const closed=[false,false,key==="fuelOff"||(index!==2&&shutoffClosed),
    key==="cut"||(index!==3&&mixtureAtCutoff)];
  const title="Fuel path from tanks to engine. Selector, auxiliary pump, shutoff, mixture. "+
    controls[index][0]+(closed[index]?" stops fuel here.":" highlighted.")+
    (closed[2]&&index!==2?" Shutoff remains closed.":"")+(closed[3]&&index!==3?" Mixture remains at idle cutoff.":"");
  const svg=s("svg",{viewBox:"0 0 336 80",role:"img","aria-label":title});
  svg.style.cssText="display:block;width:100%;max-width:400px;margin:10px auto 0";
  svg.innerHTML=label(4,15,"From tanks",dim,"start",15)+arrow(104,10,236,10,muted,1.5,6)+label(332,15,"To engine",dim,"end",15)+
    controls.map(([name,,symbol],i)=>{
      const active=i===index, c=active?(closed[i]?red:gold):dim;
      const icon=closed[i]?path("M-7 -7L7 7M7 -7L-7 7",active?red:dim,active?3:2):symbol(c);
      return group((i<3?line(17,0,67,0,muted,1.5):"")+
        dot(0,0,16,bg,active?c:muted,active?2.5:1)+icon+
        (active?box(-41,18,82,21,c+"19"):"")+label(0,34,name,c,"middle",16),42+84*i,40);
    }).join("");
  return svg;
}
