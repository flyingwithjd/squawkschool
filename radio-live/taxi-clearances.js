// JO 7110.65 3-7-2. Stop an instruction at its runway hold. The next
// crossing names one runway and one taxiway. Never copy a future crossing
// into the current clearance, the guidance line or the flight recap.
import {north,secondary as r,taxiGrid as g,crossingAxes} from "./fields.js?v=bd57d5d5b4";
import {point} from "../radio/js/frequency-motion.js?v=bd57d5d5b4";
import {speakRunway} from "../radio/js/callsign.js?v=bd57d5d5b4";

export const taxiName={A:"Alpha",B:"Bravo",C:"Charlie",D:"Delta",E:"Echo",J:"Juliet",K:"Kilo",L:"Lima",M:"Mike",N:"November"};
export const routes=["ACLD","ADKC","ACKD","ADLC"].flatMap(west=>
  ["","N"+west[1]].flatMap(link=>["E","J"].map(east=>west+link+east+"BM")));
export const limitName=id=>taxiName[id]||"Runway "+speakRunway(id);
const before=(a,b,d=16)=>{
  const length=Math.hypot(b.u-a.u,b.v-a.v);
  return point(b.u+(a.u-b.u)*d/length,b.v+(a.v-b.v)*d/length);
};
const vertical=letter=>"ALKNEMJ".includes(letter);
const corner=(a,b)=>vertical(a)?point(g[a],g[b]):point(g[b],g[a]);
const turn=(a,b,c)=>(b.u-a.u)*(c.v-b.v)-(b.v-a.v)*(c.u-b.u)<0?"left":"right";

// Derive the progressive turns, crossing points and stops directly from
// the named taxiways. A leg cannot skip a runway even on the long route.
export function taxiRoute(id,bay=false){
  if(!routes.includes(id))throw Error("Unknown north ramp route "+id);
  const points=[north,...Array.from(id.slice(1),(l,i)=>corner(id[i],l)),point(g.M,-72)];
  const legs=[];
  for(const [i,letter] of Array.from(id).entries()){
    const start=points[i],end=points[i+1];
    let bend=i?start:null,hand=i?turn(points[i-1],start,end):"",cross="";
    for(const {id:rw,axis,value} of crossingAxes){
      if(start[axis]>=value||end[axis]<=value)continue;
      const stop={...start,[axis]:value-r.stop};
      legs.push({letter,bend,hand,cross,stop,hold:rw});
      bend=null;hand="";cross=rw;
    }
    const next=id[i+1],toBay=bay&&next==="M";
    const stop=next?before(start,end,next==="M"?28:16):end;
    legs.push({letter,bend,hand,cross,stop,hold:toBay?"":next||"32L",bay:toBay});
    if(toBay)break;
  }
  return {id,legs};
}

export function clearance(legs,at,{progressive=false,busy=false,queue=false}={}){
  let until=at+1;
  if(!progressive){
    while(until<legs.length){
      const {hold}=legs[until-1];
      if(!taxiName[hold]||hold==="B"&&busy||hold==="M"&&queue)break;
      until++;
    }
  }
  const section=legs.slice(at,until);
  const {cross,letter:via}=section[0],{hold,bay=false}=section.at(-1);
  const assign=!at,route=section.map(l=>l.letter).join("");
  const turns=section.map(l=>l.hand);
  const directed=section.length===1&&turns[0];
  const parts=[];
  if(assign)parts.push(limitName("32L"));
  if(cross)parts.push("cross "+limitName(cross)+" at "+taxiName[via]);
  if(directed)parts.push("turn "+directed+" on "+taxiName[via]);
  else if(route.length>1||!cross){
    parts.push((cross?"then ":"")+"taxi via "+section.map(l=>taxiName[l.letter]).join(", "));
  }else if(taxiName[hold]){
    parts.push("continue on "+taxiName[via]);
  }
  if(bay)parts[parts.length-1]+=" to the run-up area";
  if(hold)parts.push("hold short of "+limitName(hold));
  const key="route"+(cross||"")+route+(directed?directed[0]:"")+(hold||"Bay");
  return {key,text:parts.join(", ")+".",route,turns,hold,cross,via,bay,assign,until};
}
export function taxiPhrases(){
  const issued=new Map();
  for(const id of routes)for(const bay of [false,true]){
    const {legs}=taxiRoute(id,bay);
    for(let at=0;at<legs.length;at++){
      const opts=[{progressive:true}];
      if(!at||legs[at].cross||["B","M"].includes(legs[at].letter))
        opts.push({},{busy:true},{queue:true});
      for(const option of opts){
        const {key,text}=clearance(legs,at,option);
        if(issued.has(key)&&issued.get(key)!==text)throw Error("Conflicting taxi instructions for "+key);
        issued.set(key,text);
      }
    }
  }
  issued.set("northSpot","Summit Ground, verify your parking location.");
  for(const {id} of crossingAxes){
    issued.set("keep"+id,"hold short of "+limitName(id)+". I’ll call your crossing.");
    issued.set("wait"+id,"hold short of "+limitName(id)+", traffic departing.");
  }
  return issued;
}
