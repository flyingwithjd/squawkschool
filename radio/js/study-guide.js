import {esc} from "../../js/core/util.js?v=d20f1b508d";
import {scenarioTopics,guideTopics,findScenario,buildScenario,scenarioFromRun,radioLine} from "../data/scenario-lessons.js?v=d20f1b508d";
import {mountScenarioVisual} from "./scenario-visual.js?v=d20f1b508d";
import {guideSteps} from "../data/call-guide.js?v=d20f1b508d";
import {AIRPORTS} from "../data/airports.js?v=d20f1b508d";
import {assignControllers} from "./controller-voices.js?v=d20f1b508d";

const arrow='<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';
const speaker='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q3 4 0 8M19 5q6 7 0 14"/></svg>';
const bus='https://www.faa.gov/air_traffic/publications/atpubs/';
const searchText=text=>text.toLowerCase().replace(/\b(?:non[ -]?towered|untowered)\b/g,"nontowered").replace(/tear[ -]drop/g,"teardrop").replace(/forty[ -]five/g,"45").replace(/[^a-z0-9]+/g," ").trim();
const keywords=query=>searchText(query).split(" ").filter(t=>t&&!["a","the","for","to","on","of","into","and","making","runway"].includes(t));
const stationNames={CTAF:"CTAF",GND:"Ground",TWR:"Tower",APP:"Approach",DEP:"Departure"};
const scenarios=guideTopics.flatMap(t=>t.items);
const site=m=>m.meta.runways?.towerClosed||AIRPORTS[m.meta.airportId]?.freqs.ctaf?"nontowered":"towered";
function reference(item){
  if(item.id==="bravo-sixteen")return ["Intersection takeoffs · FAA",bus+"AIM_html/chap4_section_3.html"];
  if(item.group===0)return ["Pattern entry lesson · GL4","/lesson/gl4/entry/"];
  if(item.group===7)return ["Say again · FAA",bus+"pcg_html/glossary-s.html"];
  if(item.group===6||item.group===11||item.group===21||item.group===22)
    return ["Air traffic services · FAA",bus+"AIM_html/chap4_section_1.html"];
  if(site(item)==="nontowered")
    return ["Non-towered operations · FAA","https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_90-66C.pdf"];
  if(item.meta.topic==="Taxi")return ["Taxi instructions · FAA",bus+"AIM_html/chap4_section_3.html"];
  return ["Tower operations · FAA",bus+"AIM_html/chap4_section_3.html"];
}

function lessonPicker(){
  return '<div class="sc-mobile-picker"><select id="sc-picker" aria-label="Choose a radio call">'+
    guideTopics.map(t=>'<optgroup label="'+esc(t.station+' · '+t.title)+'">'+t.items.map(m=>'<option value="'+m.id+'">'+esc(m.label)+'</option>').join("")+'</optgroup>').join("")+
    '</select><button id="sc-find" type="button" aria-label="Search radio calls" aria-expanded="false" aria-controls="sc-menu">'+
    '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 6 6"/></svg></button></div>'+
    '<aside id="sc-menu" class="sc-menu" aria-label="Radio call topics">'+
    '<label class="sc-search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="M15 15l6 6"/></svg>'+
    '<input type="search" id="sc-search" placeholder="Find a radio call" aria-label="Find a radio call"></label>'+
    '<div class="sc-sites" aria-label="Airport type" role="group">'+
    '<button type="button" data-site="" aria-pressed="true">All</button><button type="button" data-site="nontowered" aria-pressed="false">Non-towered</button><button type="button" data-site="towered" aria-pressed="false">Towered</button></div>'+
    '<div class="sc-topics">'+guideTopics.map(t=>
      '<details data-sc-topic="'+t.group+'"><summary>'+esc(t.title)+'<span aria-hidden="true">'+t.items.length+'</span></summary>'+
      t.items.map(m=>'<button type="button" data-sc-item="'+m.id+'"><i aria-hidden="true"></i><span>'+esc(m.label)+'</span></button>').join("")+'</details>').join("")+
    '<div class="sc-nomatch" hidden>Try another word or <button type="button" id="sc-clear">clear search</button>.</div></div></aside>';
}

