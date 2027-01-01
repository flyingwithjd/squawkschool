// Summit's parked visitors start at the apron they taxied to after
// landing. Join the student route on its first shared taxiway. At the
// Papa apron Lima runs outside both 14/32 thresholds, so those two
// departures can reach Romeo or Zulu without a runway crossing.
import {traceRoute,instruction,limitName} from "./ground-routes.js?v=6e8716c287";
import {ends,taxiName} from "./runways.js?v=6e8716c287";

const departures={
  "14L":["EDK","back","D"],"14R":["BK","back","B"],
  "5L":["ACLR","out","L"],"5R":["NR","back","N"],
  "23R":["ACLZ","out","L"],"23L":["NZ","back","N"]
};

function plan(ops){
  const selected=departures[ops?.rw];
  // Liberty uses the same 14 designators, with different taxiways.
  if(!selected||!ends.KSQX.some(o=>o.rw===ops.rw&&o.off===ops.off))return null;
  const [id,kind,first]=selected;
  const {legs}=traceRoute(ops,id,kind);
  const route=[];
  let at=legs.findIndex(l=>l.letter===first);
  if(at<0)return null;
  while(at<legs.length){
    const order=instruction(legs,at);
    const section=legs.slice(at,order.until);
    const via=section.map(l=>taxiName[l.letter]);
    const limit=order.hold,cross=order.cross||null;
    // From the apron there is no turn from a runway exit. Once
    // stopped at a crossing, use the existing instruction verbatim.
    const key=cross?order.key:"stand"+ops.rw;
    const text=cross?order.text:
      limitName(ops.rw)+", taxi via "+via.join(", ")+", hold short of "+limitName(limit)+".";
    const points=section.slice(1).map(l=>l.bend).filter(Boolean);
    points.push(section.at(-1).stop);
    route.push({points,clearance:{text,key,via,limit,cross}});
    at=order.until;
  }
  return route;
}

export function visitorInstructions(ops){
  return plan(ops)?.map(l=>l.clearance)??null;
}

export function visitorRoute(w,stand=w.frame.visitorPark.at(-1)){
  const {field,frame}=w;
  if(field.id!=="KSQX"||!stand||stand.ft!==0)return null;
  const apron=frame.visitorPark,parked=apron.at(-1);
  if(!(Math.hypot(stand.u-parked.u,stand.v-parked.v)<=.01))return null;
  const legs=plan(field.ops);
  if(!legs)return null;
  return legs.map(leg=>{
    const {via,limit,cross}=leg.clearance,points=leg.points.map(frame.fromChart);
    if(!cross)points.unshift(apron.at(-2));
    if(limit===field.rw)points[points.length-1]=frame.hold;
    return {points,via,limit,cross};
  });
}
