// Optional, unscored practice after a miss or an uncertain answer. Load only
// on request. Closing the sheet returns to the same explanation and scroll.
import { h, shuffle, loadPart } from "../core/util.js?v=026efb1c50";
import { citationLinks, pohLocator } from "../core/publications.js?v=026efb1c50";
import { lookupTable } from "../viz/lookup-table.js?v=026efb1c50";
import { mathIndex } from "../../data/math-index.js?v=026efb1c50";
import { reviewSkill, reviewRunways } from "../../data/math-review.js?v=026efb1c50";
import { icon } from "./study-tools.js?v=026efb1c50";
import { revealStudyPanel } from "./studyhelp.js?v=026efb1c50";
import { mathPractice } from "./math-practice.js?v=026efb1c50";
import { loadPractice, loadLesson } from "./lesson-content.js?v=026efb1c50";
import { pagesOf } from "../core/flow.js?v=026efb1c50";
import { answerEntry, revealAnswer } from "../core/answer-entry.js?v=026efb1c50";
import { runwayFields } from "../core/runway-math.js?v=026efb1c50";

function summary(symbol,title) {
  const el=h("summary",{});
  el.innerHTML=icon(symbol);
  el.append(h("span",{},title));
  return el;
}

function citations(value) {
  const list=h("div",{class:"lesson-refs"});
  for (const row of citationLinks(value || "")) {
    if (row.url) list.append(h("a",{target:"_blank",rel:"noopener",href:row.url,title:row.title},row.chapter+" ↗"));
    else if(row.book==="POH")list.append(h("span",{class:"src"},pohLocator(row.secs)));
  }
  return list.childElementCount ? list : h("p",{class:"src"},value);
}

function situation([prompt,answer,source],fallbackSource,table) {
  const model=h("details",{class:"compare-model"},h("summary",{},"Compare your answer"),
    h("p",{},answer),citations(source || fallbackSource));
  model.ontoggle=()=>revealStudyPanel(model);
  return h("section",{class:"compare-task"},
    h("span",{class:"label"},"New situation · Unscored"),h("h3",{},prompt),table && lookupTable(table),model);
}

function comparison([prompt,answer,other,why,source],fallbackSource,fields) {
  const task=h("section",{class:"compare-task"});
  const result=h("div",{class:"compare-feedback","aria-live":"polite"});
  const input=typeof fields==="string"?runwayFields(fields):fields;
  task.append(h("span",{class:"label"},"New situation · Unscored"),h("h3",{},prompt));
  function feedback(correct,matches) {
    const lead = matches ? (correct?"Correct · ":"Answer · ")+answer :
      correct?"That’s it.":"Look at what changed.";
    result.append(h("strong",{},lead));
    if (!correct && matches?.some(Boolean)) {
      const parts=right=>input.filter((_,i)=>matches[i]===right)
        .map(f=>f.label.split(" (")[0].toLowerCase()).join(" and ");
      result.append(h("p",{},"You got the "+parts(true)+" right. Check the "+parts(false)+"."));
    }
    result.append(h("p",{},why),citations(source || fallbackSource));
    if (matches) {
      // The numeric controls lock once checked. Give the next Tab a useful
      // starting point and keep the feedback in the same scroll container.
      result.tabIndex=-1;
      result.focus({preventScroll:true});
      revealAnswer(result);
      return;
    }
    const r=result.getBoundingClientRect(), sheet=task.closest("dialog");
    if (r.top>sheet.getBoundingClientRect().bottom-100)
      sheet.scrollBy({top:r.top-sheet.getBoundingClientRect().bottom+Math.min(r.height+18,200),behavior:"instant"});
  }
  if (input) {
    task.append(answerEntry(input,matches=>feedback(matches.every(Boolean),matches)),result);
    return task;
  }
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
      feedback(option===answer);
    };
    choices.append(btn);
  }
  task.append(choices,result);
  return task;
}

