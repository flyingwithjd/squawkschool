import { sourceDetails } from "./publications.js?v=9f2f476199";
import { GLOSSARY } from "../../data/glossary.js?v=9f2f476199";
import { esc } from "./util.js?v=9f2f476199";
const norm = (k) => k.toLowerCase().replace(/[’']/g, "'").trim();
export const G = Object.fromEntries(Object.entries(GLOSSARY).map(([k, v]) => [norm(k), { term: k, ...v }]));
// Other spellings that point at one entry (VSO is often written VS0; ACS is the short name).
const ALIAS = { "flight service": "fss", "5 cs": "five cs", "five c's": "five cs", "lights, camera, action": "lights camera action", "aviate, navigate, communicate": "aviate navigate communicate", vso: "vs0", acs: "airman certification standards", vmc: "vmc (speed)", "best glide": "vg", "best glide speed": "vg", "nav lights": "position lights", "navigation lights": "position lights", strobes: "strobe lights", "flashing beacon": "beacon", "anti-collision beacon": "beacon" };
const find = (k) => { k = norm(k); if (Object.hasOwn(ALIAS, k)) k = ALIAS[k]; if (Object.hasOwn(G, k)) return k; return [k.replace(/s$/, ""), k.replace(/es$/, ""), k.replace(/ies$/, "y")].find((x) => Object.hasOwn(G, x)) || null; };
export function term(key) { const k = find(key); return k ? G[k] : null; }
export const glossaryHref = (k) => "/glossary?term=" + encodeURIComponent(norm(k).replace(/\s+/g, "-"));
// [[term]] or [[shown text|glossary key]] -> tappable popover term
const TERMS = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
// A self-contained diagram keeps the term label without opening the page's glossary.
export function plainTerms(html) { return String(html || "").replace(TERMS, "$1"); }
export function rich(html) { return String(html || "").replace(TERMS, (m, a, b) => { const k = find(b || a); if (!k) { console.warn("glossary missing:", norm(b || a)); return a; } return `<button type="button" class="gl" data-term="${esc(k)}" aria-controls="pop" aria-expanded="false">${a}</button>`; }); }

// Auto-terms: abbreviations in lesson prose get a subtle dotted underline that opens the same popover.
// Link the first use in prose. A glossary button inside a summary, label
// or other control would steal the tap meant to expand or operate it.
// Plain "VR" and "VMC" are skipped (VR routes, visual meteorological conditions); the V<sub>R</sub> form is unambiguous.
const PLAIN = { TACAN:"tactical air navigation", FDC:"fdc notam", SIGWX:"significant weather prognostic", VSO: "vs0", VS0: "vs0", VS1: "vs1", VFE: "vfe", VNO: "vno", VNE: "vne", VA: "va", VX: "vx", VY: "vy", VG: "vg", VREF: "vref", VYSE: "vyse", VLE: "vle", VLO: "vlo", KIAS: "kias", KCAS: "kcas", KTAS: "ktas", POH: "poh", AFM: "afm", ACS: "airman certification standards", MSL: "msl", AGL: "agl",
  TPA: "traffic pattern altitude", SLD:"supercooled large drops", HSI: "horizontal situation indicator", AVIATES: "av1ate", CIGAR: "cigars", LAA: "local airport advisory", HS: "hot spot", ADC: "air data computer" };
// V<sub>XX</sub>: the subscript letters name the speed
const SUB = { SO: "vs0", S0: "vs0", "S1": "vs1", S: "vs", FE: "vfe", NO: "vno", NE: "vne", A: "va", X: "vx", Y: "vy", R: "vr", G: "vg", REF: "vref", YSE: "vyse", MC: "vmc (speed)", LE: "vle", LO: "vlo" };
// Every other abbreviation that has its own glossary entry (key = the letters) is tapped the same way.
// Ambiguous letters (VR, VMC, TC, NAV, IR, DC, ID, switch and TAF codes) stay out; tests/acronyms.mjs keeps this list honest.
export const ABBR = ["NOTAM-D", "STC", "ALTS", "RWSL", "GAMA", "MCP", "WPC", "NWS", "FAA", "CFR", "FAR", "AIM", "PHAK", "AFH", "AC", "VFR", "IFR", "MVFR", "LIFR", "IMC", "ATC", "CFI", "PIC", "NTSB", "ICAO", "NOAA", "UTC", "CONUS", "SM", "NM", "RPM", "GPH", "OAT", "CHT", "EGT", "ISA", "IAS", "CAS", "TAS", "GS", "WCA", "ETA", "ETE", "CG", "AOA", "ASI", "VSI", "IVSI", "PFD", "MFD", "EFB", "ADM", "SRM", "CRM", "CFIT", "TUC", "DCS", "CO", "AME", "PAVE", "CARE", "TEAM", "DECIDE", "ABCDE", "ANDS", "AV1ATE", "ARROW", "NWKRAFT", "CIGARS", "GUMPS", "TVMDC", "FCC", "SAFETY", "ELT", "AD", "SAIB", "MEL", "TCDS", "TSO", "NOTAM", "TFR", "SFRA", "MOA", "MTR", "CFA", "NSA", "GPS", "RNAV", "RAIM", "VOR", "VORTAC", "NDB", "DME", "ILS", "CDI", "OBS", "ADS-B", "UAT", "TIS-B", "FIS-B", "IDENT", "ATIS", "ASOS", "AWOS", "FSS", "MULTICOM", "GFA", "CVA", "CWA", "SPC", "TSTM", "MEF", "TAC", "WAC", "MAYDAY", "PAN-PAN", "TH", "MH", "CH", "MC", "CC", "E6B", "VOT", "SOP", "PSI",
  "VASI", "PAPI", "REIL", "CTAF", "UNICOM", "METAR", "TAF", "PIREP", "AIRMET", "SIGMET", "G-AIRMET", "TRSA", "AHRS", "IMSAFE", "NEXRAD", "ATCRBS", "LAHSO", "ALD", "NASA", "ASRS", "WINGS", "ATP", "RVR", "SPECI", "KOEL", "SUA", "SFC", "RP", "PARE"];
for (const a of ABBR) PLAIN[a] = a.toLowerCase();
export { PLAIN };
// Include any leading separator in the match so engines without RegExp
// lookbehind can still load lessons. Only the token becomes a button.
// A plural s is fine. Keep codes like IO-360 intact.
const tokens = Object.keys(PLAIN).sort((a, b) => b.length - a.length).join("|");
const RX = "(?:^|[^\\w-])((" + tokens + ")s?)(?!\\w|-[A-Z0-9])";
const RE = new RegExp(RX, "g"), RE1 = new RegExp(RX);
const SKIP = ".gl,a,button,summary,label,select,[role=button],.src,code,svg,h1,h2,h3,h4,.label,.qtext,.choice,.viz,input,textarea,[data-noterms]";
const BLOCK = "p,li,td,th,dd,dt,figcaption,.note";
const mk = (k, html) => { const b = document.createElement("button"); b.type = "button"; b.className = "gl auto"; b.dataset.term = k; b.setAttribute("aria-controls", "pop"); b.setAttribute("aria-expanded", "false"); b.innerHTML = html; return b; };
export function autoTerms(root) {
  if (!root || typeof document === "undefined") return root;
  const seen = new WeakMap(); const once = (node, k) => { const blk = node.parentElement?.closest(BLOCK) || root; let s = seen.get(blk); if (!s) seen.set(blk, (s = new Set())); if (s.has(k)) return false; s.add(k); return true; };
  // Mark terms the lesson already links with [[...]] so the same paragraph does not get a second underline.
  root.querySelectorAll(".gl[data-term]").forEach((b) => once(b, b.dataset.term));
  // 1. V<sub>XX</sub>
  root.querySelectorAll("sub").forEach((sub) => {
    if (sub.closest(SKIP)) return; const prev = sub.previousSibling; const k = SUB[sub.textContent.trim().toUpperCase()];
    if (!k || !G[k] || !prev || prev.nodeType !== 3 || !/(^|[^A-Za-z])V$/.test(prev.nodeValue) || !once(sub, k)) return;
    prev.nodeValue = prev.nodeValue.slice(0, -1); const b = mk(k, "V<sub>" + esc(sub.textContent) + "</sub>"); sub.replaceWith(b);
  });
  // 2. plain abbreviations
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) && RE1.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const txt = n.nodeValue; RE.lastIndex = 0; let m, last = 0; const frag = document.createDocumentFragment(); let hit = false;
    while ((m = RE.exec(txt))) {
      const [, word, base] = m, k = PLAIN[base];
      if (!G[k] || !once(n, k)) continue;
      frag.append(txt.slice(last, RE.lastIndex - word.length), mk(k, word));
      last = RE.lastIndex;
      hit = true;
    }
    if (hit) { frag.append(txt.slice(last)); n.replaceWith(frag); }
  }
  return root;
}

