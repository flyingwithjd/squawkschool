import { S } from "../core/store.js?v=026efb1c50";
import { h, toast, loadPart } from "../core/util.js?v=026efb1c50";
import { navigate } from "../core/route.js?v=026efb1c50";
import { pageInfo, editPage, upcoming, setEntry, today } from "../core/study.js?v=026efb1c50";

const paths = {
  math: "M3 7h7M6.5 3.5v7M14 7h7M4 14l5 5m-5 0 5-5M14 15h7m-7 4h7",
  book: "M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14",
  pointer:"M9 9l11 5-5 1-1 5L9 9ZM5 5l1 1m-3 5h2m6-8v2M5 17l2-2M15 7l2-2",
  check:"m7.5 12 3 3 6-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  note:"M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M10 11l8.5-8.5a2.12 2.12 0 0 1 3 3L13 14l-4 1 1-4ZM17 4l3 3",
  bookmark:"M5.5 21V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.5 5.5 21Z",
  link:"M10 13a5 5 0 0 0 7.6.4l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.6-.4l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  plus:"M5 12h14M12 5v14",
  close:"M6 6l12 12M18 6 6 18",
  list:"M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1",
  return:"M4 9h11a6 6 0 0 1 0 12h-4M9 4 4 9l5 5",
  next:"M4 12h16m-7-7 7 7-7 7",
  prev:"M20 12H4m7-7-7 7 7 7",
  search:"M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  history:"M3 4v6h6M3 10a9 9 0 1 1 2.5 8.5M12 7v5l3.5 2",
  up:"M12 20V4m-7 7 7-7 7 7"
};
export function icon(name) {
  return `<svg class="study-icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
export function copyPageLink(key, container, type="lesson") {
  const url = new URL("/"+type+"/" + key, location.href).href;
  const fallback = () => {
    if (!container.isConnected) return;
    let field = container.querySelector(".manual-link");
    if (!field) {
      field = h("input",{class:"manual-link", type:"text", readonly:true, "aria-label":"Copy this lesson link"});
      container.append(field);
    }
    field.value = url;
    field.focus();
    field.select();
  };
  if (!navigator.clipboard?.writeText) return fallback();
  navigator.clipboard.writeText(url).then(()=>toast("Page link copied"),fallback);
}

export function pageTools(key, currentPane) {
  const page = pageInfo(key);
  const mark = h("button",{type:"button",class:"save-page"});
  mark.innerHTML = icon("bookmark");
  const notes = h("button",{type:"button",class:"page-note",title:"Page notes and link",
    "aria-label":"Page notes and link","aria-haspopup":"dialog"});
  notes.innerHTML = icon("note") + "<span>Notes</span>";
  const lookup = h("button",{type:"button",class:"lesson-lookup", title:"Search the course",
    "aria-label":"Search the course","aria-haspopup":"dialog"});
  lookup.innerHTML = icon("search");
  lookup.onclick = async () => {
    if (lookup.disabled) return;
    lookup.disabled = true;
    try {
      const {openLookup} = await loadPart(import.meta.url,"./lookup.js");
      if (lookup.isConnected) openLookup(el.closest(".reader") || el,lookup);
    } catch { toast("Search didn’t open. Try again or use Course."); }
    finally { lookup.disabled=false; }
  };
  const el = h("div",{class:"page-tools"}, lookup, mark, notes);
  function show() {
    const data = S().savedPages?.[key];
    const saved = !!data?.saved;
    mark.setAttribute("aria-pressed",String(saved));
    mark.title = saved ? "Remove bookmark" : "Bookmark this page";
    mark.setAttribute("aria-label",mark.title);
    notes.classList.toggle("has-note", !!data?.note);
  }
  mark.onclick = () => {
    const saved = !S().savedPages?.[key]?.saved;
    editPage(key, {saved});
    show();
    toast(saved ? "Bookmarked in My study notes" : "Bookmark removed");
  };
  let open;
  notes.onclick = () => {
    const field = h("textarea",{rows:4,maxlength:1600,placeholder:"Something to remember or ask your instructor…","aria-label":"Page note"});
    field.value = S().savedPages?.[key]?.note || "";
    field.oninput = () => {
      editPage(key,{note:field.value.trim() ? field.value : ""});
      show();
    };
    const close = h("button",{type:"button",class:"note-close","aria-label":"Close notes",onclick:()=>dialog.close()});
    close.innerHTML = icon("close");
    const copy = h("button",{class:"btn",type:"button",onclick:()=>{
      const n=currentPane?.();
      copyPageLink(key+(n?"/view/"+n:""), dialog);
    }});
    copy.innerHTML = icon("link") + "Copy link";
    copy.title = "Copy page link";
    const inPlan = () => upcoming().some(e => e.key === key);
    const plan = h("button",{class:"btn plan-this",type:"button"},inPlan() ? "View plan" : "Add to plan");
    plan.onclick = () => {
      if (inPlan()) { dialog.close(); navigate("/notebook"); return; }
      setEntry({date:today(),key,covered:"",next:"Review “" + page.title + "”"});
      plan.textContent = "View plan";
      dialog.querySelector(".pn-meta small").textContent = "Added to your plan";
    };
    const dialog = h("dialog",{class:"page-notes","aria-labelledby":"pn-title"},
      h("div",{class:"pn-heading"}, h("span",{class:"label"}, page.code + " · Page note"),close),
      h("h2",{id:"pn-title"},page.title), field,
      h("div",{class:"pn-meta"},h("small",{"role":"status"},"Saves in this browser"),h("a",{href:"/notebook"},"My study notes →")),
      h("div",{class:"btns"},copy,plan,h("button",{type:"button",class:"btn pri",onclick:()=>dialog.close()},"Done")));
    open = dialog;
    dialog.onclose = () => { dialog.remove(); if (open === dialog) open = null; };
    dialog.onclick = e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    };
    document.body.append(dialog);
    // Safari leaves clicked buttons unfocused. Give the native dialog a
    // return target for Escape, Done and backdrop dismissal.
    notes.focus({preventScroll:true});
    dialog.showModal();
    field.focus({preventScroll:true});
  };
  show();
  return {el,destroy() { open?.remove(); el.remove(); }};
}

// At wide widths this outline stays beside the reading. It uses the same
// order and saved status as the compact, keyboard-accessible Contents menu.
export function lessonOutline(header, lesson, go) {
  const nav = h("nav",{class:"lesson-outline","aria-label":"Lesson outline"});
  const meter = h("i");
  const status = h("span",{class:"outline-status"});
  const list = h("ol",{class:"outline-list"});
  header.prepend(h("span",{class:"outline-stage"},lesson.stage === 4 ? "Review" : "Stage " + lesson.stage));
  nav.append(h("div",{class:"outline-stat"},status,h("div",{class:"meter"},meter)),list);
  header.append(nav);
  list.onclick = e => {
    const row = e.target.closest("button");
    if (!row) return;
    if (row.hasAttribute("aria-current")) {
      document.querySelector(".reader .sec")?.focus({preventScroll:true});
      window.scrollTo({top:0, behavior:"instant"});
    } else go(+row.dataset.i);
  };
  function edges() {
    list.toggleAttribute("data-above",list.scrollTop > 1);
    list.toggleAttribute("data-below",list.scrollTop + list.clientHeight < list.scrollHeight - 1);
  }
  list.addEventListener("scroll",edges,{passive:true});
  function revealCurrent() {
    const active = list.querySelector("[aria-current]");
    if (!active || !list.clientHeight) return;
    const y = active.offsetTop;
    const bottom = y + active.offsetHeight;
    if (y < list.scrollTop + 16 || bottom > list.scrollTop + list.clientHeight - 16) {
      let first = active.parentElement;
      while (first.previousElementSibling && y - first.previousElementSibling.offsetTop < list.clientHeight * .4) {
        first = first.previousElementSibling;
      }
      list.scrollTop = Math.max(0,first.offsetTop - 12);
    }
    edges();
  }
  const observer = new ResizeObserver(revealCurrent);
  observer.observe(list);
  function update(rows,read,total) {
    status.textContent = read + " of " + total + " pages read";
    meter.style.width = (100 * read / total) + "%";
    const y = list.scrollTop;
    list.replaceChildren();
    for (const r of rows) {
      const b = h("button", {type:"button", "data-i":r.i, "aria-current":r.on ? "step" : null,
        class:r.cls, "aria-label":[/\d/.test(r.ic) ? r.ic + " " + r.t : r.t,r.st,r.tag].filter(Boolean).join(" · ")},
        h("span",{class:"outline-marker","aria-hidden":true},r.ic)," ",h("span",{},r.t));
      if (r.check && !r.on && r.st === "Skipped") b.firstChild.textContent = "–";
      if (r.tag) b.append(h("span",{class:"outline-alert",title:r.tag},"•"));
      list.append(h("li",{},r.group ? h("span",{class:"outline-group"},r.group) : null,b));
    }
    list.scrollTop = y;
    revealCurrent();
  }
  return {update,destroy(){observer.disconnect();}};
}

// The walkaround and component explorer each have several drawings per view. Keep the question, debrief and shared link with the
// drawing, even after Next or a selection on the aircraft.
export function followInspection(view, cases, questions, sync) {
  const defaults=cases.map(item=>item?.inspection||item);
  if(!defaults.some(item=>item?.initialFinding))return;
  view.addEventListener("inspection-change",({detail:{pane,key}})=>{
    const base=defaults[pane];
    if(!base?.initialFinding)return;
    const focus=Object.hasOwn(base.topics,key)?key:undefined;
    if((cases[pane].focus||base.initialFinding)===(focus||base.initialFinding))return;
    const item=focus?{...base.topics[focus],focus}:base;
    cases[pane]=item;
    questions[pane].textContent=item.question;
    if(Number(view.dataset.pane||1)===pane+1)sync(true);
  });
}
