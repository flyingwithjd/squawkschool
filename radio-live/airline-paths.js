import {point,curve} from "../radio/js/frequency-motion.js?v=0a1d61a406";
import {ends} from "./runways.js?v=0a1d61a406";
import {coordinates} from "./pavement.js?v=0a1d61a406";
import {libertyEnds,libertyStrips} from "./fields.js?v=0a1d61a406";
import {reciprocal} from "./airline-lines.js?v=0a1d61a406";

// All coordinates in this table are on the fixed airport chart. The
// terminal leads join the same painted parallel as the corresponding
// departure end. No scheduled trip cuts across an intersecting runway.
const terminal={
  "32L":[[189,-96],[189,-132]],
  "14R":[[-412,-96],[-412,-132]],
  "32R":[[249,-285],[249,-318]],
  "14L":[[-412,-285],[-412,-315]],
  "5L":[[-274,-10],[-314,-10]],
  "5R":[[-150,-10],[-186,-10]],
  "23R":[[-274,-362],[-311,-362]],
  "23L":[[-150,-362],[-186,-362]]
};
export function terminalEnds(field){
  if(!field.tower)return [];
  const l=field.metro?ends.KSQX:ends.KSQM;
  return l.map(({rw})=>{
    let join,gate,hold,axis,center,at;
    if(field.metro){
      [join,gate]=terminal[rw].map(q=>point(...q));
      const [p,h]=coordinates[rw];
      hold=point(...h);axis=p[0]?"u":"v";center=point(...p);at=center[axis];
    }else{
      const strip=libertyStrips.find(k=>k.ends.includes(rw));
      const west=rw.startsWith("14");
      join=point(west?-79:80,strip.lane);
      gate=point(join.u,join.v+strip.side*39);
      hold=libertyEnds[rw].hold;axis="v";at=strip.center;center=point(0,at);
    }
    const turn={...hold,[axis]:join[axis]},line={...hold,[axis]:at};
    const dir=Math.sign(hold[axis]-at);
    // Leave space for the nose of a transport when holding short.
    const limit={...hold,[axis]:at+(field.metro?45:41)*dir};
    return {rw,join,gate,hold:limit,turn,line,axis,dir,center};
  });
}
export function airlinePath(w,rw){
  const chart=terminalEnds(w.field);
  const from=chart.find(p=>p.rw===rw),to=chart.find(p=>p.rw===reciprocal(w.field.id,rw).rw);
  const f=w.frame,map=f.fromChart;
  const vector={u:to.line.u-from.line.u,v:to.line.v-from.line.v};
  const along=from.axis==="v"?"u":"v",sign=Math.sign(vector[along]);
  const center=(d=0,ft=0)=>map({...from.center,[along]:from.center[along]+d*sign,ft});
  const run=near=>map(near.line);
  const start=run(from).u;
  const end=run(to).u;
  const strip=w.field.metro?from.axis==="u"?301:309:250;
  const taxiOut=[from.gate,from.join,from.turn,from.hold].map(map);
  const taxiIn=[to.hold,to.turn,to.join,to.gate].map(map);
  const taxiHeading=(p,q)=>(Math.atan2(q.u-p.u,p.v-q.v)*180/Math.PI+f.angle+360)%360;
  return {
    from,to,rw,start,end,center,strip,
    hdg:parseInt(rw)*10,stand:{...taxiOut[0],hdg:taxiHeading(taxiOut[0],taxiOut[1])},
    taxiOut,taxiIn,exit:run(to),line:run(from),
    duration:(path,speed)=>Math.max(6,curve(path).length/speed),
    entry:[run(from),center(-start+20)]
  };
}