// The same view is used in Radio Trainer and in the offline study guide.
// Only the audio source, simulator launch and saved aircraft differ.
export function mountStudyGuide(host,{store,audio,launch,initial={},standalone=false}){
  const $=selector=>host.querySelector(selector);
  const $$=selector=>Array.from(host.querySelectorAll(selector));
  const url=new URL(location.href);
  const params=standalone?new URLSearchParams(url.hash.slice(1)):url.searchParams;
  const old=standalone?url.hash.slice(1):null;
  let item=findScenario(initial.id||params.get("case")||old)||scenarios[0];
  let method=initial.method||params.get("taxi")||"full";
  if(!/^(full|after(-[a-z0-9-]+)?|early)$/.test(method))method="full";
  const start=initial.index ?? (Number(params.get("call"))-1);
  let index=Number.isSafeInteger(start)&&start>=0?start:null;
  let scene,roster,exchange,playlist;
  let disposed=false;
  const matchCache=new Map();
  const route=standalone?"http://127.0.0.1:8928/radio/":"./";
  host.innerHTML='<section class="sc-school" aria-labelledby="sc-page-title">'+
    '<header class="sc-intro">'+(standalone?"":'<a class="sc-back" href="'+route+'">'+arrow+' Radio Trainer</a>')+
    '<h1 id="sc-page-title">Radio call study guide</h1></header>'+
    '<div class="sc-layout">'+lessonPicker()+'<article id="sc-work" tabindex="-1" aria-labelledby="sc-title"></article></div></section>';
  const work=$("#sc-work"),picker=$("#sc-picker"),search=$("#sc-search");
  const finder=$("#sc-find"),menu=$("#sc-menu");
  const sites=$$("[data-site]");
  let selectedSite="";
  const showFinder=open=>{
    finder.setAttribute("aria-expanded",String(open));
    menu.classList.toggle("sc-open",open);
    finder.setAttribute("aria-label",open?"Close radio call search":"Search radio calls");
    if(open){stopFlight();exchange?.stop();search.focus()}
  };
  finder.onclick=()=>showFinder(finder.getAttribute("aria-expanded")!=="true");
  for(const b of sites)b.onclick=()=>{
    selectedSite=b.dataset.site;
    $(".sc-topics").scrollTop=0;
    filter();
    updateNavigation();
    const first=menu.querySelector("details:not([hidden])");
    if(first&&!menu.querySelector("details[open]:not([hidden])"))first.open=true;
  };
  const lookup=m=>{
    if(!matchCache.has(m.id)){
      const t=scenarioTopics[m.group];
      matchCache.set(m.id,searchText([m.label,m.meta.title,t.title,t.station,m.meta.find,m.id,m.meta.airportId,
        AIRPORTS[m.meta.airportId]?.name,
        m.meta.runways?.field||m.meta.runways?.tower,site(m)==="nontowered"?"ctaf uncontrolled nontowered non towered":"towered atc",m.id==="direct-midfield"?"downwind runway 12":"",
        (m.group===3||m.group===9)?"taxi progressive ground":m.group===7?"say again static blocked repeat":""].join(" ")));
    }
    return matchCache.get(m.id);
  };
  function filter(){
    const terms=keywords(search.value);
    for(const b of sites)b.setAttribute("aria-pressed",String(selectedSite===b.dataset.site));
    let count=0;
    for(const d of $$("[data-sc-topic]")){
      let shown=0;
      for(const b of d.querySelectorAll("button")){
        const m=findScenario(b.dataset.scItem);
        b.hidden=!!selectedSite&&site(m)!==selectedSite || !terms.every(t=>t==="towered"||t==="nontowered"?site(m)===t:lookup(m).includes(t));
        if(!b.hidden)shown++;
        if(m===item)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current");
      }
      d.hidden=!shown;
      d.open=!!terms.length||Number(d.dataset.scTopic)===item.group;
      d.querySelector("summary span").textContent=shown;
      count+=shown;
    }
    $(".sc-nomatch").hidden=!!count;
  }
  search.oninput=()=>{
    $(".sc-topics").scrollTop=0;
    filter();
  };
  menu.onkeydown=e=>{
    if(e.key==="Escape"&&finder.getAttribute("aria-expanded")==="true"){e.preventDefault();showFinder(false);finder.focus()}
  };
  search.onkeydown=e=>{
    if(e.key==="Enter"&&!e.isComposing)host.querySelector("button[data-sc-item]:not([hidden])")?.click();
  };
  $("#sc-clear").onclick=()=>{search.value="";selectedSite="";filter();updateNavigation();search.focus()};
  for(const d of $$("[data-sc-topic]")){
    d.ontoggle=()=>{
      if(disposed||!d.open||keywords(search.value).length)return;
      for(const other of $$("[data-sc-topic]"))if(other!==d)other.open=false;
    };
  }
  $(".sc-topics").onclick=e=>{
    const b=e.target.closest("[data-sc-item]");
    if(b)choose(findScenario(b.dataset.scItem));
  };
  picker.onchange=()=>choose(findScenario(picker.value));
  function remember(){
    const next=new URL(location.href);
    const p=standalone?new URLSearchParams():next.searchParams;
    p.set("case",item.id);
    if(!standalone)p.set("training","study");
    if(index)p.set("call",index+1);else p.delete("call");
    if(method!=="full")p.set("taxi",method);else p.delete("taxi");
    if(standalone)next.hash=p.toString();
    try{history.replaceState(null,"",next)}catch{}
  }
  function choose(target,using="full",call=0){
    stopFlight();
    item=target;
    showFinder(false);
    if(selectedSite&&site(target)!==selectedSite)selectedSite="";
    method=using;
    index=call;
    search.value="";
    build();
    scrollToPanel();
  }
  function scrollToPanel(){
    work.focus({preventScroll:true});
    if(work.getBoundingClientRect().top<58)work.scrollIntoView({block:"start",behavior:"instant"});
  }
  function build(){
    scene=buildScenario(item,store,method);
    roster=assignControllers(store.pilotVoice,null,scene.airport.id);
    method=scene.method;
    index=Math.min(index??scene.requestIndex,scene.calls.length-1);
    picker.value=item.id;
    filter();
    render();
    // A deep link or a category change should reveal the selected entry
    // without moving the page or stealing focus from the example.
    const active=menu.querySelector("[aria-current]");
    const topics=$(".sc-topics");
    if(active&&topics.clientHeight&&topics.scrollHeight>topics.clientHeight){
      const rect=active.getBoundingClientRect(),frame=topics.getBoundingClientRect();
      if(rect.top<frame.top||rect.bottom>frame.bottom)topics.scrollTop+=rect.top-frame.top-96;
    }
  }
  function jump(n){
    stopFlight();
    index=n;
    render();
    scrollToPanel();
  }
  function updateNavigation(){
    const path=selectedSite?scenarios.filter(m=>site(m)===selectedSite):scenarios;
    const pos=path.indexOf(item);
    $("#sc-prev").disabled=!index&&pos<=0;
    $("#sc-prev").onclick=()=>{
      if(index)return jump(index-1);
      if(pos>0)choose(path[pos-1],"full",Number.MAX_SAFE_INTEGER);
    };
    $("#sc-next").onclick=()=>index+1===scene.calls.length?choose(path[pos+1]||path[0]):jump(index+1);
  }
  function stopFlight(){
    if(!playlist)return;
    clearTimeout(playlist.timer);
    playlist=null;
    exchange?.stop();
    $("#sc-play-all")?.setAttribute("aria-pressed","false");
  }
  // No timer runs ahead of the audio. A jump, a new example or a single
  // Listen button invalidates the entire sequence, including a pending gap.
  async function playThrough(player,n){
    if(disposed||playlist!==player)return;
    const refocus=document.activeElement===$("#sc-play-all");
    index=n;
    render();
    const button=$("#sc-play-all");
    if(refocus)button.focus({preventScroll:true});
    const ok=await exchange.play();
    if(playlist!==player)return;
    if(!ok||index+1>=scene.calls.length){stopFlight();return}
    player.timer=setTimeout(()=>playThrough(player,n+1),scene.calls[n].step.waitForReply?3300:1150);
  }
  function render(){
    exchange?.dispose();
    remember();
    const {calls,airport,run}=scene;
    const t=scenarioTopics[item.group],parts=guideSteps(item,scene);
    const last=index===calls.length-1;
    const [source,href]=reference(item);
    const choice=scene.taxiOptions.length?'<label class="sc-taxi">Taxi example<select id="sc-taxi"><option value="full">Full readback</option>'+
      scene.taxiOptions.map(o=>'<option value="'+esc(o.value)+'">'+esc(o.label)+'</option>').join("")+'</select></label>':"";
    const group=t.station==="Start here"?(site(item)==="nontowered"?"Non-towered":"Towered"):item.group===7?"Say again":t.station;
    const steps=parts.length<2?"":'<div class="sc-sequence'+(parts.length>5?" sc-long":parts.length>3?" sc-medium":"")+'" role="group" aria-label="Calls in this example">'+
      parts.map(({name},n)=>'<button type="button" data-sc-jump="'+n+'" '+(index===n?'aria-current="step"':'')+
        ' aria-label="Call '+(n+1)+' of '+calls.length+', '+esc(name)+'"><b>'+(n+1)+'</b><span>'+esc(name)+'</span></button>').join("")+
      '<select id="sc-moment" aria-label="Go to a call">'+parts.map(({name},n)=>'<option value="'+n+'" '+(index===n?'selected':'')+'>Call '+(n+1)+' of '+parts.length+' · '+esc(name)+'</option>').join("")+'</select></div>';
    const player=steps?'<div class="sc-flow">'+steps+
      '<button id="sc-play-all" type="button" aria-pressed="'+Boolean(playlist)+'" aria-label="Play all '+parts.length+' calls in order">'+
      '<svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="currentColor"><path d="M4 2 14 8 4 14Z"/><rect x="3" y="3" width="10" height="10" rx="1"/></svg>'+
      '<span>Play all</span><span>Stop</span></button></div>':"";
    const caption=parts[index].when;
    work.innerHTML='<header class="sc-head"><div><div class="sc-label">'+esc(group)+' · '+esc(airport.name)+'</div>'+
      '<h2 id="sc-title">'+esc(item.label)+'</h2></div>'+choice+'</header>'+
      '<p class="sc-when">'+esc(caption)+'</p>'+player+
      '<div class="sc-lesson"></div>'+
      '<div class="sc-nav"><div class="sc-counter">'+(calls.length>1?"Call "+(index+1)+" of "+calls.length:"One call")+'</div>'+
      '<button type="button" id="sc-prev">'+arrow+' Back</button>'+
      '<button type="button" id="sc-next">'+(last?"Next example":"Next call")+arrow+'</button></div>'+
      '<section class="sc-note"><h3>What to remember</h3><p>'+esc(run.why)+'</p></section>'+
      '<div class="sc-footer"><a target="_blank" rel="noopener noreferrer" href="'+(standalone&&href.startsWith("/")?"https://squawkschool.com":"")+href+'">'+esc(source)+' ↗</a>'+
      '<button type="button" id="sc-fly" title="Open this flight in the '+(standalone?"local ":"")+'Radio Trainer">'+
        (standalone?"Practice in local trainer":"Practice this flight")+arrow+'</button></div>';
    exchange=mountExchange($(".sc-lesson"),{item,scene,index,store,audio,roster,onManual:stopFlight});
    if(player)$("#sc-play-all").onclick=()=>{
      if(playlist){stopFlight();return}
      audio.unlock();
      playlist={};
      playThrough(playlist,0);
    };
    $("#sc-fly").onclick=()=>{
      stopFlight();
      exchange?.dispose();
      exchange=null;
      audio.unlock();
      launch(item.meta.id,{view:"scenario",id:item.meta.id,ids:t.items.map(m=>m.meta.id),method,index},{seed:scene.seed,weather:scene.weather});
    };
    if(choice){
      const select=$("#sc-taxi");
      select.value=method;
      // Go straight to the request. Switching back shows the readback
      // at the same point on the route so the student can compare both.
      select.onchange=()=>choose(item,select.value,select.value==="full"?scene.requestIndex:null);
    }
    for(const b of $$("[data-sc-jump]"))b.onclick=()=>jump(+b.dataset.scJump);
    if($("#sc-moment"))$("#sc-moment").onchange=e=>jump(+e.target.value);
    const marker=$("[data-sc-jump][aria-current]");
    if(marker){
      const row=marker.parentElement;
      row.scrollLeft=Math.max(0,marker.offsetLeft-(row.clientWidth-marker.offsetWidth)/2);
    }
    updateNavigation();
  }
  build();
  return ()=>{disposed=true;stopFlight();exchange?.dispose()};
}

