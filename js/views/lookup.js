import { ORDER } from "../../data/catalog.js?v=0e62e41bda";
import { searchCourse, loadSearchText, searchComplete, handbookPage, normalizeQuery, lookupTarget, readingResult } from "../core/course-search.js?v=0e62e41bda";
import { sourceDetails } from "../core/publications.js?v=0e62e41bda";
import { dictionary } from "../core/dictionary.js?v=0e62e41bda";
import { esc, loadPart } from "../core/util.js?v=0e62e41bda";
import { openStudyDialog } from "./studyhelp.js?v=0e62e41bda";

function resultRow(x) {
  const contents = `<span class="code">${x.k}</span><span><span class="t">${esc(x.t)}</span><span class="s">${esc(x.s)}</span></span>`;
  return x.term
    ? `<button class="row srow" type="button" data-term="${esc(x.term)}" aria-haspopup="dialog">${contents}<span class="term-icon" aria-hidden="true">i</span></button>`
    : `<a class="row srow" href="${esc(x.href)}">${contents}<span class="chev" aria-hidden="true">→</span></a>`;
}

function practiceLink(target, example, activePage) {
  if(target.practice && activePage) return target.practice;
  if(!example)return;
  if(!example.kind)return [example.name,"/flight/checks/"+example.id];
  const teach=example.teach || (example.kind==="arm" ? "gl5/terms" : null);
  if(teach)return [example.name, "/teach/"+teach];
}

