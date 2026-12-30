import {esc} from "../../js/core/util.js?v=26aa66a91c";
import {AIRPORTS,practiceCases,exampleById,cueById} from "../data/directory.js?v=26aa66a91c";
import {assignControllers} from "./controller-voices.js?v=26aa66a91c";
import {radioGuide} from "../data/guide.js?v=26aa66a91c";
import {buildCallsign} from "./callsign.js?v=26aa66a91c";
import {radioDefinition,termify,lookupPhrase} from "./terms.js?v=26aa66a91c";

// A student may know a phrase they heard without knowing the lesson name.
// Keep this small enough to search without loading the flight simulator.
const topics=["Departures","Pattern","Arrivals","Tower","Traffic","Taxi","Radar","Help"];
const labels={Pattern:"Pattern work",Radar:"Radar & flight following",Help:"Getting help"};
const topicOptions=()=>topics.map(t=>`<option value="${t}">${esc(labels[t] || t)}</option>`).join("");
// Three short, related situations let the student hear the change in
// circumstances and decide how it changes the next call.
export const comparisons=[
  ["Non-towered basics","Start on the ramp at Butler County. Practice a departure, then fly from downwind to the runway exit.","ramp","depart","first-circuit"],
  ["Towered basics","Call Ground at Liberty, ask Tower for closed traffic, then report downwind for a full stop.","student-pilot","closed","finish"],
  ["When Tower closes","At Liberty, 118.1 serves two purposes. Are you calling a controller or talking directly to traffic?","liberty-away","closed-tower-taxi","closed-tower-gap"],
  ["One lap three ways","Compare left traffic at Butler County with a Liberty circuit during and after Tower hours.","county-solo","liberty-solo","closed-tower-lap"],
  ["From ten miles out","Fly to parking on CTAF, with Tower, and after Tower closes. Who decides how you enter?","county-home","liberty-home","closed-tower-inbound"],
  ["Who goes first?","Are you still looking for traffic, following a specific airplane, or waiting for Tower to call your turn?","not-in-sight","traffic-acquired","call-my-base"],
  ["After a handoff","What do you do if the next controller answers, stays silent or asks you to report back?","lineup-departure","missed-handoff","off-for-atis"],
  ["Permission to cross","Where is the next hold line? Are you authorized to cross, should you verify, or do you stop at a taxiway?","cross-after-landing","verify-crossing","hold-on-foxtrot"],
  ["Runway availability","Do you have enough runway, another airplane in the way, or a clearance to go?","ask-distance","follow-departure","bravo-sixteen"],
  ["Same CTAF, different traffic","Which airport is the call for? Where is the aircraft right now?","shared-frequency","silent-arrival","extend-for-final"],
  ["Handoffs","Who needs the next call and what do they already know?","radar-to-ctaf","ctaf-to-radar","handoff-to-tower"],
  ["Speak up","What do you need from the controller before you can continue?","missed-exit-ground","request-base","request-slower"],
  ["Change on final","What changed since your last report?","traffic-goes-around","continue-after-clearance","bounce-go"],
  ["Crosswind","Are you staying in the pattern, announcing a departure, or asking Tower for one?","crosswind","crosswind-departure","crosswind-request"],
  ["Departure path","Where will you be when you make your first turn?","straight-out","forty-five-out","downwind-departure"],
  ["Pattern entries","Are you crossing above the pattern, crossing at pattern altitude, or already on the 45°?","teardrop-45","direct-midfield","taking-the-45"],
  ["Joining traffic","Can you safely join, or do you need to make space before you turn?","midfield-right","teardrop-right","defer-entry"],
  ["Turn approval","Did Tower ask for your direction, approve the turn, or tell you to wait?","say-direction","turnout-request","delayed-turnout"],
  ["Callsigns","Who shortened the callsign? Has the frequency changed or is there a similar ID?","last-three","contact-ground","similar-callsigns"],
  ["After landing","Should you call Ground, listen for Ground, or stay with Tower?","contact-ground","monitor-ground","combined"],
  ["Landing plans","What will you do after the wheels touch?","on-the-go","stop-and-go","full-stop-taxi-back"],
  ["Reporting points","Are you acknowledging a future report or making that report now?","report-midfield","base-report","report-final"],
  ["Arriving at Tower","Which leg should you join, and who decides when you turn?","base-entry","unable-short","continue-one"],
  ["Changes to the plan","Do you need more time, a different exit, or another trip around the pattern?","option-delay","exit-unable","pilot-around"],
  ["Final distance","Who needs the distance? Are you already at the reporting point?","ask-final","answer-final","report-final"],
  ["Turns for spacing","Did ATC assign an orbit, a compass heading or a longer downwind?","spacing-turn","heading-check","base"],
  ["Following traffic","Can you actually keep the traffic in sight and leave room behind it?","maintain-visual","lost-traffic","wake-delay"],
  ["Traffic in sight","What have you actually seen out the window?","sighted","searching","traffic-update"],
  ["Landing clearance","Did Tower clear you to land? What do you do if there’s any doubt?","continue","confirm-landing","around"],
  ["Parallel runways","Which runway may you use? Which one must stay clear?","crossing","parallel-change","missed-turn"],
  ["Long taxi routes","Which taxiway comes next, and where do you have to stop? You can ask Ground for progressive taxi.","yankee-tango","parallel-taxi","taxi-in-crossings"],
  ["Holding points","Does the hold apply to a taxiway, a parallel runway or a crossing runway ahead?","taxiway-limit","parallel-taxi","west-ramp"],
  ["Back-taxi or taxi back","Will you stay on the pavement with the runway numbers or use the parallel taxiway?","backtaxi-full","back-taxi","taxi-back-ctaf"],
  ["Runway conflicts","Are you short of the runway, on it or on approach? Who needs to hear from you?","opposite-final","runway-alert","late-go-around"],
  ["Runway access","May you cross the line? If you can enter, may you take off?","short","crossing","lineup"],
  ["Waiting to depart","What changes if you see a hazard, hear a hold or are already on the runway?","wildlife-tower","delayed-ready","lineup-check"],
  ["Get clarification","Which part of the transmission do you need to verify?","blocked","taxi-again","verify-altitude"],
  ["Lost words","Was it the whole clearance, a taxi route or just a number that cut out?","blocked","taxi-again","say-again-code"],
  ["Crossing airspace","Did you hear a restriction, an amended route or an explicit Bravo clearance?","delta-transition","charlie-limit","bravo-transition"],
  ["Changing course","Is the heading safe to fly? When do you need to request a change?","traffic-vector","weather-turn","bravo-lower"],
  ["Airspace entry","What must you hear before entering this airspace?","entry-ksqm","entry-ksqr","entry-ksqi"],
  ["Flight following","How busy is the frequency? What if the controller can’t take you?","flight-following","single-call-following","following-unavailable"],
  ["Changing frequency","Did the controller hand you off, release you, or end radar service?","departure-check","new-service","cancel-following"],
  ["Staying outside","Did the controller identify you, restrict your route, or approve your request?","delta-transition","delta-outside","entry-ksqr"]
];
const comparison=topic=>comparisons.find(([key])=>topic==="compare-"+key);
function explainPhrase(host,text){
  const panel=host.querySelector(".rd-definition");
  const term=radioDefinition(text);
  panel.hidden=!term;
  panel.innerHTML=term?`<strong>${esc(term.term)}</strong><p>${esc(term.def)}</p><small>${esc(term.src)}</small>`:"";
  return !!term;
}
const words=text=>text.toLowerCase()
  .replace(/[-–—/]+/g," ").replace(/[^a-z0-9 ]/g,"")
  .replace(/\b(north|south) +(east|west)\b/g,"$1$2")
  .replace(/\b(cross|down|up) +wind\b/g,"$1wind")
  .replace(/\bmid +field\b/g,"midfield").replace(/\btear +drop\b/g,"teardrop")
  .replace(/\bprogressives\b|\bprogressive taxi instructions\b/g,"progressive taxi")
  .replace(/\bcall +sign/g,"callsign").replace(/\bturn +out/g,"turnout")
  .replace(/\b(?:left|right) hand\b/g,side=>side.split(" ")[0])
  .replace(/\b(?:leaving|leave|departing|depart) (?:the )?pattern\b/g,"depart pattern")
  .replace(/\b((?:north|south)(?:east|west)?|east|west) ?bound\b/g,"$1")
  .replace(/\bstand by\b/g,"standby")
  .replace(/\bclass (?:bravo|charlie|delta)\b/g,name=>"class "+name[6])
  .replace(/\bclass ([bcd])\b/g,"class$1")
  .replace(/\b(?:taking off|take off|takeoff)\b/g,"takeoff")
  .replace(/\b(?:forty five|four five|45 degrees?)\b/g,"45")
  .replace(/\blast (?:3|three)\b/g,"lastthree")
  .replace(/\b(?:say it again|repeat|didnt (?:hear|catch))\b/g,"say again")
  .replace(/\b(?:touch n go|touchngo)\b/g,"touch go")
  .replace(/\b(?:ff|flightfollowing)\b/g,"flight following")
  .replace(/\bradio check\b/g,"radiocheck")
  .replace(/\b(?:radio id|tail (?:number|no)|aircraft id)\b/g,"callsign")
  .replace(/\b(?:luaw|lineup and wait)\b/g,"line up and wait")
  .replace(/\b(?:tng|t and g)\b/g,"touch go")
  .replace(/\b(?:goaround|missed landing)\b/g,"go around")
  .replace(/\b(?:on course|oncourse)\b/g,"on course")
  .replace(/\b(?:departures?|departing|depart)\b/g,"depart")
  .replace(/\b(?:abbreviated|abbreviating|abbreviation|shortens|shortened|shortening|abbreviate)\b/g,"shorten")
  .replace(/\b(?:aircraft|airplane|plane)s?\b/g,"aircraft")
  .replace(/\bcleared\b/g,"clearance").replace(/\bnon towered\b|\buntowered\b/g,"nontowered")
  .replace(/\bse\b/g,"southeast").replace(/\bne\b/g,"northeast").replace(/\bsw\b/g,"southwest").replace(/\bnw\b/g,"northwest")
  .split(/\s+/).filter(t=>t && !/^(?:the|to|on|a|an|i|for|how|do|can|you|of|in|my|at|your|with|and|radio|call|calls)$/.test(t));

