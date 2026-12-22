// Optional, unscored practice after a miss or an uncertain answer. Load only
// on request. Closing the sheet returns to the same explanation and scroll.
import { h, shuffle } from "../core/util.js?v=d1044e3f4b";
import { parseSrc, pohLocator } from "../core/reading.js?v=d1044e3f4b";
import { transfers } from "../../data/transfer.js?v=d1044e3f4b";

function citations(value) {
  const list=h("div",{class:"lesson-refs"});
  for (const row of parseSrc(value || "")) {
    if (row.url) list.append(h("a",{target:"_blank",rel:"noopener",href:row.url,title:row.title},row.chapter+" ↗"));
    else if(row.book==="POH")list.append(h("span",{class:"src"},pohLocator(row.secs)));
  }
  return list.childElementCount ? list : h("p",{class:"src"},value);
}

function comparison([prompt,answer,other,why,source],fallbackSource) {
  const task=h("section",{class:"compare-task"});
  const result=h("div",{class:"compare-feedback","aria-live":"polite"});
  const choices=h("div",{class:"compare-options",role:"group","aria-label":"Choose a response"});
  for (const option of shuffle([answer,other])) {
    const btn=h("button",{type:"button"},h("span",{"aria-hidden":true}),option);
    btn.onclick=()=>{
      if (task.dataset.done) return;
      task.dataset.done="1";
      for (const b of choices.children) {
        const right=b===btn ? option===answer : option!==answer;
        b.setAttribute("aria-disabled","true");
        b.classList.add(right?"right":"other");
        b.firstChild.textContent=right?"✓":b===btn?"×":"";
        b.setAttribute("aria-label",(right?"Correct. ":"")+(b===btn?"Your pick. ":"")+b.lastChild.textContent);
      }
      result.append(h("strong",{},option===answer?"That’s it.":"Look at what changed."),
        h("p",{},why),citations(source || fallbackSource));
      const r=result.getBoundingClientRect(),sheet=task.closest("dialog");
      if(r.top>sheet.getBoundingClientRect().bottom-90)sheet.scrollBy({top:Math.min(140,r.height),behavior:"instant"});
    };
    choices.append(btn);
  }
  task.append(h("span",{class:"label"},"New situation · Unscored"),h("h3",{},prompt),choices,result);
  return task;
}

function explain(reason) {
  const model=h("details",{class:"compare-model"},h("summary",{},"Check reasoning"),h("p",{},reason.why));
  model.append(h("h3",{},reason.change),h("details",{class:"compare-model"},
    h("summary",{},"Compare your answer"),h("p",{},reason.answer),citations(reason.source)));
  return h("section",{class:"compare-task"},h("span",{class:"label"},"Explain it to yourself · Unscored"),
    h("h3",{},reason.question),model);
}

// Reading stays inside this dialog. A route change would lose a quiz in
// progress. Keep external source links independent of the session.
function reading(page) {
  const copy=h("div",{class:"prose"});
  const content=[page.body,page.body2].filter(Boolean).join("") || page.first?.text || "";
  copy.innerHTML=content.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g,"$1");
  for (const a of copy.querySelectorAll("a[href]")) {
    a.target="_blank"; a.rel="noopener";
  }
  return h("details",{class:"compare-reading"},h("summary",{},"Read the lesson section"),copy);
}

export async function workThrough(dialog,key,item) {
  const body=dialog.querySelector(".study-body");
  const challenge=transfers[item.id];
  if(challenge)body.replaceChildren(comparison(challenge,item.src));
  const [unit,sid]=key.split("/");
  const {loadLesson}=await import("./lesson.js?v=d1044e3f4b");
  const lesson=await loadLesson(unit);
  if(!dialog.isConnected || !dialog.open)return;
  const page=lesson.sections.find(x=>x.id===sid);
  if(!page)throw new Error("No section for "+key);
  const reason=lesson.reasoning?.[sid];
  dialog.querySelector(".study-head h2").textContent=page.title;
  if(!challenge) {
    body.replaceChildren();
    if(reason)body.append(explain(reason));
  }
  const more=reading(page);
  more.open=!challenge&&!reason;
  body.append(more);
}