// A lesson can offer a direct route from a definition to the matching
// illustration. Only show it while that illustration is actually mounted.
const illustrations = new WeakMap();
export function illustrateTerms(figure, names, select) {
  const section = figure.closest(".sec");
  if (section) illustrations.set(section, { figure, names, select });
}
export function showPart(section, term) {
  const drawing = illustrations.get(section);
  const part = drawing?.names.get(term);
  if (part && drawing.figure.isConnected) drawing.select(part, null);
}
let returning = false;
function restoreTerm(b) {
  returning = true;
  try { b.focus({preventScroll:true}); } finally { returning = false; }
}
let open = null, pinned = false, tOpen = 0, tClose = 0;
// Load this listener with the first view that imports rich terms. Node also
// uses this module to validate the glossary without a browser.
const popup = typeof document !== "undefined" && document.getElementById("pop");
if (popup && !popup.dataset.termsBound) initPopovers(popup);
function initPopovers(pop) {
  pop.dataset.termsBound = "1";
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  pop.setAttribute("aria-label", "Definition");
  let anchorY=0;
  const show = (b, pin) => {
    const k = b.dataset.term, g = G[k]; if (!g) return; clearTimeout(tOpen); clearTimeout(tClose);
    if (open && open !== b) open.setAttribute("aria-expanded", "false");
    const current = b.closest("[data-reading-page]")?.dataset.readingPage;
    const lesson = current && g.page && current !== g.page
      ? ["/lesson/"+g.page, "Open lesson"] : !current ? g.more : null;
    pop.innerHTML = `<span class="label">${esc(g.term)}</span><div class="pdef">${g.def}</div><span class="plinks"><a href="${glossaryHref(k)}">Full glossary entry</a>${lesson ? `<a href="${esc(lesson[0])}">${esc(lesson[1])} →</a>` : ""}</span>${sourceDetails(g.src)}`;
    const diagram = illustrations.get(b.closest(".sec"));
    const part = diagram?.names.get(k);
    if (part && diagram.figure.isConnected) {
      const locate = document.createElement("button");
      locate.type = "button";
      locate.textContent = "Show on airplane";
      locate.onclick = () => {
        close();
        diagram.select(part, () => {
          if (!b.isConnected) return;
          b.scrollIntoView({block:"center",behavior:"instant"});
          restoreTerm(b);
        });
      };
      pop.querySelector(".plinks").prepend(locate);
    }
    pop.hidden = false; pop.scrollTop = 0; open = b; pinned = !!pin; b.setAttribute("aria-expanded", "true"); place(b);
  };
  const place = (b) => {
    const r = b.getBoundingClientRect();
    anchorY = r.top;
    // Keep both navigation bars usable, including the phone's bottom bar
    // and its safe-area inset. Measure the bars after any rotation.
    const nav = document.getElementById("nav");
    const top = document.getElementById("top")?.getBoundingClientRect().bottom || 0;
    const rail = document.querySelector(".reader > .prog")?.getBoundingClientRect();
    const ceiling = (rail && rail.top <= top + 1 ? Math.max(top, rail.bottom) : top) + 8;
    const floor = (nav && getComputedStyle(nav).position === "fixed" ? nav.getBoundingClientRect().top : innerHeight) - 8;
    const above = r.top - 10 - ceiling, below = floor - r.bottom - 10;
    const left = r.left - 22, right = innerWidth - r.right - 22;
    // On a landscape phone use the wider side of the word if neither
    // vertical gap fits a definition. Keep keyboard focus in sight.
    const beside = Math.max(above, below) < 180 && Math.max(left, right) >= 250;
    const pw = Math.min(380, beside ? Math.max(left, right) : innerWidth - 24);
    const x = beside ? (right >= left ? r.right + 10 : r.left - pw - 10) : r.left + (r.width - pw) / 2;
    pop.style.width = pw + "px";
    pop.style.left = Math.min(innerWidth - pw - 12, Math.max(12, x)) + "px";
    const room = beside ? floor - ceiling : Math.min(floor - ceiling, Math.max(above, below));
    pop.style.maxHeight = Math.max(64, room) + "px";
    const ph = pop.offsetHeight;
    const y = beside ? r.top + (r.height - ph) / 2
      : below >= ph || below >= above ? r.bottom + 10 : r.top - ph - 10;
    pop.style.top = Math.max(ceiling, Math.min(y, floor - ph)) + "px";
  };
  const close = (refocus) => { clearTimeout(tOpen); if (!open) return; const b = open; pop.hidden = true; pop.querySelector(".plinks button")?.remove(); open = null; pinned = false; b.setAttribute("aria-expanded", "false"); if (refocus && b.isConnected) restoreTerm(b); };
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".gl");
    if (!b) { if (open && !e.target.closest("#pop")) close(); if (e.target.closest("#pop a")) close(); return; }
    e.preventDefault(); if (open === b && pinned) return close(); show(b, true);
  });
  if (canHover) {
    document.addEventListener("mouseover", (e) => { const b = e.target.closest(".gl"); if (b && !pinned) { clearTimeout(tClose); if (open !== b) { clearTimeout(tOpen); tOpen = setTimeout(() => show(b, false), 180); } } else if (e.target.closest("#pop")) clearTimeout(tClose); });
    document.addEventListener("mouseout", (e) => { const from = e.target.closest(".gl, #pop"); const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".gl, #pop"); if (!from || (to && (to === open || to.id === "pop"))) return; clearTimeout(tOpen); if (open && !pinned) tClose = setTimeout(() => close(), 220); });
  }
  // A compound reference can grow after the popover was positioned.
  pop.addEventListener("toggle", event => {
    if (open && event.target.matches(".answer-refs")) place(open);
  }, true);
  // Safari can blur the term before a mouse click focuses a popover action.
  pop.addEventListener("pointerdown", () => { if (open) { clearTimeout(tClose); pinned = true; } });
  // Keyboard: focusing a term opens it; moving focus out of both the term and the popover closes it.
  document.addEventListener("focusin", (e) => { const b = e.target.closest && e.target.closest(".gl"); if (!returning && b && b.matches(":focus-visible")) show(b, false); });
  document.addEventListener("focusout", (e) => { setTimeout(() => { const a = document.activeElement; if (open && !pinned && !(a && (a === open || a.closest("#pop")))) close(); }, 0); });
  addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") return close(true);
    if (e.key !== "Tab") return;
    // Enter pins a definition so Tab reaches its links. Passing through
    // the paragraph with Tab alone should not add two stops per term.
    const action = pop.querySelector(pinned ? ".plinks :first-child" : ".plinks button");
    if (!action) return;
    if (e.target === open && !e.shiftKey) {
      e.preventDefault();
      clearTimeout(tClose);
      pinned = true;
      action.focus();
    } else if (e.target.closest?.("#pop")) {
      // Safari can skip ordinary links between focusable controls. Step
      // through the visible actions in both directions, without trapping Tab.
      const controls = [...pop.querySelectorAll(".plinks > *, .answer-ref a, .answer-refs > summary, .answer-refs[open] a")];
      const next = controls[controls.indexOf(e.target) + (e.shiftKey ? -1 : 1)];
      if (next) {
        e.preventDefault();
        next.focus();
      } else {
        if (e.shiftKey) e.preventDefault();
        close(true);
      }
    }
  });
  // A queued scroll from “Back to reading” can arrive after a student
  // reopens a definition with the keyboard. Only dismiss if the word moved.
  addEventListener("scroll", () => {
    if (open && !pop.matches(":hover") && Math.abs(open.getBoundingClientRect().top-anchorY) > 1) close();
  }, {passive:true});
  addEventListener("resize", () => open && place(open));
  addEventListener("sqs:route", () => close());
}