function queryWords(query){
  return words(lookupPhrase(query)
    .replace(/\b(?:youll|you will|you|will) call (?:our|my|your) base\b/g,"ill call your base")
    .replace(/\b(?:say again|repeat) (?:the )?squawk\b/g,"say again code")
    .replace(/\b(?:go|going|fly|flying|pass|passing) through (?:the )?(?:class )?(?:d|delta)\b/g,"delta transition")
    .replace(/\b(?:i am|im|we are|were) ready\b/g,"ready")
    .replace(/\bmissed (?:the |my )?(heading|frequency|code|squawk|altitude)\b/g,"say again $1")
    .replace(/\b(?:if|when|while) (?!(?:able|clear)\b)(?:i am |im |we are |were |i |we )?/g,"")
    .replace(/\b(?:leaving|leave) (?:on|from) (?:the )?(?=(?:right |left )?(?:crosswind|downwind))/g,"depart ")
    .replace(/\b(?:leave|leaving)\b(?! (?:the )?(?:frequency|runway|altitude|airspace))/g,"depart")
    .replace(/\b(?:people|other pilots|traffic) where (?:i am|we are)\b/g,"position")
    .replace(/\b(left|right) turn (?:out )?after take ?off\b/g,"$1 turnout"));
}

// A student typing “nort” may want either quadrant. Once a complete
// cardinal direction is specified, north and northeast are different calls.
function matchesToken(word,term){
  return /^(?:north|south|east|west)$/.test(term)?word===term:word.startsWith(term);
}
// Bring the phrase itself ahead of examples where it is only mentioned
// in passing. Keep the authored order for ties and for an empty search.
function ranked(items,terms,describe){
  if(!terms.length)return items;
  const phrase=" "+terms.join(" ")+" ";
  const matches=[];
  for(const item of items){
    const {title,heading,tokens,aliases}=describe(item);
    if(terms.every(term=>tokens.some(t=>matchesToken(t,term)))){
      const exact=terms.length>1 && aliases.includes(phrase);
      const primary=terms.length>1 && heading===terms.join(" ");
      const weight=terms.filter(term=>title.some(t=>matchesToken(t,term))).length+Number(exact)+Number(primary);
      matches.push({item,weight});
    }
  }
  return matches.sort((a,b)=>b.weight-a.weight).map(m=>m.item);
}
// Keep the reading and tab order in sync with the displayed results.
function displayRows(container,rows,visible){
  const selected=new Set(visible);
  for(const row of rows)row.hidden=!selected.has(row);
  let next=container.firstElementChild;
  for(const row of visible){
    if(row!==next)container.insertBefore(row,next);
    next=row.nextElementSibling;
  }
}
// The words a student looks up may come later in the exchange, or be
// another way of answering the same instruction.
const phraseTags={
  "last-three":"last three short callsign","flight-following":"go ahead flight following",
  "crosswind-request":"request crosswind departure","base-report":"report right base",
  "crosswind-departure":"depart pattern crosswind departure",
  "copy-code":"say again code say again frequency departure frequency",
  "closed":"ready for takeoff tower","downwind-departure":"depart downwind",
  "unfamiliar":"progressive taxi unfamiliar","inbound":"position report",
  "direct-midfield":"direct midfield entry","teardrop-45":"teardrop to 45",
  base:"extend downwind","after-the-touch":"left base",
  "forty-five-out":"45 departure","right-forty-five":"45 departure",
  "turnout-request":"tower right turnout ready","straight-out":"straight out departure",
  "following-unavailable":"roger acknowledge","taxi-again":"speak slower",
  "field-in-sight":"wilco","student-pilot":"have numbers",
  "entry-ksqm":"class D","entry-ksqr":"class C stand by","entry-ksqi":"class B"
};
function describe(m){
  const field=AIRPORTS[m.airportId];
  const type=m.runways?.towerClosed||field.freqs.ctaf?"nontowered ctaf uncontrolled":"towered atc controlled";
  const key=m.id.slice("radio-".length);
  const guide=radioGuide.find(([k])=>k===key);
  const title=words([m.title,guide?.[1],phraseTags[key]].join(" "));
  const extra=words([m.find,m.topic,labels[m.topic],m.airportId,field.name,m.badge,type,m.runways?.field || m.runways?.tower || field.activeRunway,
    exampleById[key],cueById[key]?.[2]].join(" ").replace(/\{(?:full|short)\}/g,""));
  return {title,heading:words(guide?.[1]||"").join(" "),tokens:title.concat(extra),aliases:" "+words(phraseTags[key]||"").join(" ")+" "};
}
let index;
export function matchingCases({search="",airport="",topic=""}={}){
  index??=new Map(practiceCases.map(m=>[m.id,describe(m)]));
  const terms=queryWords(search);
  const set=comparison(topic)?.slice(2).map(k=>"radio-"+k);
  const environment=airport==="nontowered" || airport==="towered";
  const atField=m=>environment ? !!(m.runways?.towerClosed||AIRPORTS[m.airportId].freqs.ctaf)===(airport==="nontowered") : !airport || airport===m.airportId;
  const items=practiceCases.filter(m=>atField(m) && (set?set.includes(m.id):!topic || topic===m.topic));
  if(set)items.sort((a,b)=>set.indexOf(a.id)-set.indexOf(b.id));
  return ranked(items,terms,m=>index.get(m.id));
}

