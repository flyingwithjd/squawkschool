// One speech engine per radio tab, across practice, the briefing and flights.
// The initial check is cache metadata only. Nothing opens the microphone here.
import {pilotSpeech} from "../radio/js/pilot-speech.js?v=90d7710226";
import {downloadSize} from "../radio/js/pilot-pack.mjs?pack=16";
import {icon} from "./icons.js?v=90d7710226";

let engine;
export function radioVoice(){return engine??=pilotSpeech({defer:true});}
export const voiceSize=Math.round(downloadSize/1e6)+" MB";
const update=p=>p.missingBytes>0&&p.missingBytes<downloadSize/2;
export const voiceTransfer=p=>!update(p)?voiceSize:
  p.missingBytes<1e6?Math.ceil(p.missingBytes/1000)+" KB":(p.missingBytes/1e6).toFixed(1)+" MB";
export const needsVoice=p=>p.phase==="needed"||p.phase==="error";
export function voiceLabel(p){
  if(p.phase==="error")return "Retry download";
  if(p.phase==="needed")return update(p)?"Update voice":"Download voice";
  if(p.phase==="loading"&&p.progress<100)return "Downloading "+p.progress+"%";
  if(p.phase==="unavailable")return "Voice unavailable";
  return p.phase==="checking"?"Checking voice…":"Preparing voice…";
}

export function renderVoiceButton(){
  const button=document.getElementById("test-mic");
  if(!button)return;
  const p=radioVoice(),ready=p.ready||p.phase==="cached";
  const action=ready?"Test microphone":voiceLabel(p);
  const detail=ready?(p.saved?"Voice ready":"Ready for this visit"):
    p.phase==="unavailable"?"Type calls in flight":
    p.phase==="error"?"Check connection":
    p.phase==="needed"?voiceTransfer(p)+" · Required for mic":
    p.phase==="loading"&&p.progress<100?voiceTransfer(p)+(update(p)?" update":" voice pack"):"On this device";
  const busy=!ready&&!needsVoice(p)&&p.supported;
  button.setAttribute("aria-disabled",String(!ready&&!needsVoice(p)));
  button.setAttribute("aria-busy",String(busy));
  if(ready)button.setAttribute("aria-haspopup","dialog");
  else button.removeAttribute("aria-haspopup");
  if(button.dataset.phase!==p.phase){
    button.dataset.phase=p.phase;
    button.innerHTML=icon(ready?"mic":p.phase==="error"?"retry":"download",18)+
      '<span class="voice-copy"><span></span><small></small></span>';
  }
  const label=button.querySelector(".voice-copy");
  label.firstChild.textContent=action;
  label.lastChild.textContent=detail;
  button.style.setProperty("--downloaded",p.progress+"%");
  // Announce phase changes without reading out each percent.
  const live=document.getElementById("voice-notice");
  const message=p.phase==="loading"?"Downloading the voice pack.":action+". "+detail+".";
  if(live&&live.textContent!==message)live.textContent=message;
}
