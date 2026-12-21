import { ready } from "../core/transfer.js?v=c7741bf882";

export function labNav(active) {
  const links = [["local","Local flight",""],["checks","Skill checks","/checks"]];
  return `<div class="lab-top"><h1>Flight Lab</h1>
    <nav class="lab-tabs" aria-label="Flight Lab">${links.map(([key,title,path])=>
      `<a href="#/flight${path}"${active===key?' aria-current="page"':""}>${title}${key==="checks"?countBadge():""}</a>`
    ).join("")}</nav></div>`;
}
export function countBadge() {
  const n=ready().length;
  return `<span class="lab-due"${n?` aria-label="${n} due"`:" hidden"}>${n}</span>`;
}
