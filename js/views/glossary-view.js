import { preloadImports } from "../core/preload.js?v=026efb1c50";
import { sourceDetails } from "../core/publications.js?v=026efb1c50";
import pageIndex from "../../data/pageindex.js?v=026efb1c50";
import { visitState } from "../core/navigation.js?v=026efb1c50";
import { h, esc, loadPart } from "../core/util.js?v=026efb1c50";
import { dictionary, findDefinition, loadDictionary } from "../core/dictionary.js?v=026efb1c50";
import { page } from "./layout.js?v=026efb1c50";

const references = () => Promise.all([
  loadDictionary(), loadPart(import.meta.url,"./examples.js").catch(()=>null)
]);
export async function prepareGlossary(focus) {
  preloadImports("js/views/examples");
  const [terms,examples]=await references();
  return host => glossary(host, focus, terms, examples);
}
function glossary(host, focus, terms, examples) {
  const p = page(host);
  const visit = visitState();
  const slug = k => k.replace(/\s+/g, "-");
  let keys = [...dictionary.keys()].sort();
  const select = () => focus && (keys.find(k => slug(k) === focus.toLowerCase()) || findDefinition(focus));
  const target = select();
  const titles = new Map();
  for (const [lesson, pages] of Object.entries(pageIndex.lessons)) {
    for (const [id,,title] of pages) titles.set(lesson+"/"+id, title);
  }
  p.innerHTML = '<section class="hero"><span class="label">Glossary</span><h1>Terms, plainly</h1><p>Look up a term or abbreviation. Open the lesson to see how it works in flight.</p></section>';
  const inp = h("input", { type:"search", autocomplete:"off", placeholder:"Search terms and definitions", "aria-label":"Search terms and definitions" });
  const results = h("span", { role:"status" });
  const all = h("button", { type:"button", class:"glossary-all" }, "Show all");
  const list = h("div", { class:"glossary-entries" });
  const more = h("button", { type:"button", class:"btn" });
  const field = h("div", { class:"field glossary-lookup" }, inp, h("div",{},results,all));
  p.append(h("div", { class:"glossary-results" }, field, list, more));
  // Search the entire dictionary, but keep a broad query (or clearing the
  // field) from laying out over a thousand definitions on every keystroke.
  const batch = 32;
  let matches, exact, shown;
  const saved = history.state;
  const pendingTerm = !terms && focus && !target ? focus.replace(/-/g," ") : "";
  inp.value = visit.filter ?? (typeof saved?.glossaryFilter === "string" ? saved.glossaryFilter : dictionary.get(target)?.term || pendingTerm);
  if (!terms || !examples) {
    const retry=h("button",{type:"button",class:"btn search-retry"},"Retry");
    const message=h("span",{role:"status"});
    const warning=h("div",{class:"lookup-partial"},message,retry);
    const explain = () => { message.textContent = !terms ? "Some definitions couldn’t load." : "Interactive examples couldn’t load."; };
    explain();
    field.after(warning);
    retry.onclick = async () => {
      retry.disabled=true;
      message.textContent="Checking references…";
      [terms,examples]=await references();
      if (!warning.isConnected) return;
      keys = [...dictionary.keys()].sort();
      if (pendingTerm && inp.value === pendingTerm) inp.value=dictionary.get(select())?.term || pendingTerm;
      draw(Math.max(shown,batch));
      remember();
      if (terms && examples) {
        warning.remove();
        if (document.activeElement===document.body) inp.focus({preventScroll:true});
      } else {
        explain();
        retry.disabled=false;
      }
    };
  }
  function remember() {
    visit.filter = inp.value;
    visit.shown = shown;
    try { history.replaceState({...history.state,glossaryFilter:inp.value,glossaryShown:shown},""); } catch {}
  }
  function row(key) {
    const {term, def, src, page} = dictionary.get(key);
    const lesson = titles.get(page);
    const link = lesson ? `<a class="glossary-lesson" id="read-g-${esc(slug(key))}" href="/lesson/${esc(page)}" aria-label="${esc(lesson)}. Read about ${esc(term)}"><span>${esc(lesson)}</span><span aria-hidden="true">→</span></a>` : "";
    return `<article class="row grow${key===exact?" hit":""}" id="g-${esc(slug(key))}">
      <h2 class="t">${esc(term)}</h2><div class="s">${def}</div>
      <div class="glossary-detail">${sourceDetails(src)}${link}</div>
    </article>`;
  }
  function append(n) {
    const next = matches.slice(shown, shown+n);
    list.insertAdjacentHTML("beforeend",next.map(row).join(""));
    shown += next.length;
    const count = matches.length;
    const left = count - shown;
    results.textContent = left ? `${shown} of ${count.toLocaleString("en-US")} terms` :
      count ? `${count.toLocaleString("en-US")} ${count===1?"term":"terms"}` : "No matching terms";
    all.hidden = !left && !inp.value;
    all.textContent = left ? "Show all" : "Clear search";
    more.hidden = !left;
    more.textContent = "Show "+Math.min(batch,left)+" more";
  }
  function draw(n = batch) {
    const q = inp.value.trim().toLowerCase();
    exact = q && findDefinition(q);
    const start = [], partial = [], related = [];
    for (const k of keys) {
      if (k === exact) continue;
      if (k.startsWith(q)) start.push(k);
      else if (k.includes(q)) partial.push(k);
      else {
        const entry = dictionary.get(k);
        if (q.length > 2 && entry.also?.some(a => a.toLowerCase().includes(q))) partial.push(k);
        else if (entry.def.toLowerCase().includes(q)) related.push(k);
      }
    }
    matches = start.concat(partial,related);
    if (exact) matches.unshift(exact);
    list.replaceChildren();
    shown = 0;
    append(n);
    const match = q && examples?.illustration(q);
    if (match) {
      const area = exact ? list.firstElementChild : list;
      area.insertAdjacentHTML(exact?"beforeend":"afterbegin",examples.exampleButton(match));
      const show = area.querySelector(".concept-show");
      show.onclick = () => examples.showExample(host,show,match);
      if (!matches.length) results.textContent = "1 interactive example";
    } else if (!matches.length) {
      const spelling=examples?.spellingButton(inp);
      if(spelling) list.append(spelling);
    }
  }
  inp.oninput = () => { draw(); remember(); };
  more.onclick = () => {
    const last = list.lastElementChild;
    append(batch);
    remember();
    const first = last.nextElementSibling;
    first.tabIndex = -1;
    first.focus({preventScroll:true});
    first.scrollIntoView({block:"start"});
  };
  all.onclick = () => {
    if (shown < matches.length) append(matches.length);
    else { inp.value = ""; draw(); }
    remember();
    inp.focus({preventScroll:true});
  };
  const previous = visit.shown ?? saved?.glossaryShown;
  draw(Number.isInteger(previous) && previous>batch ? previous : batch);
  // An explicit glossary URL should also leave the filter within reach.
  // On history traversal let navigation restore the reader's previous place.
  if (target && previous == null && !visit.opened) requestAnimationFrame(() => {
    if (field.isConnected && document.activeElement !== inp) field.scrollIntoView({block:"start",behavior:"instant"});
  });
  visit.opened = true;
}
