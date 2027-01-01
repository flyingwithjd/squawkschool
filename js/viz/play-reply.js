// Single Radio Trainer takes. Nothing downloads until a deliberate press.
// Keep the text usable if playback is unavailable or the connection drops.
import { h } from "../core/util.js?v=026efb1c50";

export function playReply(currentClip,name="Play reply"){
  const idle="▶  "+name;
  const button=h("button",{type:"button",class:"worked-listen"},idle);
  let playing,pane;
  // Switching illustrations hides the old pane without destroying it.
  function hide(){if(document.hidden||pane?.hidden)stop();}
  function stop(){
    const take=playing;
    playing=null;
    if(take){
      pane?.parentElement?.removeEventListener("lesson-pane",hide);
      pane=null;
      document.removeEventListener("visibilitychange",hide);
      take.onended=take.onerror=null;
      take.pause();
    }
    button.textContent=idle;
  }
  button.onclick=()=>{
    if(playing)return stop();
    const clip=currentClip();
    if(!clip)return;
    const take=playing=new Audio(new URL("../../radio/audio/takes/"+clip+".mp3",import.meta.url));
    pane=button.closest(".lesson-pane");
    pane?.parentElement?.addEventListener("lesson-pane",hide);
    document.addEventListener("visibilitychange",hide);
    button.textContent="■  Stop reply";
    const failed=()=>{
      if(playing!==take)return;
      stop();
      button.textContent="Retry audio";
    };
    take.onended=()=>{if(playing===take)stop();};
    take.onerror=failed;
    take.play().catch(failed);
  };
  return {button,stop};
}
