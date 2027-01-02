import { lessonNumber } from "../core/names.js?v=c2f8d58401";
// The learner can record what was covered and keep one clear action per
// entry. The same stable course keys are used for plans, page notes and links.
import { h, toast } from "../core/util.js?v=c2f8d58401";
import { pagesOf, pageBlind } from "../core/flow.js?v=c2f8d58401";
import { entries, entryTarget, removeEntry, setEntry, today } from "../core/study.js?v=c2f8d58401";
import { LESSONS, ORDER } from "../../data/catalog.js?v=c2f8d58401";
import { STAGES } from "../../data/course.js?v=c2f8d58401";
import { icon } from "./study-tools.js?v=c2f8d58401";

function editor(host, trigger, done, entry = {}) {
  const date = h("input",{type:"date",value:entry.date || today(), required:true, min:"1900-01-01", max:"9999-12-31"});
  const next = h("textarea",{rows:2,maxlength:600,placeholder:"A topic to review or homework from your instructor…"});
  const covered = h("textarea",{rows:2,maxlength:1200,placeholder:"Maneuvers, feedback or questions from this session…"});
  next.value = entry.next || "";
  covered.value = entry.covered || "";
  const [id,sid] = entryTarget(entry.key)?.key.split("/") || [];
  const unit = h("select",{}, h("option",{value:""},"No linked lesson"));
  for (const s of STAGES) {
    const group = h("optgroup",{label:s.title});
    for (const id of ORDER) {
      const l = LESSONS[id];
      if (l.stage === s.n) group.append(h("option",{value:id},lessonNumber(id) + ". " + l.title));
    }
    unit.append(group);
  }
  const page = h("select",{});
  const pageField = h("label",{},"Page",page);
  const sync = () => {
    pageField.hidden = !unit.value;
    page.replaceChildren(h("option",{value:""},"Whole lesson"));
    if (unit.value) pagesOf(unit.value).forEach(({id,title,label},i) =>
      page.append(h("option",{value:id},(i+1) + " · " + (title || label))));
  };
  unit.value = id || "";
  unit.onchange = sync;
  sync();
  page.value = sid || "";
  const close = h("button",{type:"button",class:"note-close","aria-label":"Cancel"});
  close.innerHTML = icon("close");
  const cancel = h("button",{type:"button",class:"btn ghost"},"Cancel");
  const form = h("form",{},
    h("div",{class:"pn-heading"},h("span",{class:"label"},"My plan"),close),
    h("h2",{id:"plan-name"},entry.id ? "Edit entry" : "Add a training note"),
    h("label",{},"Next to practice",next),
    h("label",{},"Link a lesson",unit),pageField,
    h("label",{},"What we covered",covered),
    h("label",{class:"plan-date"},"Date",date),
    h("div",{class:"btns"},cancel,h("button",{type:"submit",class:"btn pri"},"Save to plan")));
  const dialog = h("dialog",{class:"page-notes plan-editor","aria-labelledby":"plan-name"},form);
  close.onclick = cancel.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  next.oninput = covered.oninput = () => next.setCustomValidity("");
  form.onsubmit = event => {
    event.preventDefault();
    if (!next.value.trim() && !covered.value.trim()) {
      next.setCustomValidity("Add something to practice or a note about what you covered.");
      return next.reportValidity();
    }
    const key = [unit.value,page.value].filter(Boolean).join("/");
    const task = next.value.trim();
    setEntry({id:entry.id,key,date:date.value,covered:covered.value.trim(),next:task,
      done:task === entry.next ? entry.done : false});
    dialog.close();
    done();
    toast("Training note saved");
  };
  host.append(dialog);
  trigger.focus({preventScroll:true});
  dialog.showModal();
  next.focus({preventScroll:true});
}

// Open the same editor from the debrief that prompted the goal. The
// student can narrow it to a page or link a different lesson.
export function lessonPlan(id) {
  const action = h("button",{type:"button",class:"btn","aria-haspopup":"dialog"},"Add to plan");
  const notes = h("a",{href:"/notebook"},"My study notes →");
  const box = h("div",{class:"lesson-plan"}, action, notes);
  action.onclick = () => editor(box,action,()=>notes.focus({preventScroll:true}),{key:id});
  return box;
}

