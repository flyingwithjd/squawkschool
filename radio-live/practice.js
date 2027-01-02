import {radioVoice,renderVoiceButton,voiceLabel,voiceTransfer,needsVoice} from "./voice-setup.js?v=b64da88581";
import {practiceDeck,readWords,checkReading} from "./phonetics.js?v=b64da88581";
import {microphone,localWords,playback} from "./practice-audio.js?v=b64da88581";
import {tails} from "./cast.js?v=b64da88581";
import {icon} from "./icons.js?v=b64da88581";

const $=id=>document.getElementById(id);
// The mic check has three digits and two letters. Keep its prompt,
// phonetic spelling and recognizer target identical through retries.
const micExamples=tails.filter(t=>/^\d{3}[A-Z]{2}$/.test(t));
const messages={
  NotAllowedError:"Allow microphone access for this site in your browser settings, then try again.",
  SecurityError:"Allow microphone access for this site in your browser settings, then try again.",
  NotFoundError:"Connect or select a microphone, then try again.",
  NotReadableError:"The mic is busy. Close any other app using it and try again.",
  Unsupported:"Use a browser with microphone support on a secure connection.",
  ended:"The mic disconnected. Reconnect it and try again.",
  permission:"Still waiting for the mic. Check the browser’s microphone permission.",
  quiet:"Paused after 30 seconds of silence. Check your input level and try again.",
  hidden:"Paused while you were away. Start again when you’re ready.",
  decoder:"The speech check couldn’t load. You can still study with Hint and Skip. Check your connection and try again.",
  error:"Can’t access the microphone. Check your audio input and try again."
};
function feedback(result,target){
  switch(result.result){
    case "hint":return "Now read the words aloud.";
    case "partial":return "Heard "+result.symbols+". Keep going or start over.";
    case "prefix":return "Start with November for the N, then read the rest.";
    case "retry":{
      if(result.since>=target.length)return "I heard extra words. Try just the characters shown.";
      return "I heard "+result.symbols.slice(0,14)+". Check the "+target[result.since]+" and try again.";
    }
    default:return "I couldn’t make that out. Try again, one character at a time.";
  }
}