// The Course page and the lesson lookup share ranking, examples, controls
// and keyboard behavior. The second is deliberately independent of history.
export function bindLookup(host, input, list, {allowed, refresh, overlay=false}) {
  let text, loading, examples, partial, held, pending;
  // A fast match can be on screen while the full index downloads. WebKit
  // can leave focus on the page during a link press. Replacing that link
  // between pointerdown and click silently cancels the student's selection.
  function showMore() {
    if (!pending || held || !list.isConnected || !input.value.trim() ||
        list.contains(document.activeElement) || host.querySelector("dialog[open]:not(.lesson-search)")) return;
    pending=false;
    refresh();
  }
  list.addEventListener("pointerdown", e=>{
    if (!loading || !e.isPrimary || e.button!==0) return;
    held?.abort();
    const press=held=new AbortController();
    const release=()=>{
      press.abort();
      // Let the native click run first, including links that open a new tab.
      setTimeout(()=>{
        if (held!==press) return;
        held=null;
        showMore();
      },0);
    };
    for (const type of ["pointerup","pointercancel","blur"])
      window.addEventListener(type,release,{capture:type!=="blur",signal:press.signal});
  });
  function expand() {
    if(loading || text && !partial)return;
    loading=Promise.all([loadSearchText(),loadPart(import.meta.url,"./examples.js?v=0e62e41bda").catch(()=>null)]).then(([data,library])=>{
      examples=library;
      loading=null;
      text=data;
      partial=!library || !searchComplete();
      pending=!!input.value.trim();
      showMore();
    });
  }
  input.onfocus=()=>{showMore();expand();};
  // A real lesson can have a running simulation. Keep it mounted, including
  // its controls and scroll position, while the learner opens more detail.
  function protectLinks(root) {
    if(!overlay || !root)return;
    for(const link of root.querySelectorAll("a:not([target])")){
      link.target="_blank";
      link.rel="noopener";
      const arrow=link.querySelector(".chev");
      if(arrow)arrow.textContent="↗";
      else link.append(" ↗");
      link.setAttribute("aria-label",link.textContent+" (opens in a new tab)");
    }
  }
  function show(trigger, match, dialog) {
    examples.showExample(host,trigger,match,dialog,overlay);
    if(overlay)protectLinks(dialog || host.querySelector(".concept-dialog"));
  }
  function definition(button, trigger) {
    const entry=dictionary.get(button.dataset.term);
    const src=sourceDetails(entry.src);
    const match=examples?.illustration(entry.term,allowed());
    const page=readingResult(entry.page);
    const lesson=page ? `<a class="lookup-link" href="/lesson/${esc(page.page)}"><span class="label">Open lesson</span>${esc(page.title)} <span class="chev" aria-hidden="true">→</span></a>` : "";
    const dialog=openStudyDialog(host,trigger,entry.term,`<p>${entry.def}</p>${src}${lesson}${match?examples.exampleButton(match):""}`);
    protectLinks(dialog);
    if(match){
      const button=dialog.querySelector(".concept-show");
      if(overlay)button.lastElementChild.textContent="→";
      button.onclick=()=>show(trigger,match,dialog);
    }
  }
  list.onclick=e=>{
    if(e.target.closest(".search-retry")) {
      input.focus({preventScroll:true});
      expand();
      refresh();
      return;
    }
    const button=e.target.closest("button[data-term]");
    if(button)definition(button,button);
  };
  input.onkeydown=e=>{
    if(e.key!=="Enter" || e.isComposing || !input.value.trim())return;
    e.preventDefault();
    const openFirst=()=>{
      const first=list.querySelector(".srow:not([target])");
      if(first?.dataset.term)definition(first,input);
      else if(first)first.click();
      else if(list.querySelector(".concept-show"))list.querySelector(".concept-show").click();
      else list.querySelector(".search-spelling,a[target]")?.focus();
    };
    if(!loading)return openFirst();
    const requested=input.value;
    loading.then(()=>{ if(input.value===requested && input===document.activeElement)openFirst(); });
  };
  return function results(q, filtered=false) {
    pending=false;
    if(text===undefined)expand();
    const ids=allowed();
    const target=lookupTarget(normalizeQuery(q));
    const rows=searchCourse(q,ids,text,target);
    const example=examples?.illustration(q,ids) || (target.example && examples?.illustration(target.example,ids));
    const ref=handbookPage(q);
    const source=ref ? `<a class="row srow" href="https://www.faa.gov/sites/faa.gov/files/21_phak_glossary.pdf#page=${ref}" target="_blank" rel="noopener noreferrer"><span class="code">FAA</span><span><span class="t">Pilot’s Handbook glossary</span><span class="s">Page G-${ref} · PDF · Opens in a new tab</span></span><span class="chev" aria-hidden="true">↗</span></a>` : "";
    const spelling=!partial && text && !rows.length && !source && !example && !filtered && examples?.spellingButton(input);
    const empty=loading ? "Searching lesson text…" : partial ? ""
      : filtered ? "No match in this subject. Clear the filter to search the full course."
      : "No match. Try fewer words or a different spelling.";

    // Group the strongest reading and a matching exercise without burying
    // other results. Keep the exact definition first, even for abbreviations.
    const lead=[];
    if(rows[0]?.w===-1 || rows[0]?.k==="Tool")lead.push(rows.shift());
    const reading=rows.find(row=>row.k==="Page" && row.w<1);
    if(reading)lead.push(rows.splice(rows.indexOf(reading),1)[0]);
    // A matched diagram can also be the recommended exercise. Put its
    // question here once so students don't open the same destination twice.
    const practice=practiceLink(target,example,reading);
    const index=practice ? rows.findIndex(row=>row.href===practice[1]) : -1;
    const promote=practice && !lead.some(row=>row.href===practice[1]);
    const exercise=!promote ? "" : index>=0 ? resultRow(rows.splice(index,1)[0]) : `<a class="lookup-link" href="${esc(practice[1])}"><span class="label">Practice</span>${esc(practice[0])} <span class="chev" aria-hidden="true">→</span></a>`;
    const total=rows.length+lead.length+Number(!!ref)+Number(!!example)+Number(!!exercise);
    const more=rows.length>1 && (lead.length || example) ? '<div class="lookup-more label">More results</div>' : "";
    list.innerHTML=`<div class="list-head section-gap"><span class="label">Results for “${esc(q)}”</span><span class="pct" role="status">${total}</span></div>`+
      (partial && !loading ? `<div class="lookup-partial"><span role="status">${text ? "Some results couldn’t load." : "Lesson text is unavailable. You can still search titles and terms."}</span><button class="btn search-retry" type="button">Retry search</button></div>` : "")+
      lead.map(resultRow).join("")+(example?examples.exampleButton(example):"")+exercise+more+
      rows.map(resultRow).join("")+source+(empty && !total && !spelling ? `<p class="dim mt">${empty}</p>` : "");
    if(spelling)list.append(spelling);
    if(example){
      const button=list.querySelector(".concept-show");
      if(overlay)button.lastElementChild.textContent="→";
      button.onclick=()=>show(button,example);
    }
    protectLinks(list);
  };
}

export function openLookup(host, trigger) {
  if(!trigger.isConnected || host.querySelector(".lesson-search[open]"))return;
  const dialog=openStudyDialog(host,trigger,"Search the course",`
    <div class="lookup-field"><input type="search" aria-label="Search the course" placeholder="Ask a question or look up a term" enterkeyhint="search" autocomplete="off"></div>
    <div class="lookup-results"></div>`);
  // A definition may open above this dialog. Each needs its own label.
  dialog.querySelector("h2").id="lookup-title";
  dialog.setAttribute("aria-labelledby","lookup-title");
  dialog.classList.add("lesson-search");
  const input=dialog.querySelector("input");
  const list=dialog.querySelector(".lookup-results");
  const results=bindLookup(host.closest("main") || host,input,list,{allowed:()=>ORDER, refresh, overlay:true});
  function refresh(){
    const q=input.value.trim();
    if(q)results(q);
    else list.innerHTML='<p class="lookup-hint">Try “keel effect”, “BKN025” or “How much fuel do I need?”</p><p class="lookup-hint">Explore a definition or diagram here. Links marked ↗ open in a new tab so you can keep your place.</p>';
    dialog.scrollTop=0;
  }
  input.oninput=refresh;
  refresh();
  input.focus({preventScroll:true});
}