// Shared by the standalone guide, trainer and the original-call debrief.
function mountExchange(host,{item,scene,index,store,audio,roster,onManual}){
  const $=selector=>host.querySelector(selector);
  const $$=selector=>Array.from(host.querySelectorAll(selector));
  const {calls,callsign,run,closing}=scene;
  const call=calls[index],t=scenarioTopics[item.group],last=index===calls.length-1;
  let playing,turn=0;
  function activeLine(row){
    for(const el of $$(".sc-lines>section"))el.classList.toggle("sc-on-air",el===row);
  }
  function stop(){
    turn++;
    audio.stop();
    activeLine();
    if(playing){playing.classList.remove("sc-speaking");playing.setAttribute("aria-pressed","false");playing=null}
  }
  async function listen(button,message){
    if(button)onManual?.();
    const same=button&&button===playing;
    stop();
    if(same)return;
    audio.unlock();
    const key=turn;
    $(".sc-alert").textContent="";
    playing=button;
    button?.classList.add("sc-speaking");
    button?.setAttribute("aria-pressed","true");
    let failed=false;
    const unavailable=()=>{failed=true;if(key===turn)$(".sc-alert").textContent="Audio unavailable. The full text is shown here."};
    try{
      const rows=Array.isArray(message)?$$(".sc-lines>section"):[button.closest("section")];
      for(const [i,{text,role,breakup,pace,pauseMs}] of [].concat(message).entries()){
        const gap=pauseMs||(!button?380:0);
        if(gap&&i&&turn===key)await new Promise(resolve=>setTimeout(resolve,gap));
        if(turn!==key||failed)break;
        await audio.speak({text,role,breakup,pilotVoice:store.pilotVoice,
          controllerVoice:roster[role],
          onStart:()=>{if(turn===key)activeLine(rows[i])},
          clean:role==="pilot",speed:(store.rate||1)*(pace||1),onNoVoice:unavailable});
      }
    }catch{unavailable()}
    finally{if(turn===key){activeLine();button?.setAttribute("aria-pressed","false");button?.classList.remove("sc-speaking");playing=null}}
    return turn===key&&!failed;
  }
  function playButton(attrs,label,short="Listen"){
    return '<button type="button" class="sc-listen" '+attrs+' aria-pressed="false" aria-label="'+esc(label)+'">'+
      speaker+'<i aria-hidden="true"></i><span>'+esc(short)+'</span><span>Stop</span></button>';
  }
  function received(msg,i,closing=false){
    const info=radioLine(msg),who=info.label.charAt(0).toUpperCase()+info.label.slice(1);
    return '<section class="sc-received"><div class="sc-speaker"><h3>'+esc(who)+'</h3>'+
      playButton('data-'+(closing?"closing":"incoming")+'="'+i+'"',"Listen to "+who)+
      '</div><p>'+esc(info.transcript).replace("[static]",'<em>[static]</em>')+'</p></section>';
  }
  const frequency=call.channel?.freq||run.startFreq;
  const station=stationNames[call.channel?.short]||call.channel?.short||t.station;
  const pilot={role:"pilot",text:call.spoken};
  const ends=last?closing:[];
  const conversation=[...call.incoming.map(radioLine),pilot,...ends.map(radioLine)];
  const many=conversation.length>1;
  host.innerHTML='<figure class="sc-figure"><div class="sc-visual"></div>'+
      '<figcaption class="sc-strip"><span class="sc-channel">'+esc(station)+' <b>'+esc(frequency)+'</b></span><span>'+esc(callsign.displayFull)+'</span></figcaption></figure>'+
      '<div class="sc-lines">'+call.incoming.map((m,i)=>received(m,i)).join("")+
      '<section id="sc-answer"><div class="sc-speaker"><h3>What you say</h3>'+
      playButton('id="sc-example"',"Listen to the pilot call")+'</div><p>'+markedCall(call)+'</p></section>'+
      ends.map((m,i)=>received(m,i,true)).join("")+
      (many?playButton('id="sc-exchange"',"Play the complete exchange","Play exchange"):"")+
      '<div class="sc-alert" role="status"></div></div>';
  const release=mountScenarioVisual($(".sc-visual"),item,scene,call,index);
  for(const b of $$("[data-incoming]"))b.onclick=()=>listen(b,radioLine(call.incoming[+b.dataset.incoming]));
  for(const b of $$("[data-closing]"))b.onclick=()=>listen(b,radioLine(ends[+b.dataset.closing]));
  $("#sc-example").onclick=e=>listen(e.currentTarget,pilot);
  if(many)$("#sc-exchange").onclick=e=>listen(e.currentTarget,conversation);
  return {stop,play:()=>listen(null,conversation),dispose:()=>{stop();release?.()}};
}

