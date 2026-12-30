import {$,icon} from "./ui.js";

// Practice stays in the Help sheet. It uses the same local speech
// recognizer as COM, but only previews a call against the paused world.
// No recording, transcript or result is added to the flight or saved.
export function rehearsal(){
  return `<details id="trial"><summary>Try it off air</summary>
    <p>Practice as often as you like. Nothing goes on the radio.</p>
    <div class="trial-controls">
      <button type="button" id="trial-mic" class="button secondary">${icon("mic",17)}<span></span></button>
      <button type="button" id="trial-type" class="icon" aria-label="Type a practice call">${icon("keyboard",20)}</button>
    </div>
    <small id="trial-info"></small>
    <form id="trial-entry" hidden>
      <textarea aria-label="Practice call" rows="3" maxlength="490" placeholder="Type a call to check it"></textarea>
      <button type="submit" class="button secondary">Check my call</button>
    </form>
    <div id="trial-result" role="status" aria-live="polite" aria-atomic="true" hidden>
      <p></p><span></span>
    </div>
  </details>`;
}

export function bindRehearsal(rx,example,stopPlayback){
  const panel=$("trial"),mic=$("trial-mic"),type=$("trial-type"),info=$("trial-info");
  const result=$("trial-result"),form=$("trial-entry"),input=form.querySelector("textarea");
  const {input:speech,w}=rx,model=w.preview(example);
  let state="",serial=0,pressed=null,disposed=false;
  const usable=()=>!disposed&&panel.open&&rx.paused&&rx.w===w&&panel.isConnected;
  function refresh(){
    const loading=!rx.voice&&!["needed","error"].includes(speech.phase);
    const unavailable=!speech.supported||speech.denied;
    const message={opening:"Opening mic…",speaking:"Release to check",checking:"Checking…"}[state];
    const label=message||(rx.voice?"Hold to rehearse":loading?"Loading voice…":speech.phase==="error"?"Retry voice":"Enable voice");
    mic.hidden=type.hidden=unavailable;
    mic.disabled=!state&&loading;
    mic.toggleAttribute("data-keyed",state==="speaking");
    mic.querySelector("span").textContent=label;
    type.setAttribute("aria-expanded",String(!form.hidden));
    if(unavailable)form.hidden=false;
    info.textContent=unavailable?"Mic unavailable. You can type a practice call.":
      state==="opening"?"Allow the microphone, then speak.":rx.voice?"":loading?"You can type while voice loads.":"On-device speech · 57 MB once";
    info.hidden=!info.textContent;
  }
  function show(message,kind="retry",heard=""){
    result.hidden=false;
    result.dataset.kind=kind;
    result.firstElementChild.hidden=!heard;
    result.firstElementChild.textContent=heard?"Mic heard “"+heard+"”":"";
    result.lastElementChild.textContent=message;
    result.scrollIntoView({block:"nearest"});
  }
  function assess(text,meta,voice=false){
    if(!usable())return;
    if(!text)return show(voice?"I couldn’t hear that. Hold the mic while you speak.":"Enter your call first.");
    const {parsed,uncertain}=voice?rx.assessVoice(text,meta):{parsed:w.preview(text)};
    const heard=voice?text:"";
    if(uncertain)return show("Check what the mic heard and try again.","retry",heard);
    if(parsed.issue)return show(parsed.hint||"Check the example and try again.","retry",heard);
    if(!parsed.act||parsed.act!==model.act||parsed.plan&&model.plan&&parsed.plan!==model.plan)
      return show("That’s a different request. Compare it with the example above.","other",heard);
    show("That works here. Close Help to make your call when the frequency is clear.","good",heard);
  }
  function cancel(){
    ++serial;
    pressed=null;
    if(!state)return;
    state="";
    speech.cancel();
    refresh();
  }
  function start(source){
    if(!usable()||!rx.voice||state)return;
    stopPlayback();
    const token=++serial;
    const current=()=>usable()&&token===serial;
    state="opening";pressed=source;
    result.hidden=true;
    refresh();
    function fail(reason){
      if(!current())return;
      cancel();
      show(speech.denied?"Microphone access is blocked.":reason==="long"?"Try a shorter call.":"I couldn’t hear that. Hold the mic while you speak.");
    }
    speech.start({
      airborneCTAF:w.com.active.station==="ctaf"&&w.own.p.ft>5,
      onReady:()=>{if(current()){state="speaking";refresh();}},
      onRelease:()=>{if(current()){state="checking";refresh();}},
      onError:fail,
      onEnd:(best,_,meta)=>{
        if(!current())return;
        state="";pressed=null;refresh();
        assess(best?.trim(),meta,true);
      }
    }).catch(fail);
  }
  function release(source){
    if(source!==pressed)return;
    pressed=null;
    if(state==="opening"){cancel();return;}
    if(state==="speaking"){state="checking";refresh();speech.stop();}
  }
  mic.oncontextmenu=e=>e.preventDefault();
  mic.onpointerdown=e=>{
    if(!rx.voice||e.button!==0||!e.isPrimary||state)return;
    e.preventDefault();
    mic.setPointerCapture(e.pointerId);
    start(e.pointerId);
  };
  mic.onpointerup=e=>release(e.pointerId);
  mic.onlostpointercapture=mic.onpointercancel=e=>{if(e.pointerId===pressed)cancel();};
  mic.onkeydown=e=>{
    if(e.code==="Space"&&rx.voice){e.preventDefault();if(!e.repeat)start("space");}
  };
  mic.onkeyup=e=>{if(e.code==="Space"){e.preventDefault();release("space");}};
  mic.onblur=()=>{if(pressed==="space")cancel();};
  mic.onclick=e=>{
    if(!rx.voice){speech.download();refresh();return;}
    // Keyboard activation or an accessibility switch can toggle recording.
    if(!e.detail){if(pressed==="click")release("click");else start("click");}
  };
  type.onclick=()=>{
    cancel();
    form.hidden=!form.hidden;
    refresh();
    if(!form.hidden)input.focus();
  };
  form.onsubmit=e=>{
    e.preventDefault();
    cancel();stopPlayback();
    assess(input.value.trim());
  };
  panel.ontoggle=()=>{
    if(disposed)return;
    if(panel.open){refresh();panel.scrollIntoView({block:"nearest"});}
    else cancel();
  };
  // A page can be hidden during the permission prompt, recording or
  // decoding. Leave no open stream or pending result when coming back.
  const hide=()=>{if(document.hidden)cancel();};
  document.addEventListener("visibilitychange",hide);
  window.addEventListener("pagehide",cancel);
  rx.onVoiceChange=refresh;
  refresh();
  return {cancel,dispose(){
    disposed=true;cancel();
    document.removeEventListener("visibilitychange",hide);
    window.removeEventListener("pagehide",cancel);
    if(rx.onVoiceChange===refresh)rx.onVoiceChange=null;
  }};
}
