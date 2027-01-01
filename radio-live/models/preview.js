import {whenUnlocked} from "../../js/gate.js?v=3cd1d0f8c5";
import {frequencyTakes} from "../../radio/data/frequency-audio.js?v=3cd1d0f8c5";
import {createFrequency} from "../../radio/js/frequency-world.js?v=3cd1d0f8c5";

const $=id=>document.getElementById(id);
const captions={
  chart:"Follow the Mooney’s takeoff roll. Switch to Runway view at any point to see it from your Skyhawk.",
  traffic:"Match the voice to the Cirrus on final. This close-up could appear when you ask for help.",
  runway:"Hold short at Mike and watch the Mooney depart. Choose On the chart for the same moment from above."
};
const descriptions={
  chart:"A Skyhawk holds short of runway 32 at Mike while a Mooney begins its takeoff roll.",
  traffic:"A Cirrus SR22 on a one-mile final for runway 32.",
  runway:"Behind the Skyhawk, looking across the holding position toward the departing Mooney."
};
const stage=$("stage"),canvas=$("scene"),buttons=[...document.querySelectorAll("[data-view]")];
const play=$("play"),sound=$("sound"),scrub=$("scrub");
const link=new URL(location.href);
let view="chart",time=0,render,playing=false,clock=0,frame=0,cue=-1;
const audio=new Audio();
audio.preload="auto";
audio.volume=.8;
let lines;
const duration=()=>view==="traffic"?5:12;
const title=()=>playing?"Pause":time>=duration()?"Replay":render?"Play":"Listen";
const icon=d=>`<svg width="17" height="17" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
function controls(){
  play.innerHTML=icon(playing?"M4 3h4v14H4ZM12 3h4v14h-4Z":"M4 2l13 8-13 8Z")+`<span>${title()}</span>`;
  const text=audio.muted?"Unmute radio":"Mute radio";
  sound.title=text;sound.setAttribute("aria-label",text);sound.setAttribute("aria-pressed",String(!audio.muted));
  sound.innerHTML=icon("M1 7H5L10 3V17L5 13H1Z"+(audio.muted?
    "M12 8l1-1 2.5 2.4L18 7l1 1-2.4 2.4L19 13l-1 1-2.5-2.5L13 14l-1-1 2.4-2.6Z":
    "M12 6Q16 10 12 14L13 15Q18 10 13 5ZM15 3Q21 10 15 17L16 18Q23 10 16 2Z"));
}
function playTake(n){
  const seek=time-(n===1?4.88:0);
  audio.pause();
  const url=new URL("../../radio/audio/"+frequencyTakes["KSQM/"+lines[n].key]+".mp3",import.meta.url);
  if(audio.src!==url.href)audio.src=url.href;
  if(!playing||seek>4.45)return;
  audio.currentTime=seek;
  audio.play().catch(e=>{if(e.name!=="AbortError")sound.title="Recording unavailable";});
}
function draw(){
  const W=stage.clientWidth,H=stage.clientHeight;
  if(!W||!H)return;
  if(!render){
    $("fallback").style.backgroundImage=`url("./${view}${W/H<1.55?"-small":""}.webp")`;
  }else{
    const points=render(view,time,W,H);
    points.forEach(([x,y],i)=>{
      const el=$("label"+(i+1));
      el.hidden=x<(i?48:25)||x>W-34;
      el.style.left=x+"px";el.style.top=(y-13)+"px";
    });
  }
  const n=view==="traffic"?2:time<4.88?0:1;
  if(n!==cue){
    cue=n;
    const {speaker,text}=lines[n];
    $("caller").textContent=speaker;
    $("phrase").textContent=text[0].toUpperCase()+text.slice(1);
    playTake(n);
  }
  scrub.value=Math.round(time*100);
  $("readout").textContent="0:"+String(Math.floor(time)).padStart(2,"0");
  scrub.setAttribute("aria-valuetext",Math.floor(time)+" seconds");
}
function pause(){
  playing=false;cancelAnimationFrame(frame);audio.pause();controls();
}
function tick(){
  time=Math.min(duration(),(performance.now()-clock)/1000);
  draw();
  if(time>=duration())pause();else if(playing)frame=requestAnimationFrame(tick);
}
function select(next,update){
  // Two cameras, one exchange. Changing the angle must never restart
  // a readback, or send the airplane back to its starting point.
  const changeCall=!update||(view==="traffic")!==(next==="traffic");
  view=Object.hasOwn(captions,next)?next:"chart";
  if(changeCall){pause();time=0;cue=-1;}
  scrub.max=duration()*100;
  stage.dataset.scene=view;
  canvas.setAttribute("aria-label",descriptions[view]);
  for(const b of buttons)b.setAttribute("aria-pressed",String(view===b.dataset.view));
  $("caption").textContent=captions[view];
  if(update){
    link.searchParams.set("view",view);
    history.replaceState(null,"",link);
  }
  if(!render){
    stage.dataset.still="";
    $("fallback").hidden=false;
  }
  controls();draw();
}
whenUnlocked(async()=>{
  await document.fonts.ready;
  // These clips and labels use the original fixed Runway 32 demonstration.
  const w=createFrequency({field:"KSQM",start:"hold",tail:"N172SP",seed:100});
  const lead=w.departingLead.actor;
  lines=[lead.id+".fromTower.takeoff",lead.id+".toTower.takeoff","tr-cirrus.toTower.mile"].map(k=>w.air.book.get(k));
  $("label2").textContent=lead.call;
  try{
    if(!window.WebGL2RenderingContext)throw new Error("WebGL 2 is unavailable");
    const {createScene}=await import("./scene.js?v=3cd1d0f8c5");
    render=createScene(canvas,w);
  }catch(e){console.warn("Static aircraft previews in use",e);}
  canvas.addEventListener("webglcontextlost",()=>{
    render=null;
    select(view,false);
  });
  select(link.searchParams.get("view"),false);
  buttons.forEach(b=>b.onclick=()=>select(b.dataset.view,true));
  play.onclick=()=>{
    if(playing)return pause();
    if(time>=duration())time=0;
    cue=-1;playing=true;clock=performance.now()-time*1000;
    controls();tick();
  };
  scrub.oninput=()=>{pause();time=Number(scrub.value)/100;draw();controls();};
  sound.onclick=()=>{audio.muted=!audio.muted;controls();};
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
  new ResizeObserver(draw).observe(stage);
});
