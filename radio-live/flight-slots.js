// Admission is separate from the frequency. Browsing, listening and the
// microphone exercises never compete with a student flying an airplane.
import {onlineRadio,flightReady,reserveFlight,serviceState,onServiceChange,coolLanguage} from "./service.js?v=d0f191212a";
import {$,text} from "./ui.js?v=d0f191212a";

export function flightSlots({rx,flight,live,listen,pause,changed}){
  const dialog=$("radio-full");
  let request,retry,idleTimer;
  function pending(next){
    request=next;
    $("start").disabled=$("join-btn").disabled=!!next;
    if(flight())text("start-label",next?"Checking availability…":flight().world.free?"Start free flight":"Start flight");
    changed();
  }
  function clear(){
    clearTimeout(idleTimer);
    pending(null);
    retry=null;
    dialog.close();
    coolLanguage();
  }
  function blocked(again,call=false){
    const state=serviceState(),paused=live()&&!flight().monitoring;
    const full=state==="full",limited=state==="limited",busy=state==="busy";
    retry=again;
    text("radio-full-title",full?"Radio is full":limited?"Too many starts at once":busy?"Radio is busy":"Radio unavailable");
    const later=full?"All training slots are in use. Please try again in a few minutes.":
      limited||busy?"Please try again in a minute.":"Check your connection and try again.";
    text("radio-full-detail",call?
      "Your flight is paused. This call hasn’t been graded. You can retry without speaking again.":
      (paused?"Your flight is paused. ":"")+later);
    $("radio-retry").querySelector("span").textContent=call?"Retry call":"Try again";
    text("radio-alternative-label",call?"Discard call":paused?"Back to pause menu":live()?"Keep listening":"Just listen");
    $("radio-alternative-icon").hidden=paused;
    if(!dialog.open)dialog.showModal();
  }
  function admit(action,call=false){
    if(request)return;
    if(!onlineRadio||flightReady()){action();activity();return;}
    // Unlock sound in the user's click, before awaiting a network response.
    rx.audio.unlock();
    const current={};
    pending(current);
    reserveFlight().then(ok=>{
      if(request!==current)return;
      pending(null);
      if(!flight()||$("sheet").open)return;
      if(document.hidden){
        // A phone can lock during readmission. Preserve the unsent call and
        // leave a way to resume instead of silently stranding a paused plane.
        if(call)blocked(()=>admit(action,true),true);
        else if(live()&&!flight().monitoring)pause();
        return;
      }
      if(!ok){blocked(()=>admit(action,call),call);return;}
      action();
      activity();
    });
  }
  function notRead(again){
    rx.pause();
    blocked(()=>admit(()=>{
      rx.resume();
      if(!again())rx.ui.alert("The situation changed. Please make a new call.",5);
      changed();
    },true),true);
  }
  function resume(){
    if(flight().monitoring){rx.resume();return;}
    admit(()=>{rx.resume();changed();});
  }
  function dismiss(){
    retry=null;
    dialog.close();
    if(live()&&!flight().monitoring)pause();
    else coolLanguage();
  }
  $("radio-retry").onclick=()=>{
    const again=retry;
    retry=null;
    dialog.close();
    again?.();
  };
  $("radio-alternative").onclick=()=>{
    const atBrief=!live();
    dismiss();
    if(atBrief)listen();
  };
  $("radio-dismiss").onclick=dismiss;
  dialog.oncancel=e=>{e.preventDefault();dismiss();};

  function activity(){
    if(!onlineRadio||!live()||!flight()||flight().monitoring||rx.paused||flight().world.done)return;
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(!live()||!flight()||flight().monitoring||rx.paused||flight().world.done)return;
      pause();
      coolLanguage();
    },600000);
  }
  if(onlineRadio){
    for(const name of ["pointerdown","keydown","input","wheel"])
      window.addEventListener(name,activity,{passive:true});
    onServiceChange(state=>{
      if(state!=="full"||request||rx.reading||!flight()||!live()||rx.paused||flight().world.done)return;
      if(flight().monitoring)return;
      // A flight returning after a long interruption must reclaim a slot.
      // Leave its airplane and log intact, without grading a stale call.
      rx.pause();
      blocked(resume);
    });
  }
  return {admit,notRead,resume,clear,activity,get checking(){return !!request;}};
}