export function practiceSet(matches,store){
  // A shuffle breaks ties within each priority, without changing course
  // progress or the random flight deck. Never repeat a situation in a set.
  const review=new Set(store.weak.map(key=>key.split("/")[0]));
  const priority=m=>review.has(m.id)?0:store.missions[m.id]?.done?2:1;
  return matches.map(m=>({m,tie:Math.random()})).sort((a,b)=>priority(a.m)-priority(b.m)||a.tie-b.tie)
    .slice(0,3).map(({m})=>m.id);
}

export function practiceLibrary(store){
  const done=practiceCases.filter(m=>store.missions[m.id]?.done).length;
  const weak=new Set(store.weak.map(key=>key.split("/")[0]));
  return `<section id="situations" hidden aria-label="Practice situations">
    <div class="rd-finder">
      <label class="rd-find-phrase">
        <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/></svg>
        <input type="search" id="situations-search" placeholder="Try “crosswind departure”" aria-label="Search situations by phrase" autocomplete="off">
      </label>
      <select id="situations-topic" aria-label="Filter situations by skill">
        <option value="">All skills</option>
        <optgroup label="Skills">${topicOptions()}</optgroup>
        <optgroup label="Compare three situations">${comparisons.map(([key])=>`<option value="compare-${esc(key)}">${esc(key)}</option>`).join("")}</optgroup>
      </select>
      <select id="situations-field" aria-label="Filter situations by airport">
        <option value="">All airports</option>
        <option value="nontowered">Non-towered</option>
        <option value="towered">Towered</option>
        <optgroup label="Specific airport">
        ${[...new Set(practiceCases.map(m=>m.airportId))].map(id=>`<option value="${id}">${esc(AIRPORTS[id].name)}</option>`).join("")}
        </optgroup>
      </select>
    </div>
    <div class="rd-starts"><span>First time?</span>
      <button type="button" data-first="0">Non-towered basics</button>
      <button type="button" data-first="1">Towered basics</button>
    </div>
    <div class="rd-set-row">
      <div><p class="rd-results" role="status">${done} of ${practiceCases.length} complete</p>
        <button type="button" id="clear-search" hidden>Clear filters</button></div>
      <button type="button" class="btn" id="start-set">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4M14 9q2-3 4-3h3m-3-3 3 3-3 3"/></svg>
        <span>Practice 3</span>
      </button>
    </div>
    <aside class="rd-definition" hidden aria-live="polite"></aside>
    <p class="rd-compare-question" hidden></p>
    <div class="rd-case-list">
    ${practiceCases.map((m,i)=>{
      const title=esc(m.title);
      const status=weak.has(m.id)?"Review":store.missions[m.id]?.done?"Done":"";
      return `<div class="rd-case-row">
        <button type="button" class="rd-case" data-airport="${m.airportId}" data-situation="${m.id}">
          <span class="mono rd-case-no" aria-hidden="true">${String(i+1).padStart(2,"0")}</span>
          <span class="rd-case-title"><strong>${title}</strong><small>${esc(AIRPORTS[m.airportId].name)} · ${esc(m.badge)}</small></span>
          ${status?`<span class="rd-case-status ${status.toLowerCase()}">${status==="Done"?"✓ ":""}${status}</span>`:""}
          <span class="rd-case-topic">${esc(m.topic)}</span>
        </button>
        <a class="rd-case-study" href="?training=study&amp;case=${m.id.slice(6)}" aria-label="Study ${title}">Study</a>
        <button class="rd-share" type="button" data-share="${m.id}" aria-label="Copy link to ${title}" title="Copy situation link">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 15V3m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/>
          </svg>
        </button>
      </div>`;
    }).join("")}
    </div>
  </section>`;
}

