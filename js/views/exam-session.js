// Test-taking screen for exam mode. Answers stay provisional until the
// student submits: they can go back, skip, flag and change any answer.
// quiz-engine.js owns the clock, grading and the results screen.
import { h, shuffle } from "../core/util.js?v=026efb1c50";
import { rich } from "../core/rich.js?v=026efb1c50";
import { examDraft, saveDraft, dropDraft } from "../core/kthist.js?v=026efb1c50";
import { lookupTable } from "../viz/lookup-table.js?v=026efb1c50";
import { figViewer } from "./figview.js?v=026efb1c50";

const KEYS = "ABCDEFG";
const isRecord = v => !!v && typeof v === "object" && !Array.isArray(v);
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

// The test asks for no confidence rating. A flag left on at submit is the
// student's own sign of doubt, so that answer is scheduled as a guess.
export const examConfidence = flagged => flagged ? "guess" : null;

// A short fingerprint so a saved choice never lands on an edited question.
function stamp(it) {
  let n = 0;
  for (const ch of JSON.stringify([it.q, it.c || it.items, it.a])) n = (Math.imul(n, 31) + ch.codePointAt(0)) | 0;
  return n;
}

// Time already used on a saved attempt. The clock waits while the test is closed.
export function spentBefore(key) {
  const spent = key && examDraft(key)?.spent;
  return Number.isFinite(spent) && spent > 0 ? spent : 0;
}

