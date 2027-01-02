import { prepareExplanation, explanationFor, matchesMistake } from "../core/choice-explanation.js?v=026efb1c50";
import { sourceDetails as sources } from "../core/publications.js?v=026efb1c50";
import { lookupTable } from "../viz/lookup-table.js?v=026efb1c50";
import { allLabel, practiceButton } from "./practice.js?v=026efb1c50";
import { studyInfo } from "./studyhelp.js?v=026efb1c50";
// The practice engine UI: multiple choice and ordered sequences, each followed by a one-tap confidence rating; learn/review/exam modes.
import { h, esc, shuffle, reviewTime, toast } from "../core/util.js?v=026efb1c50";
import { review, get, CONF, isBlind, canAsk, nextReviewAt, blindTarget } from "../core/srs.js?v=026efb1c50";
import { isKnown, buildQueue, nextChunk, onlyReached } from "../core/progress.js?v=026efb1c50";
import { S, save } from "../core/store.js?v=026efb1c50";
import { TOPICS, LESSONS, secKey } from "../../data/catalog.js?v=026efb1c50";
import { conceptOf, standing, LEVEL_NAMES, needsReread } from "../core/mastery.js?v=026efb1c50";
import { reviewAt } from "../core/progress.js?v=026efb1c50";
import reviewPanes from "../../data/review-panes.js?v=026efb1c50";

import { rich, autoTerms } from "../core/rich.js?v=026efb1c50";
import { figViewer, walkButton } from "./figview.js?v=026efb1c50";
import { examSession, spentBefore } from "./exam-session.js?v=026efb1c50";

// Bind the set once for this session, its report and every continuation.
// Two open checks must never change one another's question lookup.
export function quizFor(bank) {
  const item=id=>bank[id];
  return {
    session:(host,options)=>session(host,options,item),
    practiceSet:(host,options)=>practiceSet(host,options,item)
  };
}

const KEYS = "ABCDEFG";
// Keep indices into the original item so grading, review and history agree.
export function choiceOrder(it, limit = it.c.length) {
  const others = shuffle(it.c.map((_,k) => k).filter(k => k !== it.a));
  return shuffle([it.a, ...others.slice(0, Math.max(1,limit-1))]);
}
// Keep the answer itself, never its shuffled A/B/C label. In an ordered
// sequence, just the first divergence is useful for the next comparison.
function mistakeFor(it, pick) {
  if (it.type !== "order") return it.c[pick];
  const step = pick.findIndex((value,index) => value !== index);
  return { step, choice: it.items[pick[step]] };
}
function priorChoice(it, mistake) {
  if (it.type === "order") {
    const {step,choice} = mistake || {};
    if (Number.isInteger(step) && step>=0 && step<it.items.length &&
        it.items.includes(choice) && it.items[step] !== choice) return `Step ${step+1} · ${choice}`;
  } else if (it.c.includes(mistake) && mistake !== it.c[it.a]) return mistake;
  // Never quote stale choices after an edit or unverified text from an import.
  return "";
}

