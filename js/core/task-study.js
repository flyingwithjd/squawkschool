import { navigate } from "./route.js?v=9607af86fd";
// A task session reuses actual course pages. Page-level practice is evidence
// about those questions only, never a proficiency rating for an ACS element.
import { EARLY } from "../../data/acs-routes-early.js?v=9607af86fd";
import { LATE } from "../../data/acs-routes-late.js?v=9607af86fd";
import { ACS_TASKS } from "../../data/acs.js?v=9607af86fd";
import { today } from "./util.js?v=9607af86fd";
import { pageIds, pickDrill } from "./flow.js?v=9607af86fd";
import { pageInfo } from "./study.js?v=9607af86fd";
import { onlyReached } from "./progress.js?v=9607af86fd";
import { canAsk, get, isDue, isBlind } from "./srs.js?v=9607af86fd";
import { S,save } from "./store.js?v=9607af86fd";

const routes={...EARLY,...LATE};
const record=o=>o && typeof o==="object" && !Array.isArray(o);
export function taskStudy(code) {
  if (!Object.hasOwn(ACS_TASKS,code) || !Array.isArray(routes[code])) return;
  const pages = routes[code].map(pageInfo).filter(Boolean);
  if (!pages.length) return;
  const day = today(), saved = S().taskSessions?.[code];
  const active = saved?.day===day && Array.isArray(saved.read);
  const state = active ? saved : {day,read:[]};
  const pool = [], due = [];
  for(const p of pages) {
    const [lid,sid]=p.key.split("/");
    p.read = !!S().lessons[lid]?.read.includes(sid);
    p.done = state.read.includes(p.key);
    p.href += "/task/"+code;
    const ids=pageIds(lid,sid);
    p.blind=ids.some(isBlind);
    pool.push(...ids);
    due.push(...ids.filter(id=>isDue(get(id))));
  }
  const next = pages.find(p=>!p.done);
  const planned = Array.isArray(state.quiz);
  const queue = next ? [] : !planned ? pickDrill(pool,5)
    : onlyReached([...new Set(state.quiz.filter(r=>Array.isArray(r) && pool.includes(r[0]) && (get(r[0])?.n || 0)===r[1] && canAsk(r[0])).map(r=>r[0]))]).slice(0,5);
  const done = !next && !queue.length;
  function persist() {
    if(!record(S().taskSessions)) S().taskSessions={};
    S().taskSessions[code]=state;
    S().lastTask=code;
    save(true);
  }
  function complete(key) {
    if(!pages.some(p=>p.key===key))return;
    if (!state.read.includes(key)) state.read.push(key);
    persist();
  }
  function startQuiz() {
    if(!planned && queue.length) { state.quiz=queue.map(id=>[id,get(id)?.n || 0]); persist(); }
  }
  return {code,title:ACS_TASKS[code],href:"/session/"+code,pages,next,active,done,queue,
    due:onlyReached(due).length,read:pages.filter(p=>p.read).length,complete,persist,startQuiz};
}

// This is used only by an explicit /task/... lesson URL. Following a normal
// lesson link or the table of contents keeps the ordinary course sequence.
export function taskPage(code,key) {
  const study=taskStudy(code);
  const index=study?.pages.findIndex(p=>p.key===key);
  if(!(index>=0)) return;
  const next=study.pages.find(p=>!p.done && p.key!==key);
  return {title:study.title,position:(index+1)+" / "+study.pages.length,
    home:study.href,next:next?.title || "Review your session",
    advance() {
      study.complete(key);
      navigate(next?.href || study.href);
    }};
}