export function bindPracticeLibrary(host,store,launch,previous){
  const el=id=>host.querySelector("#"+id);
  const query=el("situations-search"),field=el("situations-field"),topic=el("situations-topic");
  const start=el("start-set"),clear=el("clear-search"),result=host.querySelector(".rd-results");
  const rows=host.querySelectorAll("[data-situation]");
  const container=host.querySelector(".rd-case-list");
  const byId=new Map(Array.from(rows,b=>[b.dataset.situation,b.parentElement]));
  const question=host.querySelector(".rd-compare-question");
  const selection=()=>({search:query.value,airport:field.value,topic:topic.value});
  let matches;
  function update(){
    matches=matchingCases(selection());
    displayRows(container,byId.values(),matches.map(m=>byId.get(m.id)));
    const active=query.value.trim() || field.value || topic.value;
    host.querySelector(".rd-starts").hidden=!!active;
    const n=matches.length,completed=matches.filter(m=>store.missions[m.id]?.done).length;
    const explained=explainPhrase(host,query.value);
    result.textContent=n?(active?n+(n===1?" match":" matches")+" · "+completed+" complete":completed+" of "+n+" complete"):
      explained?"Definition only":"No matches. Try fewer words.";
    clear.hidden=!active;
    start.hidden=n<2;
    start.querySelector("span").textContent="Practice "+Math.min(3,n);
    question.textContent=comparison(topic.value)?.[1] || "";
    question.hidden=!question.textContent || n<2;
    container.hidden=!n;
    return matches;
  }
  const begin=(id,ids,set=false)=>launch(id,{...selection(),ids,set});
  for(const b of rows) b.onclick=()=>begin(b.dataset.situation,matches.map(m=>m.id));
  for(const button of host.querySelectorAll("[data-first]"))button.onclick=()=>{
    topic.value="compare-"+comparisons[+button.dataset.first][0];
    update();
    start.focus({preventScroll:true});
  };
  start.onclick=()=>{
    const ids=comparison(topic.value)?matches.map(m=>m.id):practiceSet(matches,store);
    if(ids.length)begin(ids[0],ids,true);
  };
  query.oninput=field.onchange=topic.onchange=update;
  query.onkeydown=e=>{
    if(e.key==="Enter" && matches.length===1 && !e.isComposing){
      e.preventDefault();
      begin(matches[0].id,[matches[0].id]);
    }
  };
  clear.onclick=()=>{
    query.value=field.value=topic.value="";
    update();
    query.focus();
  };
  if(previous && !previous.view){
    query.value=previous.search;
    field.value=previous.airport;
    topic.value=previous.topic;
  }
  update();
}