export function initPractice(){
  const speech=radioVoice();
  let phrase;
  const box=$("warmup"),button=$("practice-start"),next=$("practice-next"),hint=$("practice-hint"),replay=$("practice-replay");
  const sets=Array.from(box.querySelectorAll("[data-set]"));
  const state=$("practice-state"),target=$("practice-target"),tip=$("practice-tip"),message=$("practice-feedback");
  const meter=$("practice-meter"),privacy=$("practice-privacy");
  const defaultPrivacy=privacy.textContent,match=$("test-words");
  // Voice is already installed by the time the microphone test opens.
  match.checked=true;
  const checksWords=()=>!mic||match.checked;
  const needsPack=()=>checksWords()&&!speech.ready&&speech.phase!=="cached";
  const privacyNote=()=>!needsPack()?defaultPrivacy:
    !speech.supported?"Voice isn’t available in this browser. You can still use Hint and Skip.":
    speech.phase==="error"?"Couldn’t load voice. Check your connection and try again.":
    needsVoice(speech)?voiceLabel(speech)+" ("+voiceTransfer(speech)+") to use your mic. You can use Hint and Skip without it.":
    "Preparing voice on this device…";
  match.onchange=()=>{privacy.textContent=privacyNote();controls();};
  let kind,mic,draw,answer,prior,count,stream,decoder,playing,lastTake;
  const spoken=new Set();
  const progress=()=>{
    $("practice-count").textContent=kind==="letters"?spoken.size+" / 26":count+" correct";
  };
  let generation=0,advance,quiet,checking=false,active=false,canFinish=false;
  const live=id=>id===generation&&box.open&&active;
  function level(n=0){meter.style.setProperty("--signal",Math.round(n*100)+"%");}
  function report(label,text,tone=""){
    state.textContent=label;
    message.textContent=text;
    box.dataset.tone=tone;
  }
  function controls(){
    button.innerHTML=active?(mic?canFinish&&!checking?"Finish":"Cancel":"Pause"):icon("mic")+(mic?(lastTake?"Test again":"Start test"):"Start listening");
    const setup=!active&&needsPack();
    if(setup)button.innerHTML=icon(speech.phase==="error"?"retry":"download")+voiceLabel(speech);
    button.disabled=setup&&!needsVoice(speech);
    button.classList.toggle("primary",!active);
    button.classList.toggle("secondary",active);
    next.disabled=hint.disabled=checking;
    hint.hidden=next.hidden=mic;
    $("match-words").hidden=!mic||active;
    replay.hidden=!mic||!lastTake;
    replay.innerHTML=icon("volume")+(playing?"Stop":"Replay");
    box.dataset.listening=String(!!stream);
  }
  function stopReplay(){
    playing?.();
    playing=null;
  }
  function pause(reason){
    ++generation;
    clearTimeout(advance);clearTimeout(quiet);
    stopReplay();
    stream?.stop();stream=null;
    decoder?.shutdown();decoder=null;
    active=checking=false;
    level();
    privacy.textContent=privacyNote();
    controls();
    if(reason)report(reason==="hidden"||reason==="quiet"?"Mic off":"Check audio",messages[reason]||messages.error,"warning");
    else report("Mic off",mic?"Start the test and read the words above.":"Start listening to check your answer.", "");
  }
  function showHint(show){
    tip.dataset.revealed=String(show);
    tip.textContent=show?readWords(answer):"Say “give me a hint” for the words.";
    hint.textContent=show?"Hide hint":"Hint";
    hint.setAttribute("aria-pressed",String(show));
  }
  function card(){
    prior="";
    answer=mic?phrase:draw();
    $("practice-prompt").textContent=mic?"Say this out loud":kind==="tails"?"Read the full callsign":"Read the letters phonetically";
    target.textContent=answer;
    if(mic){tip.dataset.revealed="true";tip.textContent=readWords(answer);}
    else showHint(false);
    progress();
  }
  function quietReminder(){
    clearTimeout(quiet);
    quiet=setTimeout(()=>{
      if(active&&stream&&!checking)report("Listening","No speech yet. Check your selected mic and speak at a normal volume.");
    },8500);
  }
  function listenAgain(text=""){
    checking=false;
    stream.listen();
    controls();
    report("Listening",text||(mic?"Read the words, then pause.":"Read it aloud. Correct answers advance automatically."));
    quietReminder();
  }
  function select(set){
    kind=set;mic=kind==="mic";
    count=0;lastTake=null;
    if(mic)phrase=micExamples[Math.floor(Math.random()*micExamples.length)];
    draw=practiceDeck(kind);
    $("warmup-title").textContent=mic?"Test microphone":"Phonetic alphabet";
    $("practice-top").hidden=mic;
    box.dataset.kind=kind;
    sets.forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.set===kind)));
    pause();
    card();
  }
  function micResult(result){
    const {peak,clipped}=lastTake;
    const weak=peak<.035;
    const right=result==="right"||result==="level";
    const status=clipped?"Input too loud":weak?"Low input":right?"Mic working":"Sound detected";
    const text=clipped?"Your audio is clipping. Move back or lower your mic level and try again.":
      weak?"Move closer to the mic or raise your input level and try again.":
      result==="level"?"Your mic picked up sound. Use Replay to check the recording.":
      right?"Heard all five characters. Replay to check how you sound.":
      result==="unavailable"?"Word check unavailable. Replay your recording to check the sound.":
      "I didn’t catch all five characters. Replay your audio or try the phrase again.";
    pause();
    level(Math.min(1,(20*Math.log10(peak+.0001)+60)/60));
    report(status,text,right&&!weak&&!clipped?"pass":"warning");
    privacy.textContent="Your recording is discarded when you close this window or test again.";
  }
  async function take(id,clip){
    if(!live(id))return;
    clearTimeout(quiet);
    checking=true;
    level(0);
    if(mic){
      stream.stop();stream=null;
      lastTake=clip;
      if(!checksWords())return micResult("level");
    }
    controls();
    report(mic?"Sound detected":"Checking",mic?"Your mic picked up sound. Checking the words…":"One moment…");
    try{
      if(!decoder||!speech.ready)throw Error("Unavailable");
      if(!live(id))return;
      const reading=await decoder.check(clip,kind);
      if(!live(id))return;
      const result=checkReading(answer,reading,prior,kind);
      if(mic)return micResult(result.result);
      if(result.result==="right"){
        count++;
        const before=spoken.size;
        if(kind==="letters")for(const symbol of answer)spoken.add(symbol);
        progress();
        const complete=before<26&&spoken.size===26;
        report(complete?"All 26 letters":"Correct",tip.dataset.revealed==="true"?"Nice work. Next one coming up.":readWords(answer),"pass");
        advance=setTimeout(()=>{
          if(!live(id))return;
          card();listenAgain();
        },900);
        return;
      }
      if(result.result==="hint")showHint(true);
      prior=result.result==="partial"?result.symbols:"";
      listenAgain(feedback(result,answer));
    }catch{
      if(!live(id))return;
      if(mic)micResult("unavailable");
      else pause("decoder");
    }
  }
  function start(){
    if(active){
      if(mic&&canFinish&&!checking&&stream){stream.finish();return;}
      if(checking&&box.dataset.tone==="pass")card();
      pause();
      return;
    }
    if(needsPack()){
      if(needsVoice(speech))speech.download();
      return;
    }
    if(checksWords()&&speech.phase==="cached"){speech.activate();return;}
    stopReplay();
    const id=++generation;
    active=true;
    checking=canFinish=false;lastTake=null;prior="";
    controls();level();
    report("Starting","Allow microphone access when prompted.");
    // A download or an automatic restore must never start capture.
    stream=microphone({
      onReady(){
        if(!live(id))return;
        if(checksWords())decoder=localWords(speech);
        controls();
        report("Listening",mic?"Read the words, then pause.":"Read it aloud. Correct answers advance automatically.");
        quietReminder();
      },
      onLevel(n,speaking){
        if(!live(id))return;
        level(n);
        if(speaking){
          clearTimeout(quiet);
          state.textContent="Hearing you";
          if(mic&&!canFinish){canFinish=true;controls();}
        }
      },
      onPause(reason){if(live(id))pause(reason);},
      onTake:clip=>take(id,clip)
    });
  }
  speech.subscribe?.(()=>{
    renderVoiceButton();
    if(box.open&&!active){
      controls();
      privacy.textContent=privacyNote();
    }
  });
  function dispose(){
    lastTake=null;
    pause();
    prior=answer="";
  }
  $("launch").addEventListener("click",event=>{
    const open=event.target.closest("[data-warmup]");
    if(!open||box.open)return;
    if(open.dataset.warmup==="mic"&&!speech.ready&&speech.phase!=="cached"){
      if(needsVoice(speech))speech.download();
      return;
    }
    if(speech.phase==="cached")speech.activate();
    select(open.dataset.warmup);
    box.showModal();
  });
  box.addEventListener("close",()=>{if(!box.open)dispose();});
  $("end-practice").onclick=()=>box.close();
  for(const el of sets)el.onclick=()=>{if(el.dataset.set!==kind)select(el.dataset.set);};
  next.onclick=()=>{
    if(checking)return;
    card();
    if(stream&&box.dataset.listening==="true")listenAgain();
    else if(!active)report("Mic off","Start listening to check your answer.");
  };
  hint.onclick=()=>showHint(tip.dataset.revealed!=="true");
  button.onclick=start;
  replay.onclick=()=>{
    if(playing)stopReplay();
    else if(lastTake){
      try{
        playing=playback(lastTake,failed=>{
          playing=null;controls();
          if(failed)report("Check audio","Couldn’t play the recording. Check your audio output.","warning");
        });
      }catch{report("Check audio","Couldn’t play the recording. Check your audio output.","warning");}
    }
    controls();
  };
  window.addEventListener("pagehide",()=>{if(box.open){dispose();box.close();}});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&box.open&&(active||playing))pause("hidden");
  });
}
