// Summit's four strips stay put. These strings are *taxiways*, never
// permissions. Trace each segment over the actual grid to find the
// next runway boundary in either direction, including on the way home.
import {north,secondary as r,taxiGrid as g,crossingAxes} from "./fields.js?v=f7f5ec18ac";
import {point} from "../radio/js/frequency-motion.js?v=f7f5ec18ac";
import {taxiName} from "./runways.js?v=f7f5ec18ac";
import {speakRunway} from "../radio/js/callsign.js?v=f7f5ec18ac";
import {coordinates} from "./pavement.js?v=f7f5ec18ac";

const west=["ACLD","ADKC","ACKD","ADLC"];
const east=west.flatMap(first=>[first,first+"N"+first[1]].flatMap(route=>[route+"E",route+"J"]));
const kilo=["ACK","ADK","ACLDK","ADLCK"];
const lima=["ACL","ADL","ACKDL","ADKCL"];
const november=["ACN","ADN",...west.map(id=>id+"N")];
const south=[...kilo,...lima];
const home=east.map(id=>[...id].reverse().join(""));
const reverse=paths=>paths.map(id=>[...id].reverse().join(""));
const append=(paths,suffix)=>paths.map(id=>id+suffix);
export const routes=append(east,"BM");
const departure={
  "32L":routes,"32R":append(east,"TS"),
  "14L":[...kilo,...append(lima,"TK")],"14R":[...kilo,...append(lima,"BK")],
  "5L":append(south,"R"),"5R":append([...kilo,...november],"R"),
  "23R":append(south,"Z"),"23L":append([...kilo,...november],"Z")
};
const fromEcho=home.map(id=>id[0]==="E"?id:"T"+id);
const fromPapa=[...reverse(kilo),...reverse(lima).map(id=>"P"+id)];
// A Tower-managed crossing after landing on 5R / 23L stays on Bravo
// past November. The normal Ground route turns before that crossing.
const acrossBravo=reverse(kilo).map(id=>"B"+id);
const toRamp={
  "32L":home.map(id=>"B"+id),"14R":home.map(id=>"B"+id),
  "32R":fromEcho,"14L":fromEcho,
  "5L":fromPapa,"23R":fromPapa,"5R":reverse(november),"23L":reverse(november)
};
// From the departure hold, the route back to the north ramp starts on
// the entry taxiway. It must not begin at the usual landing exit.
const fromHold={
  "32L":"MBEDA","32R":"STEDA","14R":"KDA","14L":"KDA",
  "5L":"RKDA","5R":"RNDA","23R":"ZKCA","23L":"ZNCA"
};
const taxiBack={
  "32L":["BM"],"14R":["BK"],"32R":["TS"],"14L":["EDK","ECK"],
  "5L":["KR"],"23R":["KZ"],"5R":["NR"],"23L":["NZ"]
};
export function optionsFor(ops,kind,bay=false){
  if(kind==="withdraw")return [fromHold[ops.rw]];
  if(kind==="tower"||kind==="towerBack"){
    if(!["5R","23L"].includes(ops.rw))return [];
    return kind==="tower"?acrossBravo:["K"+ops.entry];
  }
  return kind==="home"?toRamp[ops.rw]:kind==="back"?taxiBack[ops.rw]:
    departure[ops.rw].filter(route=>!bay||route.endsWith(ops.via+ops.entry));
}

const physical=[...crossingAxes,{id:"32L",reciprocal:"14R",axis:"v",value:-42}];
export function runwayAxes(ops){
  const reverse=ops.heading===140||ops.heading===230;
  return physical.map(({id,reciprocal,axis,value})=>({id:reverse?reciprocal:id,axis,value}));
}

