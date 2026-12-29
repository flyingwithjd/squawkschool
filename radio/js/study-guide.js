import {esc} from "../../js/core/util.js?v=b896ed2d67";
import {scenarioTopics,scenarios,findScenario,buildScenario,radioLine} from "../data/scenario-lessons.js?v=b896ed2d67";
import {mountScenarioVisual} from "./scenario-visual.js?v=b896ed2d67";
import {guideSteps} from "../data/call-guide.js?v=b896ed2d67";
import {AIRPORTS} from "../data/airports.js?v=b896ed2d67";
import {assignControllers} from "./controller-voices.js?v=b896ed2d67";

const arrow='<svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6"/></svg>';
const speaker='<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q3 4 0 8M19 5q6 7 0 14"/></svg>';
const bus='https://www.faa.gov/air_traffic/publications/atpubs/';
const searchText=text=>text.toLowerCase().replace(/tear[ -]drop/g,"teardrop").replace(/forty[ -]five/g,"45").replace(/[^a-z0-9]+/g," ").trim();
const keywords=query=>searchText(query).split(" ").filter(t=>t&&!["a","the","for","to","on","of","into","and","making","runway"].includes(t));
const stationNames={CTAF:"CTAF",GND:"Ground",TWR:"Tower",APP:"Approach",DEP:"Departure"};
function reference(item){
  if(item.group===0)return ["Pattern entry lesson · GL4","/lesson/gl4/entry/"];
  if(item.group<3)return ["Non-towered operations · FAA","https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_90-66C.pdf"];
  if(item.group===7)return ["Say again · FAA",bus+"pcg_html/glossary-s.html"];
  if(item.group===3)return ["Taxi instructions · FAA",bus+"aim_html/chap4_section_3.html"];
  if(item.group===6)return ["Radar services · FAA",bus+"aim_html/chap4_section_1.html"];
  return ["Tower operations · FAA",bus+"aim_html/chap4_section_3.html"];
}