export function reviewExchange(host,{meta,flight,stepId,store,audio,roster}){
  const item=findScenario(meta.id);
  if(!item)return;
  const scene=scenarioFromRun(item,flight);
  const index=scene.calls.findIndex(c=>c.step.id===stepId);
  if(index<0)return;
  const part=guideSteps(item,scene)[index];
  host.innerHTML='<div class="sc-school sc-review"><p class="sc-when">'+esc(part.when)+'</p>'+
    '<div class="sc-lesson"></div><section class="sc-note"><h3>What to remember</h3><p>'+esc(scene.run.why)+'</p></section></div>';
  return mountExchange(host.querySelector(".sc-lesson"),{item,scene,index,store,audio,roster}).dispose;
}

// Color only whole phrases from the recorded line. No alternate grading text
// or replacement callsign is introduced by the illustration.
export function markedCall(call){
  const line=call.spoken.charAt(0).toUpperCase()+call.spoken.slice(1);
  const parts=line.split(/(, )/);
  const mark=(s,kind)=>'<span class="sc-'+kind+'">'+esc(s)+'</span>';
  if(parts.length===1)return mark(line,"current");
  const ctaf=call.channel?.short==="CTAF";
  const initial=/^(Squawk|Liberty|International) (Ground|Tower|Departure|Approach)$/i.test(parts[0]);
  const content=ctaf||initial?4:0;
  return parts.map((part,n)=>{
    if(n%2 || n<content || (!initial&&n===parts.length-1))return esc(part);
    if(/^cross runway\b/i.test(part))return mark(part,"plan");
    if(call.node.ground&&(/\bvia\b/i.test(part)||/^Mike$/i.test(part)))return mark(part,"current");
    if(/^(two thousand|four thousand five hundred)$/i.test(part))return mark(part,"current");
    if(/^(?:hold(?:ing)? short|holding (?:in )?position|unable|birds|negative contact|remaining outside|say again)/i.test(part))return mark(part,"caution");
    const split=part.match(/^(.+?)( for | to )((?:(?:the )?(?:left|right) downwind|the forty-five|Runway).*)$/i);
    if(ctaf&&split&&n===content)return mark(split[1],"current")+esc(split[2])+mark(split[3],"plan");
    return mark(part,n===content?"current":"plan");
  }).join("");
}