const before=(a,b,d=16)=>{
  const length=Math.hypot(b.u-a.u,b.v-a.v);
  const t=Math.min(d/length,.65);
  return point(b.u+(a.u-b.u)*t,b.v+(a.v-b.v)*t);
};
const vertical=letter=>"ALKNEMJFGHS".includes(letter);
const corner=(a,b)=>{
  if(vertical(a)===vertical(b))throw Error("Disconnected taxiways "+a+" and "+b);
  return vertical(a)?point(g[a],g[b]):point(g[b],g[a]);
};
const turn=(a,b,c)=>(b.u-a.u)*(c.v-b.v)-(b.v-a.v)*(c.u-b.u)<0?"left":"right";
const between=(v,a,b)=>v>Math.min(a,b)&&v<Math.max(a,b);
function crossing(start,end,{axis,value}){
  if(!between(value,start[axis],end[axis]))return false;
  return axis==="u"?between(start.v,r.top,r.bottom):between(start.u,-r.end,r.end);
}

// Each leg begins at a stop or with a turn. A hold is placed a full
// aircraft length before the painted marking. Distinct same-letter legs
// are necessary when one taxiway crosses both parallel runways.
export function traceRoute(ops,id,kind="out",bay=false){
  if(!optionsFor(ops,kind,bay).includes(id))throw Error("Unknown taxi route "+ops.rw+" "+id);
  const afterTower=kind==="towerBack",withdraw=kind==="withdraw";
  if(withdraw)kind="home";
  if(kind==="tower")kind="home";
  if(afterTower)kind="back";
  const [,[hu,hv],[eu,ev]]=coordinates[ops.rw];
  // A change of plans after crossing starts at the exact Bravo stop,
  // west of the parallel. November is now behind the airplane.
  const exit=point(eu,ev);
  const start=withdraw?point(hu,hv):afterTower?before(exit,corner("B","K")):kind==="out"?north:exit;
  const destination=kind==="home"?north:point(hu,hv);
  const axis=runwayAxes(ops),legs=[];
  let a=start,previous=kind==="out"||withdraw?"":ops.off;
  for(let i=0;i<id.length;i++){
    const letter=id[i],next=id[i+1];
    let bend=previous&&previous!==letter?corner(previous,letter):null;
    const from=bend||a,to=next?corner(letter,next):destination;
    if(from.u!==to.u&&from.v!==to.v||from.u===to.u&&from.v===to.v)throw Error("Missing turn on "+id+" at "+letter);
    let hand=bend?turn(a,from,to):"",cross="";
    const passed=axis.filter(rw=>crossing(from,to,rw))
      .sort((p,q)=>Math.abs(from[p.axis]-p.value)-Math.abs(from[q.axis]-q.value));
    for(const {id:rw,axis,value} of passed){
      const stop={...from,[axis]:value-Math.sign(to[axis]-from[axis])*r.stop};
      if(!between(stop[axis],from[axis],to[axis]))throw Error("No room to hold before "+rw+" on "+id);
      legs.push({letter,bend,hand,cross,stop,hold:rw});
      bend=null;hand="";cross=rw;
    }
    const toBay=bay&&i===id.length-2;
    const stop=next?before(from,to,next==="M"?28:16):to;
    legs.push({letter,bend,hand,cross,stop,hold:toBay?"":next||(kind==="home"?"":ops.rw),bay:toBay});
    if(toBay)break;
    previous=letter;a=from;
  }
  for(const leg of legs)Object.assign(leg,{kind,rw:ops.rw,entry:ops.entry,via:ops.via});
  return {id,kind,legs};
}
// Transform the chart exactly once, whether Tower or Ground issues
// the first leg. Keep the same stops and route record across a handoff.
export function flightRoute(w,id,kind,bay=false){
  const route=traceRoute(w.field.ops,id,kind,bay);
  for(const l of route.legs){
    l.stop=w.frame.fromChart(l.stop);
    if(l.bend)l.bend=w.frame.fromChart(l.bend);
  }
  return {...route,at:0,issued:null,until:0,copied:[],crossed:[]};
}
export const limitName=id=>taxiName[id]||"Runway "+speakRunway(id);
export function instruction(legs,at,{progressive=false,busy=false,queue=false}={}){
  const {kind,rw,entry,via:parallel}=legs[at];
  const home=kind==="home";
  let until=at+1;
  if(!progressive){
    while(until<legs.length){
      const {hold}=legs[until-1];
      if(!taxiName[hold]||!home&&(hold===parallel&&busy||hold===entry&&queue&&until===legs.length-1))break;
      until++;
    }
  }
  const section=legs.slice(at,until);
  const {cross,letter:via}=section[0],{hold,bay=false}=section.at(-1);
  const assign=!at&&!home,route=section.map(l=>l.letter).join("");
  const turns=section.map(l=>l.hand);
  const directed=section.length===1&&turns[0];
  const parts=[];
  if(assign)parts.push(limitName(rw));
  if(cross)parts.push("cross "+limitName(cross)+" at "+taxiName[via]);
  if(directed)parts.push("turn "+directed+" on "+taxiName[via]);
  else if(route.length>1||!cross){
    parts.push((cross?"then ":"")+"taxi via "+section.map(l=>taxiName[l.letter]).join(", "));
  }else if(taxiName[hold]){
    parts.push("continue on "+taxiName[via]);
  }
  if(bay)parts[parts.length-1]+=" to the run-up area";
  const parking=home&&!hold;
  if(parking){
    const line=parts.at(-1);
    parts[parts.length-1]=line.includes("taxi via")?line.replace("taxi via","taxi to the north ramp via"):line+" to the north ramp";
  }
  if(hold)parts.push("hold short of "+limitName(hold));
  const prefix=kind==="out"&&rw==="32L"?"route":"path"+(assign?"to"+rw:"");
  const key=prefix+(cross||"")+route+(directed?directed[0]:"")+(hold||(parking?"Ramp":"Bay"));
  return {key,text:parts.join(", ")+".",route,turns,hold,cross,via,bay,assign,until,rw,parking,kind};
}

