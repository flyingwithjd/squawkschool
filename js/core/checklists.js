// Training progress lives in the normal local backup, independently of
// course completion and grading. A new edition or start condition is a
// different rehearsal. Never carry a checked item across aircraft.
import { S, save } from "./store.js?v=47afdaca80";
import { preferredPanel } from "./skyhawk.js?v=47afdaca80";
import { book, emergencies, scenarios } from "../../data/checklists/catalog.js?v=47afdaca80";

export function checklistStyle(){
  if(document.getElementById("checklist-style")) return;
  const link = document.createElement("link");
  link.id = "checklist-style";
  link.rel = "stylesheet";
  link.href = new URL("../../css/checklists.css",import.meta.url).href + new URL(import.meta.url).search;
  document.head.append(link);
}
const version = 1;
const record = obj => !!obj && typeof obj === "object" && !Array.isArray(obj);
function progress(){
  const a = S().checklists;
  return record(a) && a.version === version && record(a.phases) ? a : {version, phases:{}};
}
export const aircraft = () => preferredPanel();
export function selectedScenario(id,panel){
  const choices=scenarios[id];
  if(!choices)return "";
  const last=progress()["case-"+panel+"-"+id];
  return choices.find(([k])=>k===last)?.[0] || choices[0][0];
}
const key = (id,panel,variant) => panel+"-"+id+(variant?"-"+variant:"");
export function readPhase(id,panel,variant=selectedScenario(id,panel)){
  const saved = progress().phases[key(id,panel,variant)];
  if(!record(saved) || !["done","held","issues"].every(k=>Array.isArray(saved[k])) ||
      !Number.isInteger(saved.total) || saved.total<1 || saved.total>150 ||
      saved.done.length+saved.held.length>saved.total || saved.issues.length>saved.held.length) return null;
  // The hub shows counts before it lazy-loads the lines. A malformed backup
  // must never make a partial rehearsal look complete.
  const marked=[...saved.done,...saved.held];
  if(marked.some(v=>typeof v!=="string" || !/^[a-z][a-z0-9]*$/.test(v)) ||
      new Set(marked).size!==marked.length ||
      new Set(saved.issues).size!==saved.issues.length ||
      saved.issues.some(v=>!saved.held.includes(v)))return null;
  return saved;
}
export function writePhase(id,panel,variant,value){
  const data=progress();
  data.phases[key(id,panel,variant)] = value;
  if(scenarios[id])data["case-"+panel+"-"+id]=variant;
  if(!emergencies.includes(id))data["last-"+panel]=id;
  S().checklists=data;
  save(true);
}
export function lastPhase(panel){
  const id=progress()["last-"+panel];
  return Object.hasOwn(book,id) && readPhase(id,panel) ? id : null;
}
// Completed walks rotate the examples. Restarting mid-walk keeps the same
// airplane, so an interruption or reset cannot reroll a discrepancy.
export function walkExample(panel){
  const n=progress()["example-"+panel];
  return Number.isSafeInteger(n)&&n>0 ? n : 0;
}
export function nextWalk(panel){
  const value=readPhase("walk",panel);
  if(!value || value.done.length!==value.total)return;
  progress()["example-"+panel]=walkExample(panel)+1;
}
const flightRecord = (k,panel) => k.startsWith(panel+"-") && !emergencies.includes(k.split("-")[1]);
export function hasFlightProgress(panel){
  return Object.keys(progress().phases).some(k=>flightRecord(k,panel));
}
// Remove only the sheet whose count the student sees. Keep the selected
// scenario so reopening it never substitutes another branch's progress.
export function clearPhase(id,panel,variant=selectedScenario(id,panel)){
  if(id==="walk")nextWalk(panel);
  const data=progress();
  delete data.phases[key(id,panel,variant)];
  if(data["last-"+panel]===id && !readPhase(id,panel))delete data["last-"+panel];
  S().checklists=data;
  save(true);
}
export function clearRehearsal(panel){
  nextWalk(panel);
  const data=progress();
  for(const k of Object.keys(data.phases)){
    if(flightRecord(k,panel))delete data.phases[k];
  }
  delete data["case-"+panel+"-start"];
  delete data["last-"+panel];
  S().checklists=data;
  save(true);
}

// Navigation uses stable line IDs, including after jumping via the plan.
// Held lines are visited after unchecked ones, never counted as verified.
export function checklistState(groups,saved) {
  const list = groups.flatMap(({title,items},station)=>items.map(line=>({...line,station,area:title})));
  const ids = list.map(line=>line.id);
  const valid = id=>ids.includes(id);
  const selected = k => new Set(Array.isArray(saved?.[k]) ? saved[k].filter(valid) : []);
  const held=selected("held"), issues=selected("issues"), done=selected("done");
  const findings=selected("findings");
  for(const line of list){
    if(line.task?.kind!=="inspect"){
      issues.delete(line.id);
      findings.delete(line.id);
    }else if(issues.has(line.id)){
      held.add(line.id);
      findings.add(line.id);
    }
  }
  for(const id of held)done.delete(id);
  const samples = {};
  for(const line of list)if(line.task?.kind==="inspect"){
    const old = saved?.samples?.[line.id];
    samples[line.id] = issues.has(line.id) || (!done.has(line.id) && (typeof old==="boolean" ? old : line.task.fault));
  }
  let index=Math.max(0,ids.indexOf(saved?.active));
  const item = ()=>list[index];
  const unchecked = line=>!done.has(line.id) && !held.has(line.id);
  function jump(id){if(valid(id))index=ids.indexOf(id)}
  function area(station){
    const lines = list.filter(line=>line.station===station);
    jump((lines.find(unchecked) || lines.find(line=>held.has(line.id)) || lines[0])?.id);
  }
  function next(){
    const order=[...list.slice(index+1),...list.slice(0,index)];
    // Put remaining findings together instead of cycling through two flags forever.
    const target = order.find(unchecked);
    if(target) jump(target.id);
    return !!target;
  }
  function mark(status) {
    const {id}=item();
    if(issues.has(id))return;
    held.delete(id); done.delete(id);
    if(status==="issue" && item().task?.kind==="inspect"){
      issues.add(id);
      findings.add(id);
    }
    if(status==="held" || status==="issue")held.add(id);
    if(status==="done" && !samples[id])done.add(id);
  }
  function sample(fault){
    if(item().task?.kind!=="inspect")return;
    const {id}=item();
    issues.delete(id);
    samples[id]=fault;
    done.delete(id);
  }
  const pack = summary => ({ active:item().id, total:list.length, summary, samples:{...samples},
    done:[...done], held:[...held], issues:[...issues], findings:[...findings] });
  return {list, item, jump, area, next, mark, sample, pack, held, done, issues, samples, findings};
}