// Review prompts are starter text for a new entry. Only an explicit save
// writes to the plan. Never replace a learner's own words for that page.
export function practiceGoals(goals, open = false) {
  const options = goals.map(([key, label, next]) => ({
    key, label, next, page:entryTarget(key), misses:pageBlind(...key.split("/"))
  })).filter(g => g.page);
  if (!options.length) return null;
  options.sort((a,b) => b.misses - a.misses);
  const box = h("details",{class:"check-pages practice-goals", open},
    h("summary",{},"Choose a practice goal"));
  const list = h("div",{class:"goal-picks",role:"group","aria-label":"Practice goals"});
  const goal = h("p",{"aria-live":"polite"});
  const jump = h("a");
  const choose = h("button",{type:"button",class:"btn","aria-haspopup":"dialog"});
  const saved = h("a",{href:"/notebook"},"View my plan →");
  const render = selected => {
    const {key, next, page, misses} = selected;
    [...list.children].forEach((btn,i) => btn.setAttribute("aria-pressed",String(options[i] === selected)));
    goal.textContent = next;
    jump.textContent = (misses ? "Blind spot · " : "") + page.code + " · " + page.title + "\u00a0→";
    jump.href = page.href;
    const added = entries().some(e => e.key === key && e.next && !e.done);
    saved.hidden = !added;
    choose.textContent = added ? "Add another goal" : "Edit and save";
    choose.onclick = () => editor(box,choose,() => {
      render(selected);
      const focus = saved.hidden ? choose : saved;
      focus.focus({preventScroll:true});
    }, { key, next });
  };
  for (const option of options) list.append(h("button",{
    type:"button",onclick:()=>render(option)
  },option.label));
  box.append(list,goal,jump,h("div",{class:"lesson-plan"},choose,saved));
  render(options[0]);
  return box;
}

export function studyPlan() {
  const box = h("section",{class:"training-plan","aria-label":"My plan"});
  const records = h("div",{class:"plan-records"});
  const add = h("button",{class:"btn",type:"button","aria-haspopup":"dialog"},"+ Add entry");
  const heading = h("div",{class:"book-heading"},h("h2",{class:"note-heading"},"My plan"),add);
  box.append(heading,records);
  let undo;
  function draw() {
    const data = entries();
    const active = data.filter(e => e.next && !e.done);
    const past = data.filter(e => !e.next || e.done).sort((a,b) => b.date.localeCompare(a.date));
    const wasOpen = records.querySelector(".plan-history")?.open;
    records.replaceChildren();
    if (!active.length) records.append(h("p",{class:"dim"},
      data.length ? "You’re caught up. Add your next goal after a flight or lesson." :
        "Jot down what you covered and what to practice next. Add a page from any lesson using Notes."));
    const history = h("details",{class:"plan-history check-pages",open:wasOpen},
      h("summary",{},"Past sessions and completed work · " + past.length));
    const focus = id => {
      const row = Array.from(records.querySelectorAll(".plan-entry")).find(el => el.dataset.key === id);
      if (row && row.parentElement === history) history.open = true;
      (row?.querySelector(".plan-edit") || add).focus({preventScroll:true});
    };
    function item(entry) {
      const target = entryTarget(entry.key);
      const edit = h("button",{type:"button",class:"plan-edit","aria-haspopup":"dialog"},"Edit");
      edit.onclick = () => editor(box,edit,()=>{draw(); focus(entry.id);},entry);
      const remove = h("button",{type:"button"},"Remove");
      remove.onclick = () => {
        undo = entry;
        removeEntry(entry.id);
        draw();
        records.querySelector(".undo-remove").focus({preventScroll:true});
      };
      const head = h("div",{class:"plan-bar"},h("time",{dateTime:entry.date},
        new Date(entry.date + "T12:00:00").toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"})),edit,remove);
      const row = h("article",{class:"plan-entry","data-key":entry.id},head);
      if (entry.next) {
        const done = h("input",{type:"checkbox",checked:entry.done});
        done.onchange = () => {
          setEntry({...entry,done:done.checked});
          draw();
          focus(entry.id);
          toast(done.checked ? "Practice complete" : "Back on your plan");
        };
        row.append(h("label",{class:"plan-task"},done,h("span",{},entry.next)));
      }
      if (target) {
        const title = target.number && entry.next.includes(target.title) ? "Page " + target.number : target.title;
        row.append(h("a",{href:target.href},target.code + " · " + title + " →"));
      }
      if (entry.covered) row.append(h("p",{},h("strong",{},"Covered "),entry.covered));
      return row;
    }
    if (undo) {
      const restore = h("button",{type:"button",class:"undo-remove"},"Undo");
      restore.onclick = () => {
        const entry = undo;
        setEntry(entry);
        undo = null;
        draw();
        focus(entry.id);
      };
      records.append(h("div",{class:"plan-bar",role:"status"},"Entry removed",restore));
    }
    active.forEach(e => records.append(item(e)));
    if (past.length) {
      past.forEach(e => history.append(item(e)));
      records.append(history);
    }
  }
  add.onclick = () => editor(box,add,draw);
  draw();
  return box;
}