// Check the taxi segments a clearance actually releases. This includes
// a stopped aircraft waiting for its next crossing and an instruction
// still being read out on a busy frequency. Trajectories here follow
// axis-aligned taxiways. Allow room for the turns and aircraft symbols.
export function sharesRoad(w,traffic,until=w.surfaceRoute?.clearedTo){
  const r=w.surfaceRoute;
  if(!w.northRamp||!r)return false;
  const path=[w.own.p];
  for(let i=r.at;i<until;i++){
    const {bend,stop}=r.legs[i];
    if(bend)path.push(bend);
    path.push(stop);
  }
  for(let i=1;i<traffic.length;i++){
    const a=traffic[i-1],b=traffic[i];
    for(let j=0;j<path.length;j++){
      const c=path[j],d=path[j+1]||c;
      if(["u","v"].every(k=>Math.max(c[k],d[k])>=Math.min(a[k],b[k])-18&&
          Math.min(c[k],d[k])<=Math.max(a[k],b[k])+18))return true;
    }
  }
  return false;
}
export function parkingRoad(f,a){
  if(!a.golf)return [f.exit,...f.visitorPark];
  return [f.golf,...(f.earlyPark??[point(f.golf.u,f.lane),...f.visitorPark.slice(1)])];
}

const banks=new Map();
export function routePhrases(ops){
  if(banks.has(ops.rw))return banks.get(ops.rw);
  const issued=new Map();
  for(const kind of ["out","home","back","tower","towerBack"])for(const bay of kind==="out"?[false,true]:[false]){
    for(const id of optionsFor(ops,kind,bay)){
      const {legs}=traceRoute(ops,id,kind,bay);
      // The first two Bravo legs have separate Tower instructions.
      for(let at=kind==="tower"?2:0;at<legs.length;at++)for(const opts of [{progressive:true},{},{busy:true},{queue:true},{queue:true,busy:true}]){
        const {key,text}=instruction(legs,at,opts);
        if(issued.has(key)&&issued.get(key)!==text)throw Error("Conflicting taxi instructions "+key);
        issued.set(key,text);
      }
    }
  }
  for(const {id} of runwayAxes(ops)){
    issued.set("keep"+id,"hold short of "+limitName(id)+". I’ll call your crossing.");
    issued.set("wait"+id,"hold short of "+limitName(id)+", traffic departing.");
  }
  banks.set(ops.rw,issued);
  return issued;
}
