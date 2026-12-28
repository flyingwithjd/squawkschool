// Tappable plain-language terms for the Radio Trainer (same look as the main course's glossary popovers).
import { RADIO_TERMS, TERM_PATTERNS } from "../data/terms.js?v=ec6c4cd733";
import { esc } from "../../js/core/util.js?v=ec6c4cd733";

const COMBINED = new RegExp(TERM_PATTERNS.map(([, re]) => `(${re.source})`).join("|"), "gi");

const normalized=s=>s.toLowerCase().replace(/[’'“”"?.]/g,"").replace(/[\s/-]+/g," ").trim();
const aliases={
  "transponder code":"squawk","squawk code":"squawk","say again squawk":"say again","say again heading":"say again",
  "say again altitude":"say again","say again departure frequency":"say again","say again frequency":"say again",
  "youll call my base":"call your base","youll call our base":"call your base","will call your base":"call your base",
  "will call my base":"call your base","will call our base":"call your base",
  "report base":"report","report right base":"report","report left base":"report","report midfield":"report",
  "left 360":"360","right 360":"360","three sixty":"360","orbit":"360","360 for spacing":"360",
  "maintain visual separation":"visual separation","caution wake turbulence":"wake turbulence",
  "stand by":"standby","affirm":"affirmative","goaround":"go-around","tng":"touch and go","luaw":"line up and wait",
  "read back":"readback","with the numbers":"have numbers","have the numbers":"have numbers","say it again":"say again",
  "land and hold short":"LAHSO","land and hold short operations":"LAHSO","hold your position":"hold position",
  "holding position":"hold position","progressive":"progressive taxi","progressive taxi instructions":"progressive taxi",
  "continue approach":"continue","continue your approach":"continue","remain on this frequency":"remain this frequency",
  "stay with me":"remain this frequency","this frequency":"remain this frequency","staying with you":"with you",
  "frequency change":"frequency change approved","change to my freq":"change to my frequency",
  "clear to land":"cleared to land","cleared for take off":"cleared for takeoff","clear for takeoff":"cleared for takeoff",
  "say your position":"say position","say your altitude":"say altitude","say your intentions":"say intentions",
  "say your parking":"say parking","say your direction of flight":"say direction of flight",
  "hold short line":"hold short","holding short":"hold short","the 45":"45°","45 degree exit":"45° exit",
  "alternate midfield entry":"direct midfield","45 entry":"45°","the forty five":"45°","forty five entry":"45°",
  "tear drop":"teardrop","teardrop to the 45":"teardrop","teardrop to 45":"teardrop","teardrop to the forty five":"teardrop",
  "no joy":"negative contact","looking for traffic":"negative contact","call sign":"callsign","tail number":"callsign",
  "short callsign":"callsign","last three":"callsign","last 3":"callsign","class delta":"Class D","class charlie":"Class C",
  "full callsign":"callsign","abbreviated callsign":"callsign","shorten callsign":"callsign",
  "class bravo":"Class B","vfr flight following":"flight following","cleared for the option":"the option","option":"the option",
  "contact ground":"contact","monitor ground":"monitor","right crosswind":"crosswind","left crosswind":"crosswind"
};
let lookup;
// Use the same question in Find a call and the Guide. Strip conversational
// openings only in search. Never apply these guesses to a graded transmission.
export function lookupPhrase(phrase){
  const s=normalized(phrase)
    .replace(/^(?:what (?:does|is|do|should|would|can)|whats|define) /,"")
    .replace(/ (?:mean|meaning|stand for)$/,"")
    .replace(/\b(?:well|ill|i will|we will) report (?=right base|left base|base|midfield)/g,"report ")
    .replace(/\blast (?:three|3)(?: (?:digits?|numbers?|letters?|characters?))?\b/g,"last three")
    .replace(/\b(?:call ?sign|tail number|aircraft id)\b/g,"callsign");
  if(/^(?:november|n number|n numbers)$/.test(s))return "callsign";
  if(/\b(?:skyhawk|cessna|november|n number|(?:aircraft|airplane|plane) (?:type|prefix)|prefix)\b/.test(s) &&
      /\b(?:say|include|use|omit|skip|drop|need|leave out|leave off|without)\b/.test(s))return "short callsign";
  if(/\blast three\b/.test(s) && /\b(?:say|can|use|callsign|when|abbreviate)\b/.test(s))return "last three";
  if(/\bcallsign\b/.test(s) && /\b(?:where|how|when|should|do i|can i|to say|put|use|give|allowed)\b/.test(s)){
    return /\b(?:abbreviate|shorten|short|abbreviated)\b/.test(s)?"short callsign":"callsign";
  }
  return s.replace(/^(?:how to |(?:(?:how|when|where) )?(?:(?:should|would|do|can|could|must) )?(?:i|we|you) (?:need to |have to )?)/,"")
    .replace(/^(?:say (?!(?:again|heading|direction|position|parking|intentions|altitude|type|request)\b)|announce |ask (?:for )?|tell |make (?:a )?(?:radio )?call (?:for )?)/,"")
    .replace(/^(?:when|if|while) (?:im |were |i am |we are |i |we )/,"");
}
// No extra glossary to navigate. The very same definition is shown
// when a student types the term into the situation or reference search.
export function radioDefinition(phrase){
  const term=lookupPhrase(phrase);
  if(!term)return;
  if(!lookup){
    lookup=new Map();
    for(const [key,value] of Object.entries(RADIO_TERMS)){
      lookup.set(normalized(key),value);
      lookup.set(normalized(value.term),value);
    }
    for(const [alias,key] of Object.entries(aliases))lookup.set(alias,RADIO_TERMS[key]);
  }
  return lookup.get(term);
}

/** Escape plain text and wrap the first use of each known term in a tappable button. */
export function termify(text, seen = new Set()) {
  const s = String(text ?? "");
  let out = "";
  let last = 0;
  COMBINED.lastIndex = 0;
  let m;
  while ((m = COMBINED.exec(s))) {
    const idx = m.slice(1).findIndex((g) => g !== undefined);
    const [key, re] = TERM_PATTERNS[idx];
    // Case-sensitive patterns (acronyms) must match their own case.
    if (!re.flags.includes("i") && !new RegExp(`^(?:${re.source})$`).test(m[0])) continue;
    if (seen.has(key) || !RADIO_TERMS[key]) continue;
    seen.add(key);
    out += esc(s.slice(last, m.index)) + `<button type="button" class="gl auto rd-term" data-rterm="${esc(key)}">${esc(m[0])}</button>`;
    last = m.index + m[0].length;
  }
  return out + esc(s.slice(last));
}

let popEl = null;
let openBtn = null;
export function initTermPopovers() {
  if (popEl) return;
  popEl = document.createElement("div");
  popEl.className = "pop rd-pop";
  popEl.id = "radio-definition";
  popEl.setAttribute("role", "dialog");
  popEl.setAttribute("aria-label", "Definition");
  popEl.hidden = true;
  document.body.appendChild(popEl);
  let anchor;
  const close = () => { popEl.hidden = true; if (openBtn) openBtn.setAttribute("aria-expanded", "false"); openBtn = null; };
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-rterm]");
    if (!b) { if (!e.target.closest || !e.target.closest(".rd-pop")) close(); return; }
    e.preventDefault();
    e.stopPropagation();
    if (openBtn === b) return close();
    const t = RADIO_TERMS[b.dataset.rterm];
    if (!t) return;
    close();
    popEl.innerHTML = `<span class="label">${esc(t.term)}</span><div class="pdef">${esc(t.def)}</div>${t.src ? `<span class="src">${esc(t.src)}</span>` : ""}`;
    popEl.hidden = false;
    openBtn = b;
    b.setAttribute("aria-controls",popEl.id);
    b.setAttribute("aria-expanded", "true");
    const r = b.getBoundingClientRect();
    anchor = r;
    const pw = Math.min(360, innerWidth - 24);
    popEl.style.width = pw + "px";
    popEl.style.left = Math.min(innerWidth - pw - 12, Math.max(12, r.left + r.width / 2 - pw / 2)) + "px";
    // On a phone the radio panel sits below the map. Use that space
    // for definitions when possible so the student can still transmit.
    const message=b.closest(".fs-atc-txt")?.getBoundingClientRect();
    const above=r.top-20, below=innerHeight-r.bottom-20;
    popEl.style.maxHeight=Math.max(100,above,below)+"px";
    const ph = popEl.offsetHeight;
    const up=above>=ph && (b.closest(".fs-console") || below<ph);
    const top=message && message.top>=ph+20 ? message.top : r.top;
    const bottom=message && innerHeight-message.bottom>=ph+20 ? message.bottom : r.bottom;
    popEl.style.top = Math.max(12,Math.min(innerHeight-ph-12,up?top-ph-8:bottom+8))+"px";
  }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openBtn) {
      e.stopPropagation();
      close();
    }
  },true);
  // Mobile browsers may deliver a queued scroll event after the tap.
  // Dismiss the definition only when its term actually moves out from under it.
  window.addEventListener("scroll", e=>{
    if(!openBtn || e.target===popEl)return;
    const r=openBtn.getBoundingClientRect();
    if(!openBtn.isConnected || r.left!==anchor.left || r.top!==anchor.top)close();
  }, {capture:true,passive:true});
  window.addEventListener("resize",close);
}