export function bindGuide(host,{store,audio,launch,showToast},previous){
  const search=host.querySelector("input"),grid=host.querySelector(".rd-slang-grid");
  const topic=host.querySelector("select");
  const empty=host.querySelector(".rd-results");
  topic.insertAdjacentHTML("beforeend",topicOptions());
  if(previous?.view==="guide"){
    search.value=previous.search;
    topic.value=previous.topic || "";
  }
  let playing=null,turn=0,entries=[];
  function stop(){
    turn++;
    if(!playing)return;
    playing.closest("article").querySelector(".is-speaking")?.classList.remove("is-speaking");
    playing.setAttribute("aria-pressed","false");
    playing=null;
    audio.stop();
  }
  function filter(){
    stop();
    const terms=queryWords(search.value);
    const items=topic.value?entries.filter(e=>e.skill===topic.value):entries;
    const visible=ranked(items,terms,e=>e);
    displayRows(grid,entries.map(e=>e.row),visible.map(e=>e.row));
    const explained=explainPhrase(host,search.value);
    empty.hidden=visible.length>0 || explained;
  }
  function show(){
    const aircraft=buildCallsign(store.tail,store.type);
    if(grid.dataset.aircraft===aircraft.displayFull)return;
    stop();
    grid.dataset.aircraft=aircraft.displayFull;
    const atTwinStar=buildCallsign(store.tail,store.type,"KSQT");
    const atc=buildCallsign(store.tail,"November");
    grid.innerHTML=radioGuide.map(([key,title,meaning])=>{
      const cs=exampleById[key].startsWith("Twin Star traffic,")?atTwinStar:aircraft;
      const suffix=key==="last-three" && cs.body.length>3;
      const cue=cueById[key];
      const instruction=cue?.[2].replace("{full}",atc.fullSpoken).replace("{short}",suffix?atc.slangSpoken:atc.abbrevSpoken);
      const example=exampleById[key].replace("{full}",cs.fullSpoken)
        .replace("{short}",suffix?cs.slangSpoken:cs.abbrevSpoken);
      const explanation=key==="last-three" && !suffix ?
        "This tail number already has three or fewer characters. Keep the full callsign. Try a longer tail number above to practice abbreviations." :
        meaning.replace("{short}",cs.abbrevSpoken);
      const id="radio-"+key;
      return `<article class="rd-slang-item">
        <h3 class="rd-slang-hear">${esc(title)}</h3>
        <div class="rd-slang-mean">${termify(explanation)}</div>
        ${cue?`<p class="rd-guide-cue"><b>${esc(cue[1])}</b>“<span>${termify(instruction)}</span>”</p>`:""}
        <p class="rd-slang-reply">${cue?"<b>You</b>":""}“<span>${termify(example)}</span>”</p>
        <div class="rd-guide-actions">
          <button class="rd-mini-btn" type="button" data-guide-audio="${key}" aria-pressed="false" aria-label="Hear ${cue?"exchange":"example"} for ${esc(title)}">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>
            <span>${cue?"Hear both":"Listen"}</span><span>Stop</span>
          </button>
          <button type="button" data-guide-practice="${id}" aria-label="Practice ${esc(title)}">Practice →</button>
        </div>
      </article>`;
    }).join("");
    entries=Array.from(grid.children,(row,i)=>{
      const m=practiceCases.find(m=>m.id==="radio-"+radioGuide[i][0]);
      const {tokens,aliases}=describe(m);
      const [key,title]=radioGuide[i];
      return {row,skill:m.topic,aliases,heading:words(title).join(" "),title:words([title,phraseTags[key]].join(" ")),
        tokens:tokens.concat(words(row.textContent))};
    });
    filter();
  }
  search.oninput=topic.onchange=filter;
  grid.onclick=async event=>{
    const start=event.target.closest("[data-guide-practice]");
    const listen=event.target.closest("[data-guide-audio]");
    if(!start && !listen)return;
    const same=playing===listen;
    stop();
    audio.unlock();
    if(start){
      const id=start.dataset.guidePractice;
      launch(id,{ids:[id],view:"guide",search:search.value,topic:topic.value});
    }else if(!same){
      playing=listen;
      const token=turn;
      listen.setAttribute("aria-pressed","true");
      const row=listen.closest("article"),cue=cueById[listen.dataset.guideAudio];
      const current=()=>turn===token && listen.isConnected && !host.hidden;
      const speak=async (selector,role,controllerVoice)=>{
        const line=row.querySelector(selector);
        line.classList.add("is-speaking");
        try {
          await audio.speak({text:line.querySelector("span").textContent,role,controllerVoice,
            pilotVoice:store.pilotVoice,speed:store.rate,clean:true,
            onNoVoice:()=>{if(current())showToast("Voice unavailable. Use the written example.")}});
        } finally {if(turn===token)line.classList.remove("is-speaking")}
      };
      try {
        if(cue){
          const [airport,role]=cue;
          await speak(".rd-guide-cue",role,assignControllers(store.pilotVoice,null,airport)[role]);
          if(current())await new Promise(resolve=>setTimeout(resolve,240));
        }
        if(current())await speak(".rd-slang-reply","pilot");
      }finally{
        if(turn===token){playing=null;listen.setAttribute("aria-pressed","false")}
      }
    }
  };
  return {show,stop};
}
