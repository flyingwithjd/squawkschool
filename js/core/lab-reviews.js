// One small view of the practical work the student actually tried. Reading
// these indexes must never load a chart, start a trip, or reschedule a check.
import { investigations } from "../../data/investigations.js?v=1b8537ec57";
import { history, ready } from "./transfer.js?v=1b8537ec57";
import { trips, tripInfo } from "./trips/catalog.js?v=1b8537ec57";
import { tripQueue, tripStatus } from "./trips/progress.js?v=1b8537ec57";
import { S } from "./store.js?v=1b8537ec57";

export const skillLink = id => "#/flight/checks/" + id;
// Starting a due flight is explicit. Plain trip links keep the old debrief.
export const tripLink = t => "#/flight/trips/" + t.id + (t.ready && t.done ? "/review" : "");

export function labReviews(now=Date.now(),state=S()) {
  const studied=Object.values(investigations).flatMap(i=>{
    const h=history(i.id,state);
    return h?[{...i,...h,href:skillLink(i.id),kind:"skill"}]:[];
  });
  const checks=ready(now,state).map(id=>studied.find(i=>i.id===id));
  const {due,active}=tripQueue(now,state);
  const flight=t=>({...t,kind:"trip",href:tripLink(t),name:tripInfo(t.id).title});
  const pending=trips.flatMap(({id})=>{
    const t=tripStatus(id,state,now);
    return t?.due>now?[flight({id,...t})]:[];
  });
  const next=[...studied.filter(r=>r.due>now),...pending].sort((a,b)=>a.due-b.due);
  const gaps=studied.filter(r=>!r.stage)
    .sort((a,b)=>Number(a.correct)-Number(b.correct)||a.due-b.due);
  return {checks,trips:due.map(flight),next,gaps,
    active:active.filter(t=>!t.ready).map(flight),
    confirmed:studied.filter(r=>r.stage>=2).length};
}
