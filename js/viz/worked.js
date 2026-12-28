// One situation, several sets of evidence. Reveal the reasoning only on request.
// No score or scheduling side effects. The student chooses what to save.
import { h } from "../core/util.js?v=826de2cfe4";
import { S, save } from "../core/store.js?v=826de2cfe4";
import { CASES } from "../../data/worked.js?v=826de2cfe4";
import { playReply } from "./play-reply.js?v=826de2cfe4";
import { picture } from "./worked-art.js?v=826de2cfe4";
import { revealInPlace } from "./reveal-in-place.js?v=826de2cfe4";

// Keep lookup exercises solvable before the explanation and offline.
// The linked publication stays available even when reasoning is hidden.
function lookupTable(data, ref, open, embedded) {
  const {title, headings, rows, answer} = data;
  const cells = (values, head=false) => h("tr", {}, values.map((value,i) =>
    h(head || !i ? "th" : "td", {
      ...(head || !i ? { scope:head ? "col" : "row" } : {}),
      ...(open && i === answer ? { class:"is-relevant" } : {})
    }, value)
  ));
  return h("table", {class:"worked-lookup"},
    h("caption", {}, h("span",{},title), embedded ? h("span",{},ref[0]) : h("a",{href:ref[1],target:"_blank",rel:"noopener"},ref[0]+" ↗")),
    h("thead", {}, cells(headings,true)), h("tbody", {}, rows.map(values=>cells(values))));
}

export function mount(host, { example, initial = null, resume, onProgress, teaching, embedded }) {
  const item = CASES[example];
  const unit = example.split("/")[0];
  const panel = h("section", { class:"worked-example", "aria-label": item.name });
  const tabs = h("div", { class:"worked-choice", role:"group", "aria-label":"Change the situation" });
  const prompt = h("p", { class:"worked-ask" });
  const caption = h("p", { class:"worked-cue" });
  const figure = h("div", { class:"worked-art" });
  const lookup = h("div", { class:"worked-table" });
  const why = h("div", { class:"worked-reason" });
  const record = h("button", {type:"button", class:"worked-save"});
  const result = h("p", {});
  const toggle = h("button", {type:"button", class:"btn worked-toggle"});
  const source = h("a", {class:"worked-ref", href:item.source[1], target:"_blank", rel:"noopener"}, item.source[0] + " ↗");
  const footer = h("div", { class:"worked-actions" }, teaching ? null : record, embedded ? null : source);
  why.append(result, footer);
  const info = h("div", { "aria-live":"polite", "aria-atomic":"true" }, caption, prompt);
  const audio=item.states.some(v=>v.clip)?playReply(()=>item.states[current].clip):null;
  const listen=audio?.button;
  const stop=()=>audio?.stop();
  const side = h("div", { class:"worked-body" }, listen, info, toggle, why);
  const illustration = h("div", { class:"worked-illustration" }, tabs, figure, lookup);
  panel.append(h("div", { class:"worked-top" },
    h("span", { class:"label" }, "Try a change"), h("h3", {}, item.name)), illustration, side);
  host.append(panel);
  let current = 0;
  const shown = new Set(Array.isArray(resume?.shown) ? resume.shown.filter(i => Number.isInteger(i) && item.states[i]) : []);
  const remember = () => onProgress?.({current, shown:[...shown]});
  const key = () => example + (listen ? "/radio/" : "/") + current;
  function saved() {
    const has = !!S().fieldwork?.[key()];
    record.setAttribute("aria-pressed", String(has));
    record.textContent = has ? "✓ Saved to notes" : "Save to notes";
    record.title = has ? "Remove from my study notes" : "Save this example in my study notes";
  }
  function explain(changed=false) {
    const open = shown.has(current);
    const state=item.states[current];
    if(changed||state.afterAlt) figure.innerHTML = picture(item.art, current, state, open);
    if (state.table) lookup.replaceChildren(lookupTable(state.table, state.source || item.source, open, embedded));
    else if (lookup.firstChild) lookup.replaceChildren();
    why.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    // The teaching page also has an overall discussion prompt below this case.
    toggle.textContent = teaching ? (open ? "Hide case answer" : "Check this case")
      : (open ? "Hide reasoning" : "Show reasoning");
    result.textContent = item.states[current].why;
    saved();
  }
  function choose(i) {
    stop();
    current = i;
    if (listen) listen.hidden=!item.states[i].clip;
    const v = item.states[i];
    [...tabs.children].forEach((child,j) => child.setAttribute("aria-pressed", String(i === j)));
    const [name, href] = v.source || item.source;
    source.href = href;
    source.textContent = name + " ↗";
    caption.textContent = v.cue;
    prompt.textContent = v.ask;
    explain(true);
  }
  toggle.onclick = () => {
    if (shown.has(current)) shown.delete(current); else shown.add(current);
    explain();
    remember();
    if (!why.hidden) revealInPlace(result, {focus:null, preview:true, keep:figure});
  };
  record.onclick = () => {
    const notes = S().fieldwork ||= {};
    const v = item.states[current];
    if (notes[key()]) delete notes[key()];
    else notes[key()] = { unit, page:example, summary:`${item.name} · ${v.label}. ${v.cue} ${v.why}` };
    save(); saved();
  };
  for (const [i, v] of item.states.entries()) {
    tabs.append(h("button", {type:"button", onclick: () => { choose(i); remember(); }}, v.label));
  }
  initial ??= resume?.current;
  const start = Number.isInteger(initial) && item.states[initial] ? initial : 0;
  choose(start);
  return {destroy() { stop(); panel.remove(); }};
}