// Tapping a choice or rating shouldn't move the page. Only follow explicit
// navigation and keyboard focus that would be covered by a fixed header/nav.
function clearBand() {
  let top = 0, bottom = innerHeight;
  const hd = document.querySelector("header.top, .top"); if (hd && ["sticky", "fixed"].includes(getComputedStyle(hd).position)) top = Math.max(top, hd.getBoundingClientRect().bottom);
  const nav = document.querySelector(".nav"); if (nav && getComputedStyle(nav).position === "fixed") { const r = nav.getBoundingClientRect(); if (r.height > 0 && r.top < bottom) bottom = r.top; }
  return { top, bottom };
}
const PAD = 20;
function revealFocus(target) {
  if (!target || !target.isConnected) return;
  const {top, bottom} = clearBand();
  const r = target.getBoundingClientRect();
  if (r.top < top || r.height > bottom - top) revealTop(target);
  else if (r.bottom > bottom) window.scrollBy({top:r.bottom - bottom + PAD, behavior:"instant"});
}
// A new question: if its top (from the "Answered x / N" line down to the stem) is above the clear area, bring it back.
function revealTop(el) {
  if (!el || !el.isConnected) return;
  const { top } = clearBand(); const r = el.getBoundingClientRect(); const want = top + 12;
  if (r.top >= want) return;
  window.scrollBy({ top: r.top - want, left: 0, behavior: "instant" });
}
// Each question is asked at most once per sitting (`seen` is shared by chained "Keep going" sessions). A miss is never
// re-asked in the same session: it is scheduled 12 hours out and opens a blind spot that comes back in later sessions.
// more(seen) -> next ids for "Keep going"; all = { label(size), start() } for the longer ordered set.
function session(host, opts, item) {
  const { queue, extra = [], mode = "review", title = "Review", label = "", onExit, onFinish, minutes = 0, passMark = 0.7, intro = "", all = null, onAnswer = null, inLesson = false } = opts;
  const seen = opts.seen || new Set(); const more = opts.more || (extra.length ? (ex) => extra.filter((id) => !ex.has(id)).slice(0, 10) : null);
  const exam = mode === "exam"; let i = 0;
  const q = [...new Set(queue)].filter((id) => !seen.has(id) && (exam || canAsk(id)));
  const results = !exam && inLesson && opts.previous ? opts.previous.map(r => {
    if (r.ok) return r;
    const it = item(r.id);
    if (!matchesMistake(it, r.pick, S().blind[r.id]?.mistake)) return { ...r, pick:undefined };
    prepareExplanation(it);
    return r;
  }) : [];
  let t0 = Date.now() - (exam ? spentBefore(opts.draftKey) : 0), timerI = null, paper = null;
  let total = results.length + q.length;
  let answeredElsewhere = false;
  const wrap = h("div", { class: "quiz" }); host.append(wrap);
  const top = h("div", { class: "qhead" }); const lab = h("span", { class: "label" }, label || title); const right = h("span", { class: "label" });
  // "End session" lives in the top corner, far from Next, and asks for a second tap, so it can't end a session by accident.
  const endBtn = h("button", { class: "qend", type: "button" }, exam ? "Stop and grade" : "End session"); let endT = 0;
  endBtn.onclick = () => { if (endBtn.dataset.sure) { clearTimeout(endT); finish(); return; } endBtn.dataset.sure = "1"; endBtn.textContent = "Tap again"; endT = setTimeout(() => { delete endBtn.dataset.sure; endBtn.textContent = exam ? "Stop and grade" : "End session"; }, 3000); };
  // Inside a lesson the progress header above already names the step ("28 / 28 | Knowledge Check"), so the session bar drops its
  // repeated "GL2" / "GL2 · Knowledge Check" label: "Answered x / N" moves to the left, "End session" stays on the right.
  if (inLesson && !exam) { lab.remove(); top.classList.add("in-lesson"); top.append(right, h("span", { class: "qright" }, endBtn)); } else top.append(lab, h("span", { class: "qright" }, right, endBtn));
  const bar = h("div", { class: "progress-line" }, h("i", { style: "width:0" })); const body = h("div"); wrap.append(top, bar, body);
  if (!exam && !inLesson && host.matches("main > .page") && !host.querySelector("h1")) wrap.prepend(h("h1", { class: "sr-only" }, title));
  const timed = exam && minutes > 0;
  const clock = timed ? h("span",{class:"label q-clock",role:"timer","aria-label":"Time remaining"}) : null;
  if (exam) {
    top.classList.add("exam-head");
    right.classList.add("q-count");
    if (clock) endBtn.before(clock);
    // Exam answers stay provisional until submit. See exam-session.js.
    if (q.length) paper = examSession({ q: q.filter(item), item, opts, top, bar, body, right, endBtn, choiceOrder, revealTop, revealFocus, expired,
      spent: () => Date.now() - t0, submit: () => finish(), halt: () => { finished = true; destroy(); clock?.remove(); } });
  }
  function expired() {
    if (!timed || Date.now() - t0 < minutes * 60000) return false;
    if (!finished) {
      toast("Time. Grading what you finished.");
      finish();
    }
    return true;
  }
  function tick() {
    if (!wrap.isConnected) return destroy();
    if (expired()) return;
    paper?.tick();
    const left = Math.ceil((minutes * 60000 - (Date.now() - t0)) / 1000);
    const two = n => String(n).padStart(2,"0");
    const hours = Math.floor(left / 3600);
    const minutesLeft = Math.floor(left / 60) % 60;
    clock.textContent = (hours ? hours + ":" : "") + two(minutesLeft) + ":" + two(left % 60);
  }
  const keyH = e => {
    if (!body.isConnected) return document.removeEventListener("keydown",keyH);
    if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey ||
        document.querySelector(".prog.open,dialog[open]")) return;
    // Safari may require Option+Tab for buttons. Leave native Tab order intact.
    if (e.key === "Tab") {
      requestAnimationFrame(() => {
        if (body.contains(document.activeElement)) revealFocus(document.activeElement);
      });
      return;
    }
    const focus = document.activeElement;
    if (e.altKey || focus?.closest("input,textarea,select,[contenteditable=true],.figv")) return;
    const idx = /^[1-7]$/.test(e.key) ? +e.key-1 : KEYS.indexOf(e.key.toUpperCase());
    if (idx >= 0) {
      const choice = body.querySelectorAll(".choice:not([disabled])")[idx];
      if (choice) {
        choice.click();
        choice.focus({preventScroll:true});
        revealFocus(choice);
      }
    }
    // Let Enter follow references, open study help or expand a source.
    else if (e.key === "Enter" && !e.repeat && !focus?.closest("button,a,summary,[role=button]")) {
      const b = body.querySelector("[data-primary]:not([disabled])");
      if (b) { e.preventDefault(); b.click(); }
    }
  };
  document.addEventListener("keydown", keyH);
  let continuation, reviewObserver;
  const destroy = () => {
    paper?.leave();
    clearInterval(timerI);
    if (clock) document.removeEventListener("visibilitychange",tick);
    clearTimeout(endT);
    document.removeEventListener("keydown", keyH);
    continuation?.destroy();
    reviewObserver?.disconnect();
  };
  function progress() {
    const done = results.length;
    bar.firstChild.style.width = `${(done / Math.max(1, total)) * 100}%`;
    right.textContent = exam ? `${i + 1} / ${total}` : `Answered ${done} / ${total}`;
  }
  function next() { i++; if (i >= q.length) return finish(); show(); }
  function show() {
    progress();
    const fresh = i > 0 && body.childElementCount > 0;
    const keyboard = fresh && body.contains(document.activeElement) && document.activeElement.matches(":focus-visible");
    body.innerHTML = "";
    const it = item(q[i]);
    if (!it || (!exam && !canAsk(it.id))) {
      // A second tab may have answered this one. Remove it from this set.
      if (it) answeredElsewhere = true;
      total--;
      return next();
    }
    if (!exam) prepareExplanation(it);
    const topic = TOPICS[it.t];
    const core = !exam && conceptOf(it.id);
    const lb = h("div", { class: "label mb qlab" }, h("span", {}, core ? core.name : [topic ? topic.title : "", it.lesson && LESSONS[it.lesson] && !inLesson && LESSONS[it.lesson].title !== (label || title) ? " · " + LESSONS[it.lesson].title : ""].join("")));
    if (!exam && (isBlind(it.id) || (core && standing(core).recover > 0))) lb.append(h("span", { class: "tag acc blind-tag" }, "Blind spot")); if (!exam) body.append(lb);
    if (it.type === "order") order(it); else mc(it);
    if (fresh) revealTop(top);
    if (keyboard) {
      const prompt = body.querySelector(".qtext");
      prompt.tabIndex = -1;
      prompt.focus({preventScroll:true});
    }
  }
  // An answer to a question that is not due yet counts as practice ahead: it never stretches the schedule (misses always count).
  // `_quality` is unused; exam-mode callers still pass it.
  function record(it, ok, conf, _quality, pick) {
    const before = get(it.id);
    const now = Date.now();
    const src = !exam && before?.n && before.due > now ? "ahead" : mode;
    // Capture the old choice before review updates or clears the blind spot.
    // Never hint at the answer until the student has committed.
    const follow = !exam && before?.due <= now && !isKnown(it.id);
    const prior = follow ? priorChoice(it, S().blind[it.id]?.mistake) : "";
    const r = review(it.id, { ok, conf, source: src, now, mistake:ok ? undefined : mistakeFor(it,pick) });
    seen.add(it.id);
    results.push({ id: it.id, ok, conf, t: it.t, pick });
    if (!exam) progress();
    onAnswer && onAnswer(it.id, ok);
    opts.onRecord?.(results);
    return { r, prior, follow, pick };
  }
  function coreNote(id, r, core) {
    const e = r.h[r.h.length - 1], s = standing(core), at = reviewAt(id);
    const b = core.qs.map(q => S().blind[q]).find(x => x && !x.done);
    const target = s.confident ? 3 : 2;
    let text;
    if (!e.ok && needsReread(s)) text = `You’ve missed ${core.name} more than once. Reread the lesson before the next try.`;
    else if (!e.ok) text = `Blind spot · 0 of ${target} reviews. ${e.c==="sure"?"What made your choice seem right?":"Try explaining the rule in your own words."}`;
    else if (s.anchor !== e.t) text = "Extra practice. Your scheduled review is what moves this topic forward.";
    else if (s.recover) text = `Blind spot · ${s.fixed} of ${target} correct reviews in a row to clear.`;
    else if (e.c === "guess") text = "You earned the quiz point. We’ll revisit this topic soon.";
    else text = `${core.name} · ${LEVEL_NAMES[s.level]}.`;
    return `<p class="review-note">${esc(text)}${b ? studyInfo("blind", b) : studyInfo()}<span>Next review ${esc(reviewTime(at, e.t))}</span></p>`;
  }
  function scheduleNote(id, r) {
    const core = conceptOf(id);
    if (core) return coreNote(id, r, core);
    const e = r.h[r.h.length - 1], b = S().blind[id];
    const target = b && blindTarget(b);
    let text;
    if (!e.ok) text = `Blind spot · 0 of ${target} reviews. ${e.c==="sure"?"What made your choice seem right?":"Try explaining the rule in your own words."}`;
    else if (e.early) text = "Early practice. Your scheduled review still counts.";
    else if (b && !b.done) text = `Blind spot · ${b.k} of ${target} correct reviews in a row to clear.`;
    else text = b?.done === e.t ? "Blind spot cleared." : "Extra practice. Only missed questions from extra practice join your reviews.";
    return `<p class="review-note">${esc(text)}${b && !b.done ? studyInfo("blind", b) : studyInfo()}${b && !b.done ? `<span>Next review ${esc(reviewTime(r.due, e.t))}</span>` : ""}</p>`;
  }
  function answerFigures(it) {
    return h("div", {class:"answer-figures"}, it.fig.map(n => walkButton(n,"Show me on Figure "+n,it.id)));
  }
  function verdict(it, ok, {r,prior,follow,pick}, extraHtml = "") { if (exam) return next();
    const v = h("div", { class: "verdict", "aria-live": "polite" }); v.innerHTML = `<div class="big">${ok ? "Correct." : "Not quite."}</div>${extraHtml}<div class="prose"><p>${rich(explanationFor(it, ok ? undefined : pick))}</p>${sources(it.src)}</div>${scheduleNote(it.id, r)}`; autoTerms(v.querySelector(".prose"));
    if (prior) {
      const previous=h("p",{class:"earlier-pick"});
      previous.innerHTML=`<strong>Earlier miss</strong> ${rich(prior)}`;
      v.querySelector(".big").after(previous);
    }
    if (it.fig?.length) v.querySelector(".review-note").before(answerFigures(it));
    const nb = h("button", { class: "btn pri arrow", "data-primary": "", type: "button" }, i + 1 >= q.length ? "Finish" : "Next");
    nb.onclick = next;
    const actions=h("div", { class:"btns mt" }, nb);
    if (follow || !ok || ["guess","unsure"].includes(r.h.at(-1)?.c)) {
      const core = conceptOf(it.id), again = !ok && (core ? needsReread(standing(core)) : S().blind[it.id]?.n > 1);
      const practice=again ? practiceButton(it,"Reread the lesson",true,true) : practiceButton(it,follow?"Try a different situation":"Work it out",follow);
      if (practice) actions.append(practice);
    }
    v.append(actions);
    body.append(v);
    // Start at the explanation. Tab can reach sources and review help, and
    // Enter can still take the primary action without a scroll to the end.
    const heading = v.querySelector(".big");
    heading.tabIndex = -1;
    heading.setAttribute("role", "heading");
    heading.setAttribute("aria-level", "3");
    heading.focus({preventScroll:true});
    if (heading.matches(":focus-visible")) revealFocus(heading);
  }
  // Extra practice lets students skip the rating unless they ask for it in Settings.
  const optional = !exam && (opts.optionalConfidence ?? (mode === "learn" && !inLesson)) && !S().settings.alwaysRate;
  function confidence(submit, sequence = false) {
    const label = h("span", { class: "label" }, optional ? "How sure are you? (optional)" : "How sure are you?");
    if (!exam) label.insertAdjacentHTML("beforeend", studyInfo());
    const chips = h("div", { class:"chips", role:"group", "aria-label":"How sure are you?" });
    for (const [k, v] of Object.entries(CONF)) {
      chips.append(h("button", { class:"chip", type:"button", disabled:!sequence, onclick:() => submit(k) }, v.label));
    }
    const skip = optional ? h("button", { class:"btn eng-skip", type:"button", "data-primary":"", disabled:!sequence, onclick:() => submit(null) }, "Check answer") : null;
    return h("div", {class:"conf", hidden:sequence}, label, chips, skip);
  }
  function mc(it) {
    body.append(h("p", { class: "qtext" })); body.lastChild.innerHTML = rich(it.q);
    if (it.table) body.append(lookupTable(it.table));
    if (it.img) { const f = h("div", { class: "mb" }); f.innerHTML = it.img; body.append(f); }
    if (it.fig) body.append(figViewer(it.fig, { compact: true }));   // FAA-CT-8080-2H figure(s), zoomable
    const order = choiceOrder(it, opts.choiceLimit);
    let sel = null, graded = false;
    const list = h("div", { class:"choices", role:"radiogroup", "aria-label":"Answer choices" });
    // Reserve the rating row before selection so changing an answer only
    // changes its color and enabled state, even at the bottom of a page.
    const confBox = confidence(submit);
    const btns = order.map((k, n) => {
      const b = h("button", {class:"choice", type:"button", role:"radio", "aria-checked":"false", tabindex:n ? -1 : 0},
        h("span", { class:"k" }, KEYS[n]), h("span", {}));
      b.lastChild.innerHTML = rich(it.c[k]);
      b.onclick = e => {
        if (e.target.closest(".gl") || graded) return;
        sel = k;
        for (const other of btns) {
          other.classList.toggle("sel", other === b);
          other.setAttribute("aria-checked", other === b);
          other.tabIndex = other === b ? 0 : -1;
        }
        for (const chip of confBox.querySelectorAll(".chip, .eng-skip")) chip.disabled = false;
      };
      b.onkeydown = e => {
        const delta = {ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1}[e.key];
        if (!delta || e.target !== b || e.altKey || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        const choice = btns[(n + delta + btns.length) % btns.length];
        choice.click();
        choice.focus({preventScroll:true});
        revealFocus(choice);
      };
      list.append(b);
      return b;
    });
    body.append(list, confBox);
    function submit(conf) {
      if (sel == null || graded || finished || expired()) return;
      graded = true;
      const ok = sel === it.a;
      const recorded = record(it, ok, conf, null, sel);
      if (exam) return next();
      confBox.remove();
      btns.forEach((b, n) => {
        b.disabled = true;
        const k = order[n];
        b.classList.add(k === it.a ? "right" : k === sel ? "wrong" : "mute");
      });
      verdict(it, ok, recorded);
    }
  }
  function order(it) {
    const prompt=h("p",{class:"qtext"});
    prompt.innerHTML=rich(it.q);
    const choices=shuffle(it.items.map((_,i)=>i));
    if(choices.every((k,i)=>k===i))choices.reverse();
    const picked=[];
    const count=choices.length;
    let graded=false;
    const status=h("span",{class:"order-status",role:"status","aria-live":"polite"});
    const reset=h("button",{class:"order-clear",type:"button",disabled:true},"Start over");
    const guide=h("div",{class:"order-guide"},status,reset);
    const list=h("div",{class:"order-list",role:"group","aria-label":"Choose steps in order"});
    const ctl=confidence(submit, true);
    body.append(prompt,guide,list,ctl);

    // Keep the choices in place until the student has selected a sequence.
    // Tapping a numbered step again removes it and closes the gap.
    const rows=choices.map(k=>{
      const number=h("span",{class:"n","aria-hidden":"true"});
      const b=h("button",{type:"button",class:"order-item order-pick"},number,h("span",{},it.items[k]));
      b.onclick=()=>{
        if(graded||finished||expired()||picked.length===count)return;
        const pos=picked.indexOf(k);
        if(pos===-1)picked.push(k);
        else picked.splice(pos,1);
        if(picked.length===count-1){
          picked.push(choices.find(i=>!picked.includes(i)));
          const keyboard=b.matches(":focus-visible");
          reviewOrder();
          if(keyboard){
            const first=list.querySelector("button:enabled");
            first.focus({preventScroll:true});
            revealFocus(first);
          }
        }else mark();
      };
      return {b,number,k};
    });
    function mark(){
      status.textContent="Choose step "+(picked.length+1)+" of "+count;
      reset.disabled=!picked.length;
      for(const {k,b,number} of rows){
        const pos=picked.indexOf(k);
        number.textContent=pos<0?"":pos+1;
        b.setAttribute("aria-pressed",String(pos>=0));
        b.setAttribute("aria-label",pos<0?it.items[k]:"Step "+(pos+1)+". "+it.items[k]+". Remove step");
      }
    }
    function begin(){
      picked.length=0;
      ctl.hidden=true;
      list.setAttribute("aria-label","Choose steps in order");
      list.replaceChildren(...rows.map(row=>row.b));
      mark();
    }
    reset.onclick=()=>{
      if(graded||finished||expired())return;
      begin();
      rows[0].b.focus({preventScroll:true});
      revealTop(guide);
    };
    begin();

    function reviewOrder(){
      status.textContent="Your order";
      list.setAttribute("aria-label","Review or adjust your order");
      list.replaceChildren(...picked.map((k,n)=>{
        const controls=h("span",{class:"mv"});
        for(const dir of [-1,1]){
          const to=n+dir;
          const label="Move "+it.items[k]+(dir<0?" up":" down");
          controls.append(h("button",{type:"button","aria-label":label,disabled:to<0||to>=count,onclick:e=>{
            if(graded||finished||expired())return;
            const keyboard=e.currentTarget.matches(":focus-visible");
            [picked[n],picked[to]]=[picked[to],picked[n]];
            reviewOrder();
            const row=list.children[to];
            const keep=row.querySelector(dir<0?"button:first-child":"button:last-child");
            (keep.disabled?row.querySelector("button:enabled"):keep).focus({preventScroll:true});
            if(keyboard)revealFocus(row);
          }},dir<0?"↑":"↓"));
        }
        return h("div",{class:"order-item"},h("span",{class:"n"},n+1),h("span",{},it.items[k]),controls);
      }));
      ctl.hidden=false;
    }
    function submit(conf){
      if(graded||finished||expired()||picked.length!==count)return;
      graded=true;
      const ok=picked.every((k,i)=>k===i);
      const recorded=record(it,ok,conf,null,picked.slice());
      if(exam)return next();
      ctl.remove();
      reset.remove();
      [...list.children].forEach((row,n)=>{
        const correct=picked[n]===n;
        row.classList.add(correct?"ok":"bad");
        row.querySelector(".mv").replaceWith(h("span",{class:"order-result","aria-label":correct?"Right position":"Out of order"},correct?"✓":"×"));
      });
      const correctOrder=ok?"":'<p class="label mt">Correct order</p><ol class="prose">'+it.items.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ol>";
      verdict(it,ok,recorded,correctOrder);
    }
  }

  let finished = false;
  function finish() { if (finished) return;
    if (paper) { const graded = paper.commit(); if (!graded) return; for (const g of graded) { record(g.it, g.ok, g.conf, null, g.pick); results.at(-1).flag = g.flag; } }
    finished = true; destroy(); clearTimeout(endT); endBtn.remove(); clock?.remove(); top.classList.remove("exam-head"); bar.firstChild.style.width = "100%"; body.innerHTML = ""; right.textContent = "";
    const firstTry = new Map(); results.forEach((r) => { if (!firstTry.has(r.id)) firstTry.set(r.id, r); }); const fr = [...firstTry.values()];
    const total = exam ? q.length : fr.length; const correct = fr.filter((r) => r.ok).length; const sc = total ? correct / total : 0;
    const el = h("div", { class: "verdict quiz-results" }); const pass = sc >= passMark;
    const addStudyPlan = onFinish?.({ correct, total, score:sc, answered:fr.length, missed:fr.filter(r => !r.ok).map(r => r.id), ...(exam ? { queue:q, got:Object.fromEntries(fr.map(r => [r.id, r.ok])) } : {}) });
    // The outgoing answer can be much taller than the results. Swap and
    // position them together, with the result just below the sticky heading.
    // Otherwise a phone can show an empty panel or skip over the score.
    const showResults = () => {
      body.append(el);
      if (exam) window.scrollTo({top:0, behavior:"instant"});
      else {
        const target = el.getBoundingClientRect().top + window.scrollY - clearBand().top - PAD;
        window.scrollTo({top:Math.max(0,target), behavior:"instant"});
      }
      const heading = el.querySelector("h2");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({preventScroll:true});
      }
    };
    if (!exam) { summary(el, fr, correct); showResults(); return; }
    if (!fr.length) {
      el.append(h("h2", { class: "mt" }, "No answers submitted"),
        h("p", { class: "dim mt" }, "No score saved. Start a fresh set when you’re ready."),
        h("div", { class: "btns mt2" }, h("button", { class: "btn pri", type: "button", onclick: onExit }, "Done")));
      showResults();
      return;
    }
    const missed = fr.filter(r=>!r.ok), unanswered = q.filter(id=>!firstTry.has(id));
    el.innerHTML = `<span class="label">${esc(title)}</span>
      <h2 class="mt">${correct} of ${total} correct · ${Math.round(sc*100)}%</h2>
      <p class="dim mt">${pass ? "You reached the practice target." : "Keep practicing."} The target for this set is ${Math.round(passMark*100)}%.${unanswered.length ? ` ${unanswered.length} unanswered. These count toward your score without creating blind spots.` : ""}</p>`;
    if (typeof addStudyPlan === "function") addStudyPlan(el);
    const byT = {};
    for (const id of q) {
      const topic = item(id).t;
      const row = (byT[topic] ||= { n:0, ok:0 });
      row.n++;
      if (firstTry.get(id)?.ok) row.ok++;
    }
    const rows = Object.entries(byT).sort((a,b)=>a[1].ok/a[1].n-b[1].ok/b[1].n)
      .map(([k,v])=>`<tr><td>${esc(TOPICS[k]?.title || k)}</td><td>${v.ok}/${v.n}</td></tr>`).join("");
    el.insertAdjacentHTML("beforeend", `<details class="check-pages"><summary>Score by topic</summary>
      <div class="tablewrap prose"><table><tr><th>Topic</th><th>Score</th></tr>${rows}</table></div></details>`);
    answers(el,"Review missed answers",missed);
    answers(el,"Correct but flagged",fr.filter(r => r.ok && r.flag));
    answers(el,"Questions left to try",unanswered.map(id=>({id})));
    const btns = h("div", { class: "btns mt2" }); const back = h("button", { class: "btn pri", type: "button" }, "Done"); back.onclick = () => onExit && onExit(); btns.append(back);
    el.append(btns); showResults(); }
  // A correct guess still earns quiz points. Keep it separate from misses and
  // let the learner reopen the exact explanation without taking the quiz again.
  function uncertain(rows) {
    return rows.filter(r=>r.ok && (r.conf==="guess" || r.conf==="unsure"));
  }
  function answers(el, label, group) {
    if (!group.length) return;
    const box = h("details",{class:"check-pages "+(group[0].ok ? "quiz-unsure" : "missed")},h("summary",{},label+" · "+group.length));
    // Long forms may contain dozens of charts. Build only what is opened.
    box.addEventListener("toggle", () => {
      if (!box.open || box.children.length > 1) return;
      // Keep a mixed exam from downloading the whole course. Only prepare
      // missed answers once the learner opens the list and reaches them.
      const missed = group[0].ok === false;
      if (missed && group.length > 5 && typeof IntersectionObserver === "function") {
        reviewObserver = new IntersectionObserver(entries => {
          for (const {target, isIntersecting} of entries) if (isIntersecting) {
            reviewObserver.unobserve(target);
            prepareExplanation(item(target.dataset.qid));
          }
        }, {rootMargin:"320px 0px"});
      }
      for (const r of group) {
        const it = item(r.id);
        const line = h("details",{class:"exam-question"});
        const hint = r.ok ? `<span class="rating">${exam ? "Flagged" : CONF[r.conf].label}</span> ` : "";
        line.innerHTML = `<summary>${hint}${rich(it.q)}</summary>`;
        line.addEventListener("toggle", () => {
          if (!line.open || line.children.length > 1) return;
          if (it.fig) line.append(figViewer(it.fig, {compact:true}));
          if (it.table) line.append(lookupTable(it.table));
          if (it.img) line.insertAdjacentHTML("beforeend",it.img);
          line.append(missCard(r, false));
          autoTerms(line);
          const practice=practiceButton(it);
          if (practice) line.append(practice);
        });
        box.append(line);
        if (missed) {
          if (reviewObserver) {
            line.dataset.qid = r.id;
            reviewObserver.observe(line);
          } else prepareExplanation(it);
        }
      }
    });
    el.append(box);
  }
  // The end of a practice session: score, a one-line confidence check, what to do next, then every miss with the answer and why.
  function summary(el, fr, correct) {
    const cal = Object.entries(CONF).map(([k, v]) => { const a = fr.filter((r) => r.conf === k); return a.length ? `${v.label} ${a.filter((r) => r.ok).length}/${a.length}` : ""; }).filter(Boolean);
    const ids = fr.map((r) => r.id), nd = Math.min(Infinity, ...ids.map(id => reviewAt(id)));
    const cores = [...new Set(ids.map(conceptOf).filter(Boolean))];
    const held = cores.filter(c => standing(c).level !== "weak").length;
    el.innerHTML = `<span class="label">${esc(fr.length ? opts.doneLabel || "Session complete" : "Session ended")}</span><h2 class="mt">${fr.length ? `${correct} of ${fr.length} correct` : "Nothing answered"}</h2>
      ${answeredElsewhere ? '<p class="dim mt">This recap excludes questions answered in another tab while you were working.</p>' : ""}
      ${cal.length ? `<p class="label mt cal" title="How many answers you got right at each confidence level">Correct by confidence · ${esc(cal.join(" · "))}</p>` : ""}
      ${isFinite(nd) ? `<p class="dim mt score-known">${cores.length ? `Core topics on track · ${held} of ${cores.length}` : "Scheduled for review"}${studyInfo()}<span>Next review from this set ${esc(reviewTime(nd))}.</span></p>` : ""}`;
    if (opts.finishedAll && opts.finishedAll()) el.insertAdjacentHTML("beforeend", `<p class="dim mt" style="font-size:17px">You’ve finished all available questions in this set.</p>`);
    el.append(opts.endButtons ? opts.endButtons({ correct, total: fr.length, results: fr }) : nextButtons(true));
    const recap = el.querySelector(".lesson-recap");
    const reviewRows = document.createDocumentFragment();
    const missed = fr.filter(r => !r.ok);
    if (missed.length) {
      const box = h("details", { class:"missed check-pages" },
        h("summary", {}, `Review ${missed.length} missed ${missed.length===1 ? "answer" : "answers"} from this set`));
      box.append(...missed.map(r => missCard(r)));
      autoTerms(box);
      reviewRows.append(box);
    }
    answers(reviewRows,"Right but unsure",uncertain(fr));
    if (recap) recap.prepend(reviewRows);
    else el.append(reviewRows);
  }
  function missCard(r, card = true) { const it = item(r.id); let mine = "", right = "";
    if (it.type === "order") { right = `<p class="lab2">Correct order</p><ol class="prose" style="font-size:16px;margin:0">${it.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`; if (Array.isArray(r.pick)) mine = `<p class="lab2">Your order</p><ol class="prose dim" style="font-size:16px;margin:0 0 10px">${r.pick.map((k) => `<li>${esc(it.items[k])}</li>`).join("")}</ol>`; }
    else { if (r.pick != null && it.c[r.pick] != null) mine = `<p class="ans no"><span class="lab2">Your answer</span>${rich(it.c[r.pick])}</p>`; right = `<p class="ans yes"><span class="lab2">Correct</span>${rich(it.c[it.a])}</p>`; }
    const key = secKey(it);
    // Explicitly choose the relevant example even after the reader has
    // saved a different tab. A borrowed drawing never changes the reading.
    const page = key ? `<a class="revisit-page" href="/lesson/${esc(key + (reviewPanes[it.id] || ""))}">Review the lesson page →</a>` : "";
    const wrap = h("div",{class:card ? "card mt miss" : "exam-explanation"});
    wrap.innerHTML = `${card ? `<p class="mq">${rich(it.q)}</p>` : ""}${r.ok?"":mine}${right}${it.why ? `<p class="dim" style="margin:10px 0 0;font-size:16px">${rich(explanationFor(it, r.ok ? undefined : r.pick))}</p>` : ""}${sources(it.src)}${page}`;
    if (card && it.table) wrap.querySelector(".mq").after(lookupTable(it.table));
    if (it.fig?.length) wrap.append(answerFigures(it));
    return wrap;
  }
  // One stable button group: Keep going (primary while there is more), All N, Done.
  function nextButtons(afterSession) { const b = h("div", { class: "btns mt2 next-btns" }); const nx = more ? more(seen).filter((id) => !seen.has(id) && canAsk(id)) : [];
    const allText = all?.label(nx.length);
    if (nx.length) { const k = h("button", { class: "btn pri arrow", type: "button", "data-primary": "" }, `Keep going · ${nx.length} more`); k.onclick = () => {
      const continued = more(seen).filter(id => !seen.has(id) && canAsk(id)).slice(0,nx.length);
      if (!continued.length) { k.remove(); toast("You’ve finished the available questions."); return; }
      host.replaceChildren();
      continuation = session(host, { ...opts, queue: continued, seen, mode: mode === "ahead" ? "learn" : mode }, item);
    }; b.append(k); }
    if (allText) { const a = h("button", { class: "btn" + (nx.length ? "" : " pri"), type: "button" }, allText); a.onclick = () => { host.innerHTML = ""; all.start(); }; b.append(a); }
    const d = h("button", { class: "btn" + (nx.length || allText ? " ghost" : " pri"), type: "button" }, afterSession ? "Done" : "Back"); d.onclick = () => onExit && onExit(); b.append(d); return b; }
  if (!q.length) { endBtn.remove(); body.innerHTML = `<h3>Nothing to review right now.</h3><p class="dim mt">${intro || "Everything here is set to come back later."}</p>`; body.append(opts.endButtons ? opts.endButtons({ correct: 0, total: 0, results: [] }) : nextButtons(false)); destroy(); return { destroy }; }
  if (clock) {
    tick();
    timerI = setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
  }
  if (paper) { if (!finished) paper.start(); } else show(); return { destroy };
}

