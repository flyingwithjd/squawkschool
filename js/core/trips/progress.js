import { S, save } from "../store.js?v=9607af86fd";
import { trips, tripInfo } from "./catalog.js?v=9607af86fd";
import { abilities } from "../../../data/investigations.js?v=9607af86fd";

const day=86400000;
const int=(n,max=1e7)=>Number.isSafeInteger(n)&&n>=0&&n<max;
const record=v=>v!=null&&typeof v==="object"&&!Array.isArray(v);
const date=n=>int(n,8640000000000000)&&n>0;
const validScore=s=>record(s)&&Object.keys(abilities).every(k=>Array.isArray(s[k])&&s[k].length===2&&
  int(s[k][0],32)&&int(s[k][1],32)&&s[k][0]<=s[k][1]);
function log(id,state=S()) {
  const s=record(state.fieldTrips)&&tripInfo(id)?state.fieldTrips[id]:null;
  return s?.v===1&&int(s.seed)&&int(s.i,32)&&date(s.started)&&Array.isArray(s.marks)&&
    s.marks.length>=s.i&&s.marks.length<=s.i+1 ? s : null;
}
function schedule(s) {
  if(!date(s?.due)||!validScore(s.baseline)||!int(s.lastSeed)) return {};
  return {due:s.due,baseline:s.baseline,lastSeed:s.lastSeed};
}
export function tripStatus(id,state=S(),now=Date.now()) {
  const s=log(id,state);
  if(!s)return null;
  const {due}=schedule(s);
  const done=date(s.finished)&&s.i>0&&s.i===s.marks.length;
  return {started:s.started,i:s.i,done,due:due||null,ready:!!due&&due<=now,review:!!due&&s.started>=due&&!done};
}
export function tripQueue(now=Date.now(),state=S()) {
  const records=trips.map(({id})=>({id,...tripStatus(id,state,now)}));
  // Give each skill equal weight so a math-heavy trip doesn't crowd
  // out a missed safety decision. Resume a follow-up already in progress.
  function weakness(t) {
    const baseline=state.fieldTrips[t.id].baseline;
    return Object.keys(abilities).reduce((sum,k)=>{
      const [n,total]=baseline[k];
      return sum+(total?1-n/total:0);
    },0);
  }
  const due=records.filter(t=>t.ready).sort((a,b)=>
    Number(b.review)-Number(a.review)||weakness(b)-weakness(a)||a.due-b.due);
  const active=records.filter(t=>t.started&&!t.done).sort((a,b)=>b.started-a.started);
  return {due,active};
}
export function writeTrip(id,s,now=true) {
  const state=S();
  if(!tripInfo(id))return;
  if(!record(state.fieldTrips))state.fieldTrips={};
  state.fieldTrips[id]=s;
  save(now);
}

// Advance the chart even on early repeats. A delayed trip must use a
// different layout from BOTH the last graded trip and the last practice.
export function newTrip(prev,now=Date.now(),initial=Math.floor(Math.random()*900000)) {
  const plan=schedule(prev);
  let seed=int(prev?.seed)?(prev.seed+1)%1e7:initial;
  // Each layout has one of three sets of numbers. Even after extra
  // practice, change both the data and the map for the scheduled visit.
  if(plan.due && seed%3===plan.lastSeed%3) seed=(seed+1)%1e7;
  return {v:1,seed,started:now,i:0,marks:[],...plan};
}
export function resumeTrip(id,make,now=Date.now(),state=S()) {
  const s=log(id,state);
  if(!s) return newTrip(null,now);
  // Rebuild the aircraft state only from accepted, authored decisions.
  // Never trust saved prompts, HTML, routes, or option text.
  const out={...newTrip(null,s.started,s.seed),...schedule(s)};
  const route={};
  let plan=make(s.seed,route);
  for(let i=0;i<s.marks.length;i++) {
    const q=plan.steps[i], mark=s.marks[i];
    if(!q||!record(mark)||mark.key!==q.key) break;
    const m={key:q.key};
    if(mark.help===true)m.help=true;
    if(typeof mark.note==="string")m.note=mark.note.slice(0,480);
    if(validInput(q,mark.pick)&&validInput(q,mark.first)) {
      if(isRight(q,mark.first)&&mark.pick!==mark.first)break;
      m.first=mark.first;
      m.pick=mark.pick;
    }
    out.marks.push(m);
    if(!isRight(q,m.pick)||i===s.i)break;
    out.i++;
    const branch=q.options?.[m.pick]?.branch;
    if(branch) {
      route[q.key]=branch;
      plan=make(s.seed,route);
    }
  }
  if(out.i===plan.steps.length&&date(s.finished)&&out.due) {
    out.finished=s.finished;
    if(validScore(s.previous))out.previous=s.previous;
  } else if(out.i===plan.steps.length) out.i--;
  return out;
}
export function itinerary(make,s) {
  const route={};
  let plan=make(s.seed,route);
  s.marks.forEach((m,i)=>{
    const q=plan.steps[i], branch=q?.options?.[m.pick]?.branch;
    if(branch&&isRight(q,m.pick)) {
      route[q.key]=branch;
      plan=make(s.seed,route);
    }
  });
  return plan;
}

export function validInput(q,pick) {
  if(q.options)return int(pick,q.options.length);
  return Number.isFinite(pick)&&pick>=0&&pick<1e7;
}
export function isRight(q,pick) {
  return validInput(q,pick)&&(q.options ? q.options[pick].ok===true :
    Math.abs(q.answer-pick)<=(q.tolerance??0)+1e-7);
}
export function independent(q,m) {
  return !!m&&!m.help&&isRight(q,m.first);
}
export function markFor(s,q) {
  return s.marks[s.i]??={key:q.key};
}
export function submit(s,q,pick) {
  if(s.finished||!validInput(q,pick))return false;
  const mark=markFor(s,q);
  if(isRight(q,mark.pick))return false;
  mark.first??=pick;
  mark.pick=pick;
  return true;
}
export function results(s,plan) {
  const score=Object.fromEntries(Object.keys(abilities).map(k=>[k,[0,0]]));
  plan.steps.forEach((q,i)=>{
    const m=s.marks[i];
    if(!isRight(q,m?.pick))return;
    score[q.ability][0]+=Number(independent(q,m));
    score[q.ability][1]++;
  });
  return score;
}
export function advance(s,plan,now=Date.now()) {
  if(s.finished||!isRight(plan.steps[s.i],s.marks[s.i]?.pick))return false;
  s.i++;
  if(s.i===plan.steps.length) {
    s.finished=now;
    // A retry before seven full days cannot establish delayed recall or
    // push the check into the future, even if finished after the deadline.
    if(!s.due||s.started>=s.due) {
      if(s.baseline)s.previous=s.baseline;
      s.baseline=results(s,plan);
      s.due=now+7*day;
      s.lastSeed=s.seed;
    }
  }
  return true;
}