function lessonPicker(){
  return '<label class="sc-mobile-picker"><span>Choose a topic</span><select id="sc-picker">'+
    scenarioTopics.map(t=>'<optgroup label="'+esc(t.title)+'">'+t.items.map(m=>'<option value="'+m.id+'">'+esc(m.label)+'</option>').join("")+'</optgroup>').join("")+
    '</select></label><aside class="sc-menu" aria-label="Radio call topics">'+
    '<label class="sc-search"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="M15 15l6 6"/></svg>'+
    '<input type="search" id="sc-search" placeholder="Find a radio call" aria-label="Find a radio call"></label>'+
    '<div class="sc-topics">'+scenarioTopics.map(t=>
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
  let index=Number.isSafeInteger(start)&&start>0?start:0;
  let scene,roster,release,playing,turn=0;
  let disposed=false;
  const matchCache=new Map();
  const route=standalone?"http://127.0.0.1:8928/radio/":"./";
  host.innerHTML='<section class="sc-school" aria-labelledby="sc-page-title">'+
    '<header class="sc-intro">'+(standalone?"":'<a class="sc-back" href="'+route+'">'+arrow+' Radio Trainer</a>')+
    '<h1 id="sc-page-title">Radio call study guide</h1></header>'+
    '<div class="sc-layout">'+lessonPicker()+'<article id="sc-work" tabindex="-1" aria-labelledby="sc-title"></article></div></section>';
  const work=$("#sc-work"),picker=$("#sc-picker"),search=$("#sc-search");
  const lookup=m=>{
    if(!matchCache.has(m.id)){
      const t=scenarioTopics[m.group];
      matchCache.set(m.id,searchText([m.label,m.meta.title,t.title,t.station,m.meta.find,m.id,m.meta.airportId,
        AIRPORTS[m.meta.airportId]?.name,
        m.meta.runways?.field,m.group<3?"ctaf uncontrolled":"towered atc",m.id==="direct-midfield"?"downwind runway 12":"",
        m.group===3?"taxi progressive ground":m.group===7?"say again static blocked repeat":""].join(" ")));
    }
    return matchCache.get(m.id);
  };
  function filter(){
    const terms=keywords(search.value);
    let count=0;
    for(const d of $$("[data-sc-topic]")){
      let shown=0;
      for(const b of d.querySelectorAll("button")){
        const m=findScenario(b.dataset.scItem);
        b.hidden=!terms.every(t=>lookup(m).includes(t));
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
  search.oninput=filter;
  search.onkeydown=e=>{
    if(e.key==="Enter"&&!e.isComposing)host.querySelector("button[data-sc-item]:not([hidden])")?.click();
  };
  $("#sc-clear").onclick=()=>{search.value="";filter();search.focus()};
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
    const same=button===playing;
    stop();
    if(same)return;
    audio.unlock();
    const key=turn;
    $(".sc-alert").textContent="";
    playing=button;
    button.classList.add("sc-speaking");
    button.setAttribute("aria-pressed","true");
    const unavailable=()=>{if(key===turn)$(".sc-alert").textContent="Audio unavailable. The full text is shown here."};
    try{
      const rows=Array.isArray(message)?$$(".sc-lines>section"):[button.closest("section")];
      for(const [i,{text,role,breakup}] of [].concat(message).entries()){
        if(turn!==key)break;
        await audio.speak({text,role,breakup,pilotVoice:store.pilotVoice,
          controllerVoice:roster[role],
          onStart:()=>{if(turn===key)activeLine(rows[i])},
          clean:role==="pilot",speed:store.rate||1,onNoVoice:unavailable});
      }
    }catch{unavailable()}
    finally{if(turn===key){activeLine();button.setAttribute("aria-pressed","false");button.classList.remove("sc-speaking");playing=null}}
  }
  function choose(target,using="full",call=0){
    item=target;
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
    if(method==="early"&&!scene.early || method.startsWith("after")&&!scene.after)method="full";
    index=Math.min(index,scene.calls.length-1);
    picker.value=item.id;
    filter();
    render();
  }
  function jump(n){
    index=n;
    render();
    scrollToPanel();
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
  function render(){
    release?.();
    stop();
    remember();
    const {calls,callsign,airport,run,closing}=scene;
    const call=calls[index],t=scenarioTopics[item.group],parts=guideSteps(item,scene);
    const last=index===calls.length-1;
    const next=scenarios[scenarios.indexOf(item)+1]||scenarios[0];
    const [source,href]=reference(item);
    const frequency=call.channel?.freq||run.startFreq;
    const station=stationNames[call.channel?.short]||call.channel?.short||t.station;
    const choice=scene.after?'<label class="sc-taxi">Taxi example<select id="sc-taxi"><option value="full">Full readback</option>'+
      (scene.early?'<option value="early">Progressive on first call</option>':'')+
      '<option value="after">Progressive after instructions</option></select></label>':"";
    const pilot={role:"pilot",text:call.spoken};
    const ends=last?closing:[];
    const conversation=[...call.incoming.map(radioLine),pilot,...ends.map(radioLine)];
    const many=conversation.length>1;
    const group=item.group===7?"Say again":t.station;
    const steps=parts.length<2?"":'<div class="sc-sequence'+(parts.length>5?" sc-long":parts.length>3?" sc-medium":"")+'" role="group" aria-label="Calls in this example">'+
      parts.map(({name},n)=>'<button type="button" data-sc-jump="'+n+'" '+(index===n?'aria-current="step"':'')+
        ' aria-label="Call '+(n+1)+' of '+calls.length+', '+esc(name)+'"><b>'+(n+1)+'</b><span>'+esc(name)+'</span></button>').join("")+
      '<select id="sc-moment" aria-label="Go to a call">'+parts.map(({name},n)=>'<option value="'+n+'" '+(index===n?'selected':'')+'>Call '+(n+1)+' of '+parts.length+' · '+esc(name)+'</option>').join("")+'</select></div>';
    const caption=parts[index].when;
    work.innerHTML='<header class="sc-head"><div><div class="sc-label">'+esc(group)+' · '+esc(airport.name)+'</div>'+
      '<h2 id="sc-title">'+esc(item.label)+'</h2></div>'+choice+'</header>'+
      '<p class="sc-when">'+esc(caption)+'</p>'+steps+
      '<div class="sc-lesson"><figure class="sc-figure"><div class="sc-visual"></div>'+
      '<figcaption class="sc-strip"><span class="sc-channel">'+esc(station)+' <b>'+esc(frequency)+'</b></span><span>'+esc(callsign.displayFull)+'</span></figcaption></figure>'+
      '<div class="sc-lines">'+call.incoming.map((m,i)=>received(m,i)).join("")+
      '<section id="sc-answer"><div class="sc-speaker"><h3>What you say</h3>'+
      playButton('id="sc-example"',"Listen to the pilot call")+'</div><p>'+markedCall(call)+'</p></section>'+
      ends.map((m,i)=>received(m,i,true)).join("")+
      (many?playButton('id="sc-exchange"',"Play the complete exchange","Play exchange"):"")+
      '<div class="sc-alert" role="status"></div></div></div>'+
      '<div class="sc-nav"><div class="sc-counter">'+(calls.length>1?"Call "+(index+1)+" of "+calls.length:"One call")+'</div>'+
      '<button type="button" id="sc-prev">'+arrow+' Back</button>'+
      '<button type="button" id="sc-next">'+(last?"Next example":"Next call")+arrow+'</button></div>'+
      '<section class="sc-note"><h3>What to remember</h3><p>'+esc(run.why)+'</p></section>'+
      '<div class="sc-footer"><a target="_blank" rel="noopener noreferrer" href="'+(standalone&&href.startsWith("/")?"https://squawkschool.com":"")+href+'">'+esc(source)+' ↗</a>'+
      '<button type="button" id="sc-fly" title="Open this flight in the '+(standalone?"local ":"")+'Radio Trainer">'+
        (standalone?"Practice in local trainer":"Practice this flight")+arrow+'</button></div>';
    release=mountScenarioVisual($(".sc-visual"),item,scene,call,index);
    for(const b of $$("[data-incoming]"))b.onclick=()=>listen(b,radioLine(call.incoming[+b.dataset.incoming]));
    for(const b of $$("[data-closing]"))b.onclick=()=>listen(b,radioLine(ends[+b.dataset.closing]));
    $("#sc-fly").onclick=()=>{
      stop();
      audio.unlock();
      launch(item.meta.id,{view:"scenario",id:item.meta.id,ids:t.items.map(m=>m.meta.id),method,index},{seed:scene.seed,weather:scene.weather});
    };
    if(choice){
      const select=$("#sc-taxi");
      select.value=method.startsWith("after")?"after":method;
      select.onchange=()=>choose(item,select.value);
    }
    for(const b of $$("[data-sc-jump]"))b.onclick=()=>jump(+b.dataset.scJump);
    if($("#sc-moment"))$("#sc-moment").onchange=e=>jump(+e.target.value);
    const marker=$("[data-sc-jump][aria-current]");
    if(marker){
      const row=marker.parentElement;
      row.scrollLeft=Math.max(0,marker.offsetLeft-(row.clientWidth-marker.offsetWidth)/2);
    }
    $("#sc-prev").disabled=!index&&item===scenarios[0];
    $("#sc-prev").onclick=()=>{
      if(index)return jump(index-1);
      const prev=scenarios[scenarios.indexOf(item)-1];
      if(prev)choose(prev,"full",Number.MAX_SAFE_INTEGER);
    };
    $("#sc-next").onclick=()=>last?choose(next):jump(index+1);
    $("#sc-example").onclick=e=>listen(e.currentTarget,pilot);
    if(many)$("#sc-exchange").onclick=e=>listen(e.currentTarget,conversation);
  }
  build();
  return ()=>{disposed=true;stop();release?.()};
}

// Color only whole phrases from the recorded line. No alternate grading text
// or replacement callsign is introduced by the illustration.
export function markedCall(call){
  const line=call.spoken.charAt(0).toUpperCase()+call.spoken.slice(1);
  const parts=line.split(/(, )/);
  const mark=(s,kind)=>'<span class="sc-'+kind+'">'+esc(s)+'</span>';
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