// Walk the available bank in order. The cursor is a position in the original
// bank, so newly due items behind it still get a turn after wraparound.
function practiceSet(host, { ids, key, title, label, onExit, onRecord, all = false, blindMax = 3, inLesson = false, queue }, item) {
  ids = onlyReached([...new Set(ids)]);
  const allPath = { label: size => allLabel(ids, size), start: () => runAll() };
  const due = nextReviewAt(ids);
  const intro = Number.isFinite(due) ? `Next review from this set ${reviewTime(due)}.` : "Choose Finish page at the end of a reading to unlock its questions.";
  if (all) return runAll();
  queue ??= buildQueue(ids, { max: 20, blindMax }).queue;
  return session(host, { queue, mode: "learn", optionalConfidence: true, title, label, intro, onExit, onRecord, more: (ex) => nextChunk(ids, ex, 10), all: allPath, inLesson }, item);
  function runAll() {
    const from = S().qa?.[key] || 0;
    const available = [...ids.slice(from), ...ids.slice(0, from)].filter((id) => canAsk(id));
    const seen = new Set();
    return session(host, { queue: available, mode: "learn", optionalConfidence: true, title, label, intro, onExit, onRecord, seen, inLesson,
      onAnswer: (id) => { (S().qa ||= {})[key] = (ids.indexOf(id) + 1) % ids.length; save(); },
      finishedAll: () => seen.size === available.length }, item);
  }
}