export function examSession({ q, item, opts, top, bar, body, right, endBtn, choiceOrder, revealTop, revealFocus, expired, spent, submit, halt }) {
  const key = opts.draftKey;
  const saved = key ? examDraft(key) : null;
  const run = saved?.run || Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  const rows = {};
  for (const id of q) {
    const it = item(id), seq = it.type === "order", size = (seq ? it.items : it.c).length, sig = stamp(it);
    const old = saved?.items[id];
    const valid = k => Number.isInteger(k) && k >= 0 && k < size;
    const list = a => Array.isArray(a) && a.every(valid) && new Set(a).size === a.length;
    if (isRecord(old) && old.sig === sig && list(old.order) && (seq ? old.order.length === size && list(old.pick) : old.order.includes(it.a) && (old.pick == null || old.order.includes(old.pick)))) {
      rows[id] = { sig, order: old.order, pick: seq ? old.pick.slice() : old.pick ?? null, flag: !!old.flag, seen: !!old.seen };
    } else {
      let order;
      if (seq) {
        order = shuffle(it.items.map((_, k) => k));
        if (order.every((k, n) => k === n)) order.reverse();
      } else order = choiceOrder(it, opts.choiceLimit);
      rows[id] = { sig, order, pick: seq ? [] : null, flag: !!old?.flag, seen: false };
    }
  }
  const done = id => item(id).type === "order" ? rows[id].pick.length === item(id).items.length : rows[id].pick != null;
  const count = test => q.filter(test).length;
  let at = Math.max(0, q.indexOf(saved?.at)), reviewing = !!saved?.reviewing, closed = false, lastSave = 0;

  // Another tab may have submitted or replaced this attempt.
  const replaced = () => key && started && examDraft(key)?.run !== run;
  let started = false;
  function persist() {
    if (!key || closed || replaced()) return;
    started = true;
    lastSave = Date.now();
    saveDraft(key, { run, queue: q, at: q[at], reviewing, spent: spent(), meta: opts.draftMeta ?? saved?.meta,
      items: Object.fromEntries(q.map(id => [id, { ...rows[id], pick: Array.isArray(rows[id].pick) ? rows[id].pick.slice() : rows[id].pick, done: done(id) }])) });
  }
  const live = () => {
    if (closed || expired()) return false;
    if (replaced()) { taken(); return false; }
    return true;
  };
  function taken() {
    closed = true;
    endBtn.remove();
    body.replaceChildren(h("h2", { class: "mt" }, "This test changed in another tab"),
      h("p", { class: "dim mt" }, "It was submitted, discarded or restarted somewhere else."),
      h("div", { class: "btns mt2" }, h("button", { class: "btn pri", type: "button", onclick: () => opts.onExit ? opts.onExit() : location.reload() }, "Done")));
    stop();
    halt();
  }

  function progress() {
    bar.firstChild.style.width = `${(count(done) / q.length) * 100}%`;
    right.textContent = reviewing ? "Review" : `${at + 1} / ${q.length}`;
    endBtn.hidden = reviewing;
  }
  function enter(next) {
    const keyboard = body.contains(document.activeElement) && document.activeElement.matches(":focus-visible");
    const moved = body.childElementCount > 0;
    next();
    persist();
    render();
    if (moved) revealTop(top);
    if (keyboard) {
      const target = body.querySelector(".qtext, .exam-review h2");
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }
  const go = n => { if (live()) enter(() => { at = n; reviewing = false; }); };
  const review = () => { if (live()) enter(() => { reviewing = true; }); };
  top.parentElement.classList.add("exam-mode");
  endBtn.textContent = "Review";
  endBtn.onclick = review;

  function render() {
    body.replaceChildren();
    if (reviewing) sheet(); else question();
    progress();
  }

  function question() {
    const id = q[at], it = item(id), row = rows[id], last = at === q.length - 1;
    row.seen = true;
    const prompt = h("p", { class: "qtext" });
    prompt.innerHTML = rich(it.q);
    body.append(prompt);
    if (it.table) body.append(lookupTable(it.table));
    if (it.img) { const f = h("div", { class: "mb" }); f.innerHTML = it.img; body.append(f); }
    if (it.fig) body.append(figViewer(it.fig, { compact: true }));

    const back = h("button", { class: "btn exam-back", type: "button", disabled: at === 0, onclick: () => go(at - 1) }, "Back");
    const flag = h("button", { class: "btn exam-flag", type: "button" });
    const next = h("button", { class: "btn exam-next", type: "button", "data-primary": "", onclick: () => last ? review() : go(at + 1) });
    const clear = h("button", { class: "exam-clear", type: "button", "aria-label": "Clear answer" }, "Clear");
    const tally = h("span", { class: "exam-tally", role: "status" });
    const sync = () => {
      const answered = done(id), flagged = count(k => rows[k].flag);
      flag.setAttribute("aria-pressed", String(row.flag));
      flag.replaceChildren(h("span", { "aria-hidden": "true" }, row.flag ? "⚑" : "⚐"), row.flag ? "Flagged" : "Flag");
      flag.setAttribute("aria-label", row.flag ? "Flagged for review. Remove flag" : "Flag for review");
      next.textContent = last ? "Review" : answered ? "Next" : "Skip";
      next.classList.toggle("pri", answered || last);
      clear.hidden = it.type === "order" || !answered;
      tally.textContent = `${count(done)} of ${q.length} answered` + (flagged ? ` · ${flagged} flagged` : "");
      progress();
    };
    const changed = () => { sync(); persist(); };
    flag.onclick = () => { if (!live()) return; row.flag = !row.flag; changed(); };

    if (it.type === "order") sequence(it, row, changed);
    else {
      const list = h("div", { class: "choices", role: "radiogroup", "aria-label": "Answer choices" });
      const mark = () => btns.forEach((b, n) => {
        const on = row.order[n] === row.pick;
        b.classList.toggle("sel", on);
        b.setAttribute("aria-checked", String(on));
        b.tabIndex = on || (row.pick == null && n === 0) ? 0 : -1;
      });
      const btns = row.order.map((k, n) => {
        const b = h("button", { class: "choice", type: "button", role: "radio" }, h("span", { class: "k" }, KEYS[n]), h("span", {}));
        b.lastChild.innerHTML = rich(it.c[k]);
        b.onclick = e => {
          if (e.target.closest(".gl") || !live()) return;
          row.pick = k; mark(); changed();
        };
        b.onkeydown = e => {
          const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
          if (!delta || e.target !== b || e.altKey || e.metaKey || e.ctrlKey) return;
          e.preventDefault();
          const other = btns[(n + delta + btns.length) % btns.length];
          other.click();
          other.focus({ preventScroll: true });
          revealFocus(other);
        };
        return b;
      });
      clear.onclick = () => { if (!live()) return; row.pick = null; mark(); changed(); btns[0].focus({ preventScroll: true }); };
      mark();
      list.append(...btns);
      body.append(list);
    }
    body.append(h("div", { class: "exam-nav", role: "group", "aria-label": "Test navigation" }, back, flag, next),
      h("div", { class: "exam-status" }, tally, clear));
    sync();
  }

  function sequence(it, row, changed) {
    const size = it.items.length;
    const status = h("span", { class: "order-status", role: "status" });
    const reset = h("button", { class: "order-clear", type: "button" }, "Start over");
    const list = h("div", { class: "order-list", role: "group" });
    const draw = () => {
      const full = row.pick.length === size;
      status.textContent = full ? "Your order" : `Choose step ${row.pick.length + 1} of ${size}`;
      reset.disabled = !row.pick.length;
      list.setAttribute("aria-label", full ? "Review or adjust your order" : "Choose steps in order");
      if (full) {
        list.replaceChildren(...row.pick.map((k, n) => h("div", { class: "order-item" }, h("span", { class: "n" }, n + 1), h("span", {}, it.items[k]),
          h("span", { class: "mv" }, [-1, 1].map(dir => {
            const to = n + dir;
            return h("button", { type: "button", "aria-label": `Move ${it.items[k]} ${dir < 0 ? "up" : "down"}`, disabled: to < 0 || to >= size, onclick: () => {
              if (!live()) return;
              [row.pick[n], row.pick[to]] = [row.pick[to], row.pick[n]];
              draw(); changed();
              const line = list.children[to], same = line.querySelectorAll("button")[dir < 0 ? 0 : 1];
              (same.disabled ? line.querySelector("button:enabled") : same).focus({ preventScroll: true });
            } }, dir < 0 ? "↑" : "↓");
          })))));
        return;
      }
      list.replaceChildren(...row.order.map((k, i) => {
        const pos = row.pick.indexOf(k);
        return h("button", { type: "button", class: "order-item order-pick", "aria-pressed": String(pos >= 0),
          "aria-label": pos < 0 ? it.items[k] : `Step ${pos + 1}. ${it.items[k]}. Remove step`,
          onclick: () => {
            if (!live()) return;
            if (pos < 0) row.pick.push(k); else row.pick.splice(pos, 1);
            if (row.pick.length === size - 1) row.pick.push(row.order.find(j => !row.pick.includes(j)));
            draw(); changed();
            (list.children[i]?.matches("button") ? list.children[i] : list.querySelector("button:enabled")).focus({ preventScroll: true });
          } }, h("span", { class: "n", "aria-hidden": "true" }, pos < 0 ? "" : pos + 1), h("span", {}, it.items[k]));
      }));
    };
    reset.onclick = () => { if (!live()) return; row.pick = []; draw(); changed(); list.firstChild.focus({ preventScroll: true }); };
    draw();
    body.append(h("div", { class: "order-guide" }, status, reset), list);
  }

  // The answer sheet doubles as the confirmation before grading.
  function sheet() {
    const open = q.filter(id => !done(id)), flagged = q.filter(id => rows[id].flag);
    const jump = id => go(q.indexOf(id));
    const box = h("section", { class: "exam-review" },
      h("h2", {}, "Review your answers"),
      h("p", { class: "dim" }, `${q.length - open.length} of ${q.length} answered` + (flagged.length ? ` · ${flagged.length} flagged.` : ".") +
        (open.length ? ` ${plural(open.length, "question")} ${open.length === 1 ? "is" : "are"} unanswered and will count as wrong.` : " Every question has an answer.")));
    const shortcuts = h("div", { class: "btns" });
    if (open.length) shortcuts.append(h("button", { class: "btn", type: "button", onclick: () => jump(open[0]) }, "Go to first unanswered"));
    if (flagged.length) shortcuts.append(h("button", { class: "btn", type: "button", onclick: () => jump(flagged[0]) }, "Go to first flagged"));
    if (shortcuts.childElementCount) box.append(shortcuts);
    box.append(h("p", { class: "exam-legend", "aria-hidden": "true" },
      h("span", { class: "is-done" }, "Answered"), h("span", { class: "is-open" }, "Unanswered"), h("span", { class: "is-flag" }, "⚑ Flagged")));
    box.append(h("div", { class: "exam-grid", role: "group", "aria-label": "Jump to a question" }, q.map((id, n) => {
      const ok = done(id), f = rows[id].flag;
      return h("button", { type: "button", class: "exam-cell" + (ok ? " is-done" : " is-open") + (f ? " is-flag" : ""),
        "aria-label": `Question ${n + 1}, ${ok ? "answered" : "unanswered"}${f ? ", flagged" : ""}`, onclick: () => go(n) },
        String(n + 1), f ? h("i", { "aria-hidden": "true" }, "⚑") : null);
    })));
    box.append(h("div", { class: "btns exam-submit-row" },
      h("button", { class: "btn pri exam-submit", type: "button", onclick: () => { if (live()) submit(); } }, "Submit test"),
      h("button", { class: "btn ghost exam-return", type: "button", onclick: () => go(at) }, `Back to question ${at + 1}`)),
      h("p", { class: "dim exam-note" }, "Submitting grades every answer. You can’t change them afterward." +
        (key ? " Need a break? Leave this page and your answers will be waiting here." : "")));
    body.append(box);
  }

  // Arrow keys move between questions when focus isn't inside the choices.
  const keys = e => {
    if (reviewing || closed || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || !body.isConnected) return;
    if (document.querySelector(".prog.open,dialog[open]") || document.activeElement?.closest("input,textarea,select,[contenteditable=true],.figv,.choices,.order-list")) return;
    if (e.key === "ArrowRight" && at < q.length - 1) go(at + 1);
    else if (e.key === "ArrowLeft" && at > 0) go(at - 1);
    else if (e.key.toLowerCase() === "f" && !e.repeat) body.querySelector(".exam-flag")?.click();
  };
  const hide = () => { if (document.visibilityState !== "visible") persist(); };
  document.addEventListener("keydown", keys);
  window.addEventListener("pagehide", persist);
  document.addEventListener("visibilitychange", hide);
  function stop() {
    document.removeEventListener("keydown", keys);
    window.removeEventListener("pagehide", persist);
    document.removeEventListener("visibilitychange", hide);
  }

  return {
    start() { persist(); render(); },
    tick() { if (key && !closed && Date.now() - lastSave > 15000) persist(); },
    leave() { persist(); closed = true; stop(); },
    // Called once, on submit or when time runs out.
    commit() {
      const stale = closed || replaced();
      closed = true; stop();
      if (stale) return null;
      if (key) dropDraft(key);
      return q.filter(done).map(id => {
        const it = item(id), { pick, flag } = rows[id];
        const ok = it.type === "order" ? pick.every((k, n) => k === n) : pick === it.a;
        return { it, ok, conf: examConfidence(flag), pick: Array.isArray(pick) ? pick.slice() : pick };
      });
    },
  };
}
