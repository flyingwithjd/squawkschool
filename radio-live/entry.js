import {whenUnlocked,retryStartup} from "../js/gate.js?v=b64da88581";
import {icon} from "./icons.js?v=b64da88581";

import {onlineRadio,onServiceChange,checkService,serviceState,speechPrivacy} from "./service.js?v=b64da88581";
import {initPractice} from "./practice.js?v=b64da88581";

const $=id=>document.getElementById(id);
const simKeys=["field","flight","start","wind","direction","seed","controls"];
const title=document.title;
// Each airport visit owns a draft. A listener can use Back and Forward
// without overwriting an earlier choice at the same field.
const drafts=new Map();
let visit=Date.now();
let radio,factory,loadRadio,chooser,routeNumber=0,previousURL;
function updateNotice(){
  const state=serviceState(),visible=state==="busy"||state==="offline";
  $("service-notice").hidden=!visible;
  if(!visible)return;
  const label=state==="busy"?"Advanced radio busy":"Advanced radio unavailable";
  const details="Unconfirmed calls stay ungraded. Retry when the radio is available.";
  for(const [id,value] of [["service-label",label],["service-detail",details]]){
    if($(id).textContent!==value)$(id).textContent=value;
  }
}
function view(flying){
  $("launch").hidden=$("launch-nav").hidden=flying;
  $("flight").hidden=$("flight-nav").hidden=!flying;
  document.body.classList.toggle("planning",!flying);
  const skip=document.querySelector(".skip");
  skip.href=flying?"#flight":"#launch";
  skip.textContent=flying?"Skip to the radio":"Skip to airports";
  $("home-guide").close();
  $("warmup").close();
  updateNotice();
  document.title=title;
}

// The front page only inspects stored voice files unless Download is pressed.
// Fetch the simulator when an airport has been picked. The audio context
// is only unlocked by an explicit action such as "Listen to Tower".
function prepare(){
  return loadRadio??=import("./main.js?v=b64da88581");
}
function display(options,action,append=false){
  routeNumber++;
  view(true);
  $("launch").replaceChildren();
  radio.display(options,action,append);
  scrollTo(0,0);
  $("flight").focus({preventScroll:true});
}
function openFlight(config,action,plan){
  // Save the exercise once, on departure. Writing browser history on
  // every tab, wind or direction change can exhaust WebKit’s history limit.
  radio??=factory();
  drafts.set(history.state?.visit,plan);
  display(config,action,true);
  previousURL=location.search;
}
function navigate(field,plan){
  const url=new URL(location.href);
  url.hash="";
  for(const key of simKeys)url.searchParams.delete(key);
  if(field)url.searchParams.set("airport",field);
  else url.searchParams.delete("airport");
  history.pushState({fromGrid:!!field,visit:++visit,plan},"",url);
  route().catch(retryStartup);
}
function backToFields(){
  if(history.state?.fromGrid)history.back();
  else navigate();
}
async function route(first=false){
  const token=++routeNumber;
  const query=new URLSearchParams(location.search);
  previousURL=location.search;
  if(simKeys.some(k=>query.has(k))){
    const {createRadio}=await prepare();
    if(token!==routeNumber)return;
    radio??=createRadio();
    const init=Object.fromEntries(simKeys.map(k=>[k,query.get(k)]));
    // A shared link or Forward opens a silent briefing, never a hot mic.
    display({...init,mission:init.flight},"brief");
    previousURL=location.search;
    return;
  }
  radio?.leave();
  const {showHome}=await import("./home.js?v=b64da88581");
  if(token!==routeNumber)return;
  view(false);
  const field=query.get("airport");
  const selected=chooser;
  chooser=showHome($("launch"),{
    field,settings:drafts.get(history.state?.visit)??history.state?.plan,navigate,backToFields,openFlight
  });
  if(!first){
    const target=!chooser&&selected?document.querySelector(`[data-airport="${selected}"]`):null;
    if(!target)scrollTo(0,0);
    (target||$("launch")).focus({preventScroll:true});
    target?.scrollIntoView({block:"nearest"});
  }
  if(chooser){
    const {createRadio}=await prepare();
    if(token!==routeNumber)return;
    factory=createRadio;
    $("open-brief").disabled=$("listen-now").disabled=false;
  }
}

whenUnlocked(()=>{
  document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
  initPractice();
  $("speech-info").textContent=speechPrivacy;
  if(onlineRadio){
    $("host-note").hidden=false;
    $("host-note").textContent=speechPrivacy;
    const retry=$("service-retry");
    retry.onclick=async()=>{
      retry.disabled=true;
      retry.lastElementChild.textContent="Checking…";
      await checkService();
      retry.lastElementChild.textContent="Retry";
      retry.disabled=false;
    };
    onServiceChange(updateNotice);
  }
  $("airports").onclick=()=>navigate();
  $("home-help").onclick=()=>$("home-guide").showModal();
  window.addEventListener("popstate",()=>{
    // Hash-only navigation (including the skip link) must not restart a flight.
    if(location.search!==previousURL)route().catch(retryStartup);
  });
  return route(true);
});
