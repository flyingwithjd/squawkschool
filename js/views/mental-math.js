import { visitState } from "../core/navigation.js?v=9342e66129";
import { replacePath } from "../core/route.js?v=9342e66129";
import { mathIndex,mathGroups,mathMatches } from "../../data/math-index.js?v=9342e66129";
import { drills } from "../core/mental-math.js?v=9342e66129";
import { answerEntry,revealAnswer } from "../core/answer-entry.js?v=9342e66129";
import { h,shuffle } from "../core/util.js?v=9342e66129";
import { mathSketch } from "../viz/math-sketch.js?v=9342e66129";
import { page,foot } from "./layout.js?v=9342e66129";

const action=(text,fn,cls="")=>h("button",{type:"button",class:"math-action "+cls,onclick:fn},text);

// Deal one of each reciprocal pair before reusing a number or its answer.
// Each pass draws a new configuration for every available strip.
export function runwayDeck(last,omitRunway){
  const strips=Array.from({length:18},(_,i)=>shuffle([0,1,2,3,72,73,74,75].map(offset=>4*i+offset)));
  if(omitRunway)strips.splice((omitRunway-1)%18,1);
  const order=[];
  let previous=last;
  while(strips[0].length){
    const round=shuffle(strips);
    if(previous>=0&&Math.floor(round[0][0]/4)%18===Math.floor(previous/4)%18)round.push(round.shift());
    for(const strip of round){
      // Offer both styles early, so the student learns when to use a letter.
      const index=order.length===0?strip.findIndex(i=>i%4):order.length===1?strip.findIndex(i=>!(i%4)):-1;
      previous=strip.splice(index,1)[0];
      order.push(previous);
    }
  }
  return order;
}

