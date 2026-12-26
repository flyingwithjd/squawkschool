// Optional, unscored practice after a miss or an uncertain answer. Load only
// on request. Closing the sheet returns to the same explanation and scroll.
import { h, shuffle } from "../core/util.js?v=ca0d48736e";
import { parseSrc, pohLocator } from "../core/reading.js?v=ca0d48736e";
import { transfers } from "../../data/transfer.js?v=ca0d48736e";
import { investigations } from "../../data/investigations.js?v=ca0d48736e";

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

function explain(reason, repeat=false) {
  if (repeat) {
    // "What if" questions often depend on an earlier setup. Keep that setup
    // and its reasoning available before asking the learner to vary one thing.
    return h("section",{class:"compare-task"},
      h("span",{class:"label"},"Change one thing · Unscored"),
      h("p",{class:"case-setup"},reason.question),
      h("details",{class:"compare-model"},h("summary",{},"Review the starting point"),h("p",{},reason.why)),
      h("h3",{},reason.change),
      h("details",{class:"compare-model"},h("summary",{},"Compare your answer"),h("p",{},reason.answer),citations(reason.source)));
  }
  const model=h("details",{class:"compare-model"},h("summary",{},"Check reasoning"),h("p",{},reason.why));
  model.append(h("h3",{},reason.change),h("details",{class:"compare-model"},
    h("summary",{},"Compare your answer"),h("p",{},reason.answer),citations(reason.source)));
  return h("section",{class:"compare-task"},h("span",{class:"label"},"Explain it to yourself · Unscored"),
    h("h3",{},reason.question),model);
}

// Offer small, independent lesson experiments in place. No visit, bookmark,
// Flight Lab check or quiz result is recorded when exploring a diagram.
function experiment(dialog,key,item) {
  const lab=Object.values(investigations).find(row=>row.page===key);
  const airfoil=key==="gl3/lift" && item.id!=="gl3-04";
  const type=airfoil?"aoa":key==="gl5/terms"?"arm":lab?"experiment":null;
  if (!type) return;
  const name=airfoil?"Airflow and lift":type==="arm"?"Move one bag":lab.name;
  const demo=h("div",{"data-viz":type,class:"review-diagram"});
  const panel=h("details",{class:"compare-diagram"},h("summary",{},"Explore · "+name),demo);
  let view,loading=false;
  const active=()=>dialog.open && panel.open && panel.isConnected;
  const stop=()=>{view?.destroy?.();view=null;demo.replaceChildren();};
  const watch=new MutationObserver(()=>{if (!dialog.isConnected) dispose();});
  function dispose() { watch.disconnect(); stop(); }
  watch.observe(dialog.parentElement,{childList:true});
  dialog.addEventListener("close",dispose,{once:true});
  panel.ontoggle=async()=>{
    if(!active())return stop();
    if(loading || demo.firstChild)return;
    loading=true;
    demo.append(h("p",{role:"status"},"Opening diagram…"));
    try {
      const mod=await import(`../viz/${type}.js?v=ca0d48736e`);
      if(!active())return;
      demo.replaceChildren();
      view=await mod.mount(demo,{id:lab?.id,exploreOnly:true});
      if(!active())stop();
    } catch {
      if(active())demo.replaceChildren(h("p",{role:"status"},"The diagram couldn’t open. Close and reopen it to try again."));
    } finally { loading=false; }
  };
  return panel;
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

export async function workThrough(dialog,key,item,repeat=false) {
  const body=dialog.querySelector(".study-body");
  const challenge=!repeat && transfers[item.id];
  if(challenge)body.replaceChildren(comparison(challenge,item.src));
  const [unit,sid]=key.split("/");
  const {loadLesson}=await import("./lesson.js?v=ca0d48736e");
  const lesson=await loadLesson(unit);
  if(!dialog.isConnected || !dialog.open)return;
  const page=lesson.sections.find(x=>x.id===sid);
  if(!page)throw new Error("No section for "+key);
  const reason=lesson.reasoning?.[sid];
  dialog.querySelector(".study-head h2").textContent=page.title;
  if(!challenge) {
    body.replaceChildren();
    if(reason)body.append(explain(reason,repeat));
  }
  const diagram=experiment(dialog,key,item);
  if(diagram)body.append(diagram);
  const more=reading(page);
  more.open=!challenge&&!reason;
  body.append(more);
}
