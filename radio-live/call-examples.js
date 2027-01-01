// A reference beside the mic, separate from drafts and from recognition.
// The examples use the same flight state and callsign as full Help.
import {$,attr,esc,html,show,text} from "./ui.js?v=0a1d61a406";

export function exampleLine(w,line){
  const id=[w.cs.fullSpoken,w.cs.abbrevSpoken].find(name=>name&&line.includes(name));
  return id?line.split(id).map(esc).join("<strong>"+esc(id)+"</strong>"):esc(line);
}

// These labels describe authored examples only. They never interpret
// speech or change the instruction the student actually received.
export function replyPurpose(line){
  if(!line)return;
  if(/request progressive taxi/i.test(line))return "Request progressive taxi";
  if(/say again slowly/i.test(line))return "Ask for a slower repeat";
  if(/say again/i.test(line))return "Ask for a repeat";
  if(/request flight following/i.test(line))return "Ask for flight following";
  if(/request taxi back|taxiing back .*for departure/i.test(line))return "Taxi back for departure";
  if(/to the run-up area/i.test(line))return "Use the run-up area";
  if(/going around/i.test(line))return "If you go around";
  if(/lost sight of/i.test(line))return "If you lost sight of traffic";
  if(/negative contact/i.test(line))return "If you don’t see traffic";
  if(/need (?:a minute|another minute|(?:a little )?more time)/i.test(line))return "Ask for more time";
  if(/request own navigation/i.test(line))return "Request own navigation";
}

function currentCall(f){
  const w=f.world;
  // Don't reveal an instruction while the controller is speaking, or
  // present a call to another facility as appropriate on this frequency.
  if(f.monitoring||w.done||w.pending||w.receivingWeather||w.need==="tune"||w.canChoose||
     !f.com.onChannel||w.air.active?.own||w.air.pendingCorrection()||w.radioLocked)return;
  const h=f.help();
  // Some Help entries only describe an optional change of plan. There
  // isn't a transmission due while taxiing or waiting for instructions.
  if(h?.example)return h;
}
export function exampleChoices(f,h=currentCall(f)){
  if(!h?.example)return [];
  // The same sentence can be a valid readback in one situation and an
  // unsafe movement in the next. Preview locally, never send an example.
  const valid=line=>{
    const p=f.world.preview(line);
    return !!p?.act&&!p.issue&&!p.incursion&&p.act!=="movementAlert";
  };
  if(!valid(h.example))return [];
  const alt=h.alternative;
  return alt&&alt!==h.example&&valid(alt)?[h.example,alt]:[h.example];
}

export function callExamples(reveal){
  const toggle=$("example-toggle"),next=$("example-next");
  let context,prompt,lines=[],selected=-1;

  function paintPrompt(){
    if(!prompt)return;
    const [label,task]=prompt;
    // A second reply can be a different decision. Never displace a
    // live cue to wait for traffic, get weather or check the frequency.
    const option=selected===1&&["Your turn","Try again","Optional"].includes(label)&&replyPurpose(lines[1]);
    const heading=option?"Option":label,description=option||task;
    text("step-label",heading);text("step-text",description);
    $("next-step").toggleAttribute("data-ready",label==="Your turn");
    attr("next-step","aria-label",heading+". "+description+". Pause for help with this call.");
  }
  function paint(){
    const open=selected>=0;
    show("example-toggle",lines.length>0);
    attr("example-toggle","aria-expanded",open);
    attr("example-toggle","aria-label",open?"Hide example call":"Show example call");
    text("example-label",open?"Hide":"Example");
    show("call-example",open);
    html("example-text",open?exampleLine(context.world,lines[selected]):"");
    show("example-next",open&&lines.length>1);
    if(open&&lines.length>1){
      const label=selected?"First reply":"Other reply";
      text("example-choice",label);
      next.toggleAttribute("data-back",selected>0);
      attr("example-next","aria-label",label+". Showing example "+(selected+1)+" of "+lines.length);
    }
    for(const input of [$("ptt"),$("words")]){
      if(open)input.setAttribute("aria-describedby","example-text");
      else input.removeAttribute("aria-describedby");
    }
  }
  function choose(i){
    const log=$("calls");
    const following=log.scrollHeight-log.scrollTop-log.clientHeight<35;
    selected=i;
    paint();
    paintPrompt();
    if(following)log.scrollTop=log.scrollHeight;
    if(i>=0){
      $("example-text").scrollTop=0;
      // A spacebar press immediately after revealing the line should
      // key the mic. Don't bring up a phone keyboard for a voice user.
      if(!$("voice-row").hidden&&!$("ptt").disabled)$("ptt").focus({preventScroll:true});
      reveal();
    }
  }
  function clear(){
    context=null;lines=[];selected=-1;paint();
  }
  function hide(){
    if(selected<0)return false;
    choose(-1);
    return true;
  }
  function showLine(line){
    const i=lines.indexOf(line);
    if(i>=0)choose(i);
  }
  function update(f,step,busy){
    prompt=step;
    show("call-prompt",!!step);show("next-step",!!step);
    $("next-step").disabled=!!busy;
    refresh(f,!!step,busy);
    paintPrompt();
  }
  function refresh(f,enabled,busy){
    toggle.disabled=next.disabled=!!busy;
    const w=f.world;
    const same=context&&context.world===w&&context.visit===w.com.visit&&context.sent===f.visits.length;
    // Preserve the exact words through key-down, dictation and release.
    // Other aircraft can use the frequency without closing the card.
    if(enabled&&same&&busy)return;
    const h=enabled&&currentCall(f);
    if(!h){
      if(context)clear();
      return;
    }
    const keep=same&&context.need===w.need&&context.phase===w.own.phase&&context.title===h.title;
    if(keep&&context.example===h.example&&context.alternative===h.alternative)return;
    context={world:w,visit:w.com.visit,sent:f.visits.length,need:w.need,phase:w.own.phase,
      title:h.title,example:h.example,alternative:h.alternative};
    const prior=lines[selected];
    lines=exampleChoices(f,h);
    // Keep a live position report up to date, but never switch a pilot
    // who chose the other reply back to the default without asking.
    if(!keep||!lines[selected]||selected===1&&prior!==lines[1])selected=-1;
    paint();
  }
  toggle.onclick=()=>{if(!hide()&&lines.length)choose(0);};
  next.onclick=()=>{if(lines.length>1)choose((selected+1)%lines.length);};
  for(const b of [toggle,next])b.onpointerdown=e=>{
    if(document.activeElement===$("words"))e.preventDefault();
  };
  return {update,clear,hide,showLine,has:line=>lines.includes(line)};
}