// Keep this local to the exercise. Coming back to a lesson or trying a
// calculation in Tools must never create a test attempt or a blind spot.
const lastReview=new Map();
export function mountMath(host,topics=mathIndex,{initialId,onChange,review=false,omitRunway,session={}}={}){
  const library=topics===mathIndex;
  // Back restores one visit's current card and the shuffle, without recording
  // an attempt or putting any answers in saved progress, history or the URL.
  const state=session.skills??=new Map();
  const retries=session.retries??=new Map();
  session.checked??=0;
  session.nextRetry??=0;
  const last=session.card;
  const mix=session.mix??=[];
  let active=topics.find(t=>t.id===(last?.id??initialId))||topics[0];
  const card=h("article",{class:"math-card"});
  const controls=h("div",{class:"math-controls"});
  const title=h("span",{class:"math-current"},active.title);
  const menu=h("details",{class:"math-menu"});
  const heading=h("summary",{},title);
  const search=h("input",{type:"search","aria-label":"Find a shortcut",placeholder:"Find a shortcut",autocomplete:"off"});
  const matches=h("div",{class:"math-matches"});
  const random=action("Mix it up",()=>{
    const fresh=item=>item!==active&&!retries.has(item);
    if(!mix.some(fresh))mix.splice(0,mix.length,...shuffle(topics.filter(fresh)));
    // Give a different skill a turn between retries, even with a string of misses.
    if(session.checked>=session.nextRetry||!mix.length){
      for(const [item,due] of retries){
        if(item===active||session.checked<due)continue;
        retries.delete(item);
        session.nextRetry=session.checked+2;
        choose(item,true,"retry");
        return;
      }
    }
    choose(mix.splice(mix.findIndex(fresh),1)[0],true,"mix");
  },"math-shuffle");
  random.insertAdjacentHTML("afterbegin",'<svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="M2 5h2q3 0 6 5t6 5h2m-3-3 3 3-3 3M2 15h2q2 0 3-2m5-6q2-2 4-2h2m-3-3 3 3-3 3"/></svg>');
  function choose(item,focus=false,mode){
    menu.open=false;
    active=item;
    onChange?.(item.id);
    title.textContent=active.title;
    display(focus,mode);
  }
  function list(){
    const found=mathMatches(search.value,topics);
    matches.replaceChildren();
    // On a lesson keep its most relevant exercise first. The Tools library
    // has section headings and groups the same exercises by subject.
    for(const [group,name] of (library?mathGroups:[""]).entries()){
      const items=library?found.filter(r=>r.group===group):found;
      if(!items.length)continue;
      if(library)matches.append(h("div",{class:"label"},name));
      for(const item of items){
        const btn=action(item.title,()=>choose(item,true));
        if(item===active)btn.setAttribute("aria-current","true");
        matches.append(btn);
      }
    }
    if(!matches.childElementCount)matches.append(h("p",{},"No match. Try “wind”, “fuel” or “runway”."));
    matches.scrollTop=0;
  }
  if(topics.length>1){
    menu.append(heading);
    if(library)menu.append(search);
    menu.append(matches);
    search.oninput=list;
    menu.addEventListener("toggle",()=>{
      // A mobile keyboard can send input before the queued toggle event.
      if(menu.open)list();
      else search.value="";
    });
    menu.addEventListener("keydown",e=>{
      if(e.key==="Escape"&&menu.open){
        e.stopPropagation();e.preventDefault();
        menu.open=false;
        heading.focus({preventScroll:true});
      }
      if(e.target===search&&e.key==="Enter")matches.querySelector("button")?.click();
    });
    controls.append(menu);
    if(library)controls.append(random);
    host.append(controls);
  }
  host.append(card);

  function display(focus,mode,restoring=false){
    const item=active, {id,pages}=item;
    const source=drills[id];
    // Direct links start with the worked lesson's introductory problem.
    // Mixed practice and reviews draw a different example from the start.
    let progress=state.get(id);
    if(!progress){
      progress={last:review?(lastReview.get(id)??-1):-1,order:[]};
      state.set(id,progress);
    }
    if(!restoring&&!progress.order.length) {
      if(id==="runway")progress.order=runwayDeck(progress.last,omitRunway);
      else{
        const ids=Array.from({length:source.count},(_,i)=>i);
        progress.order=!review&&!mode&&progress.last<0?[0,...shuffle(ids.slice(1))]:shuffle(ids);
        if(progress.order[0]===progress.last)progress.order.push(progress.order.shift());
      }
    }
    if(!restoring){
      progress.last=progress.order.shift();
      session.card={id,mode,entry:{}};
    }
    const current=session.card;
    // Reopening Work it out gives a new example. Remember only which
    // problem was shown on this page, never the student’s answer.
    if(review)lastReview.set(id,progress.last);
    const drill=source.at(progress.last);
    const {question,answer:right,art,estimate,fields}=drill;
    const diagram=h("div",{class:"math-picture","aria-hidden":"true"});
    const data=h("dl",{class:"math-labels"});
    const drawing=h("div",{class:"math-drawing"},diagram,data);
    const prompt=h(library?"h2":"h3",{class:"math-prompt",tabindex:"-1"},question);
    const entry=answerEntry(fields,grade,current.entry);
    const solution=h("div",{class:"math-steps",role:"status","aria-live":"polite","aria-atomic":"true"});
    const tag=h("div",{class:"label"},review?(estimate?"Estimate · Unscored":"Unscored practice"):
      mode==="retry"?(estimate?"Try again · Estimate":"Try again · New numbers"):estimate?"Estimate":"Try it");
    const task=h("div",{class:"math-task"},tag,prompt,entry);
    function hint(open){
      current.hint=open;
      reveal.textContent=open?"Hide hint":"Show hint";
      reveal.setAttribute("aria-expanded",String(open));
      solution.replaceChildren();
      if(open)solution.append(h("p",{},(id==="runway"?"The ends are half a turn apart. ":"")+drill.rule));
    }
    const reveal=action("Show hint",()=>{
      hint(!current.hint);
      revealAnswer(current.hint?solution:reveal,reveal,reveal);
    },"math-hint");
    reveal.setAttribute("aria-expanded","false");
    const again=action("Another example",()=>display(true),"math-next");
    const line=h("div",{class:"math-foot"},reveal,again);
    let complete=false;
    function draw(){
      diagram.innerHTML=mathSketch(art,complete);
      const pair=(k,v)=>h("div",{},h("dt",{},k),h("dd",{},v));
      data.replaceChildren(pair(art[1],art[2]),pair(art[3],!complete&&(id==="runway"||id==="inbound")?"?":art[4]));
    }
    function grade(matches,response){
      if(complete||!card.contains(entry))return;
      current.result={matches,response};
      if(library){
        session.checked++;
        if(matches.every(Boolean))retries.delete(item);
        else retries.set(item,session.checked+2);
      }
      feedback(current.result);
      // If the answer and controls won't fit together, start at the
      // correction. The next Tab still reaches Another example.
      const target=revealAnswer(solution,line)?again:solution.firstElementChild;
      if(target!==again)target.tabIndex=-1;
      target.focus({preventScroll:true});
    }
    function feedback({matches,response}){
      complete=true;
      draw();
      const correct=matches.every(Boolean);
      const approximate=correct&&estimate&&response[0]!==fields[0].value;
      const result=approximate?"Good estimate":(correct?"Correct · ":"Answer · ")+right;
      solution.replaceChildren(h("strong",{},result));
      if(matches.length===2&&matches[0]!==matches[1]){
        const nouns={
          runway:["number","letter"], code:["direction","speed"], shelf:["difference","position"],
          lda:["difference","result"], along:["speed","wind component"], beneath:["difference","margin"],
          localTime:["time","day"], delayBudget:["difference","result"], reserveGoal:["difference","result"],
          balance:["force","direction"], taxi:["difference","result"], isaOffset:["difference","result"]
        }[id]||["amount","direction"];
        const i=matches[0]?0:1;
        solution.append(h("p",{},"You got the "+nouns[i]+" right. Check the "+nouns[1-i]+"."));
      }
      // Work from the value the student actually entered. A useful intermediate
      // value warrants a different explanation from an arbitrary wrong answer.
      const cue=!matches[0]&&drill.common[response[0]];
      solution.append(h("p",{},cue||drill.rule),h("div",{class:"math-equation"},drill.work),h("p",{},drill.note));
      reveal.hidden=true;
      again.hidden=false;
      if(library)line.append(h("a",{href:"/lesson/"+pages[0],class:"math-reading"},"Open lesson →"));
    }
    again.hidden=true;
    card.dataset.skill=id;
    card.replaceChildren(drawing,task,solution,line);
    if(current.result)feedback(current.result);
    else{
      draw();
      if(current.hint)hint(true);
    }
    if(focus){
      prompt.focus({preventScroll:true});
      revealAnswer(card,task,task);
    }
  }
  display(false,last?.mode,last?.id===active.id);
}

export function mentalMath(host){
  const wrap=page(host);
  wrap.classList.add("math-page");
  const main=h("div",{class:"math-box"});
  wrap.append(h("div",{class:"label"},"Optional practice"),h("h1",{},"Mental math"),
    h("p",{class:"math-intro"},"Practice without a score. Mix it up brings back missed skills with new numbers."),main);
  // A copied exercise link starts a fresh problem without sharing any input.
  // Replacing the topic keeps Back a single step to the original lesson.
  mountMath(main,mathIndex,{
    session:visitState().math ||= {},
    initialId:new URLSearchParams(location.search).get("topic"),
    onChange:id=>{
      const query="?topic="+id;
      if(location.search===query)return;
      // WebKit can throttle very rapid history updates. Swapping a practice
      // card should still work, even when the share link can't be updated.
      try{replacePath("/mental-math"+query);}
      catch(e){if(e.name!=="SecurityError")throw e;}
    }
  });
  wrap.insertAdjacentHTML("beforeend",foot());
}
