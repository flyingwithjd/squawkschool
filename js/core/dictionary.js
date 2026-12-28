// Lessons keep their small, synchronous vocabulary. Only the glossary and
// students who actually search request the extended reference vocabulary.
import { loadPart } from "./util.js?v=ca0d48736e";
import { G, term } from "./rich.js?v=ca0d48736e";

export const dictionary = new Map(Object.entries(G));
const names = new Map();
// Fold subscripts before stripping punctuation. Pasting CO₂ from a definition
// must still mean carbon dioxide, and Δ needs to survive the ASCII word index.
export const foldSymbols = s => s.normalize("NFKC").replace(/[Δδ]/g," delta ");
export const searchText = s => foldSymbols(s).toLowerCase()
  .replace(/\b(?:[a-z]\.)+[a-z]\b\.?/g, m => m.replace(/\./g, ""))
  .replace(/[’']/g, "").replace(/&/g, " and ")
  .replace(/[^a-z0-9]+/g, " ").trim();
// Punctuation distinguishes electrical A.C. from an advisory circular (AC).
export const normalizeQuery = q => searchText(q.replace(/\ba\.c\b\.?/gi,"alternating current"))
  .replace(/^(?:what (?:is|are|does)|how (?:do i|to)|explain|define) (?:a |an |the )?/, "")
  .replace(/\s+mean$/, "");
const normalize = s => foldSymbols(s).toLowerCase().replace(/[^a-z0-9]/g, "");
function index(name, key) {
  const token = normalize(name);
  if (token && !names.has(token)) names.set(token, key);
}
for (const [key, value] of dictionary) index(value.term, key);
// Core entries can supply synonyms too. An abbreviation on a study card
// should resolve even before the optional reference download completes.
for (const [key, entry] of dictionary) {
  for (const alias of entry.also || []) index(alias, key);
}

let request;
export function loadDictionary() {
  return request ??= loadPart(import.meta.url,"../../data/handbook-terms.js?v=ca0d48736e").then(({entries, alternateNames}) => {
    for (const entry of entries) {
      const key = entry.term.toLowerCase();
      dictionary.set(key, entry);
      index(entry.term, key);
    }
    function register(key, names) {
      const entry = dictionary.get(key);
      if (!entry) return;
      const also = new Set([...(entry.also || []), ...names]);
      // Both "ASOS" and "Automated Surface Observing System (ASOS)"
      // should find the same article. Only recognize a known pairing.
      for (const n of also) {
        index(n, key);
        if (/^[A-Z\d/-]{1,9}$/.test(n)) index(entry.term + n, key);
        if (/^[A-Z\d/-]{1,9}$/.test(entry.term)) index(n + entry.term, key);
      }
      dictionary.set(key, {...entry, also: [...also]});
    }
    // Keep textbook typos from stealing a real abbreviation. A.C. is
    // electrical. AC in a regulatory context means advisory circular.
    for (const entry of entries) register(entry.term.toLowerCase(), entry.also);
    for (const row of alternateNames) {
      const [name, ...also] = row.split("|");
      register(name.toLowerCase(), also);
    }
    return dictionary;
  }).catch(() => { request = null; return null; });
}

export function findDefinition(raw) {
  const q = raw.trim().toLowerCase();
  if (/^a\.c\.?$/.test(q) && dictionary.has("alternating current")) return "alternating current";
  if (dictionary.has(q)) return q;
  const s = normalize(q);
  if (!s) return;
  const exact = names.get(s);
  if (exact) return exact;
  const legacy = term(q);
  return legacy?.term?.toLowerCase() || names.get(s.replace(/s$/, "")) || names.get(s.replace(/es$/, ""));
}

// Only consult the local dictionary for an empty result. Offer a single,
// explicit correction. Avoid changing aircraft types, numbers and acronyms.
function oneEdit(a,b) {
  if (a.length>b.length) [a,b]=[b,a];
  if (a.length<3 || b.length<4 || b.length-a.length>1) return false;
  let i=0;
  while (i<a.length && a[i]===b[i]) i++;
  if (a.length<b.length) return a.slice(i)===b.slice(i+1);
  if (i===a.length) return false;
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}
let spellings;
export function spellingSuggestion(raw) {
  if (raw.length>72 || /[^a-z ?-]/i.test(raw)) return;
  const query=normalizeQuery(raw);
  if (query.length<5 || findDefinition(query)) return;
  if (!spellings || spellings.size!==dictionary.size) {
    const groups=new Map();
    for (const entry of dictionary.values()) for (const name of [entry.term,...(entry.also||[])]) {
      if (/[^a-z -]/i.test(name) || !/[a-z]/.test(name)) continue;
      const tokens=name.match(/[a-z]+/gi);
      const words=tokens.map(word=>word.toLowerCase());
      if (!groups.has(words.length)) groups.set(words.length,[]);
      groups.get(words.length).push({words,tokens,entry,name});
    }
    spellings={size:dictionary.size,groups};
  }
  const input=query.split(" ");
  let best;
  for (const {words,tokens,entry,name} of spellings.groups.get(input.length)||[]) {
    const i=words.findIndex((w,i)=>w!==input[i]);
    if (i<0) return;
    if (words[i].length<4 || /[A-Z]{2}/.test(tokens[i]) || !oneEdit(input[i],words[i])) continue;
    if (words.some((w,j)=>j!==i && w!==input[j])) continue;
    if (best && best.entry!==entry) return;
    // Keep the exact phrase the student almost typed, even for a synonym.
    best??={entry,name};
  }
  return best?.name;
}