// Only offer a diagram that teaches this particular question. Leave the
// drawing and its data out of the quiz until the student opens the panel.
export function experiment(dialog,[key,type,label,,options]) {
  // The lesson may use a different load, time or weather report from
  // the fresh practice above. Keep its context with the drawing.
  const heading=summary("pointer",[h("small",{class:"label"},"Lesson example"),label]);
  const panel=h("details",{class:"compare-diagram"},heading);
  let view,visual;
  function stop() {
    view?.destroy?.();
    view=null;
    visual?.remove();
    visual=null;
  }
  const watch=new MutationObserver(()=>{if (!dialog.isConnected) dispose();});
  function dispose() { watch.disconnect(); stop(); }
  watch.observe(dialog.parentElement,{childList:true});
  dialog.addEventListener("close",dispose,{once:true});
  async function show() {
    if (!dialog.open || !panel.isConnected || !panel.open) return stop();
    if (visual) return;
    const host=visual=h("div",{class:"page-visual review-diagram","aria-busy":"true","data-panel":type},
      h("p",{role:"status"},"Opening diagram…"));
    const active=()=>visual===host && host.isConnected && dialog.open && panel.open;
    panel.append(host);
    try {
      const {previewVisual}=await loadPart(import.meta.url,"./lesson-visual.js");
      if (!active()) return;
      host.replaceChildren();
      const drawing=await previewVisual(host,key,type,options);
      if (active()) view=drawing;
      else drawing?.destroy?.();
    } catch {
      if (!active()) return;
      const retry=h("button",{type:"button",class:"btn"},"Retry diagram");
      retry.onclick=()=>{
        panel.querySelector("summary").focus({preventScroll:true});
        stop();
        show();
      };
      host.replaceChildren(h("p",{role:"status"},"The diagram couldn’t open."),retry);
    } finally {
      host.removeAttribute("aria-busy");
      if (active()) revealStudyPanel(panel);
    }
  }
  panel.ontoggle=show;
  return panel;
}

// Reading stays inside this dialog. A route change would lose a quiz in
// progress. Keep external source links independent of the session.
function reading(unit,sid) {
  const copy=h("div",{class:"prose"});
  const panel=h("details",{class:"compare-reading"},summary("book","Read the lesson section"),copy);
  let started=false;
  panel.ontoggle=async()=>{
    if(!panel.open)return;
    if(started)return revealStudyPanel(panel);
    started=true;
    copy.replaceChildren(h("p",{role:"status"},"Opening the lesson…"));
    try {
      const lesson=await loadLesson(unit);
      if(!panel.isConnected)return;
      const page=lesson.sections.find(x=>x.id===sid);
      if(!page)throw new Error("Unknown section.");
      const lead=page.first?.text ? "<p>"+page.first.text+"</p>" : "";
      const content=[lead,page.body,page.body2].filter(Boolean).join("");
      copy.innerHTML=content.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g,"$1");
      for (const a of copy.querySelectorAll("a[href]")) {
        a.target="_blank"; a.rel="noopener";
      }
    } catch {
      started=false;
      copy.replaceChildren(h("p",{role:"status"},"Couldn’t load the reading. Close this section and reopen it to try again."));
    }
    revealStudyPanel(panel);
  };
  return panel;
}

export async function workThrough(dialog,key,item,repeat=false,reread=false) {
  const body=dialog.querySelector(".study-body");
  const [unit,sid]=key.split("/");
  const section=pagesOf(unit).find(p=>p.id===sid);
  if(!section)throw new Error("No section for "+key);
  const skill=reviewSkill(item.id);
  const math=skill && mathIndex.find(t=>t.id===skill);
  // Bank lesson and reading location can differ. Load only the activity
  // for this bank lesson, and fetch the reading only when expanded.
  const group=await loadPractice(item.lesson, item.id).catch(error=>{
    if(!math)throw error;
    return null; // The mental math practice still works independently.
  });
  if(!dialog.isConnected || !dialog.open)return;
  const challenge=!repeat && group?.comparisons[item.id];
  const follow=group?.situations[item.id];
  const title=dialog.querySelector(".study-head h2");
  title.textContent=math&&!challenge?math.title:section.title;
  body.replaceChildren();
  if(challenge){
    body.append(comparison(challenge,item.src,group.entries[item.id]));
    if(math)body.append(mathPractice([math],true,summary("math","Try another calculation")));
  } else if(!math && follow) {
    body.append(situation(follow,item.src,group.tables?.[item.id] || item.table));
  }
  const practice=math&&!challenge?h("div",{class:"math-box"},h("p",{role:"status"},"Opening practice…")):null;
  if(practice)body.append(practice);
  const more=reading(unit,sid);
  more.open=reread || body.childElementCount===0;
  const diagram=group?.diagrams.find(row=>row[3].includes(item.id));
  if(diagram)body.append(experiment(dialog,diagram));
  if(reread)body.prepend(more); else body.append(more);
  if(practice){
    try {
      const {mountMath}=await loadPart(import.meta.url,"./mental-math.js");
      if(!dialog.isConnected || !dialog.open || !practice.isConnected)return;
      practice.replaceChildren();
      mountMath(practice,[math],{review:true,omitRunway:reviewRunways[item.id]});
    } catch {
      if(!practice.isConnected)return;
      title.textContent=section.title;
      practice.replaceWith(h("p",{role:"status"},"The calculation couldn’t open. The lesson is still available here."));
      more.open=true;
    }
  }
}
