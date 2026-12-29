import { tripQueue } from "../core/trips/progress.js?v=f818a7bc6f";
import { ready } from "../core/transfer.js?v=f818a7bc6f";

export function labNav(active) {
  const links = [["local","Local flight",""],["trips","Trips","/trips"],["checks","Skill checks","/checks"]];
  return `<div class="lab-top"><h1>Flight Lab</h1>
    <nav class="lab-tabs" aria-label="Flight Lab">${links.map(([key,title,path])=>
      `<a href="/flight${path}"${active===key?' aria-current="page"':""}>${title}${key==="checks"?countBadge():key==="trips"?countBadge(true):""}</a>`
    ).join("")}</nav></div>`;
}
export function countBadge(trips=false) {
  const n=trips ? tripQueue().due.length : ready().length;
  return `<span class="lab-due${trips?" lab-trips-due":""}"${n?` aria-label="${n} due"`:" hidden"}>${n}</span>`;
}
