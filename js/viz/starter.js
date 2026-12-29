// Trace one circuit and watch what happens after releasing the key.
import {frame,chips} from "./base.js?v=0df2eb1fd4";
import {h,s} from "../core/util.js?v=0df2eb1fd4";
import {starterModel,starterMessage} from "./starter-logic.js?v=0df2eb1fd4";
import {circuit,lightCircuit} from "./starter-art.js?v=0df2eb1fd4";

const cases=[["normal","Normal"],["nostart","No start"],["stuck","Stuck starter"]];
// Choosing a fault sets up the next attempt. Keep the circuit cold until
// the student powers it and point out the evidence to look for in each case.
const watch={
  nostart:"The engine will crank without firing. Watch the cooling timer after you release START.",
  stuck:"Watch the starter draw and the small gear after the key springs back to BOTH."
};
const btn=(text,fn,style="")=>h("button",{type:"button",class:"btn "+style,onclick:fn},text);
const whole=n=>n>=60?Math.floor(n/60)+":"+String(n%60).padStart(2,"0"):n+" s";

export function mount(host,{initial}={}){
  const F=frame(host,{cls:"starter"});
  const svg=s("svg",{role:"img",class:"starter-graphic"});
  F.stage.replaceChildren(svg);
  const buttons=h("div",{class:"starter-actions"});
  const metrics=h("div",{class:"starter-metrics"});
  const metric=title=>{
    const value=h("b");
    metrics.append(h("div",{},h("span",{},title),value));
    return value;
  };
  const draw=metric("Starter draw"), elapsed=metric("Cranking"), rest=metric("Cooling");
  const master=btn("Master off",()=>{model.master();render();});
  const start=btn("Hold START",e=>{
    // Accessible click, e.g. voice control, without a pointer or a key event.
    if(!e.detail&&!gesture)press(true);
    gesture=false;
  },"pri");
  const reset=btn("Reset",()=>restart(model.state.kind));
  const status=h("div",{role:"status",class:"starter-msg"});
  const title=h("b",{}),description=h("span",{});
  status.append(title,description);
  const advance=btn("Skip wait",()=>{
    model.advance(model.state.cool);
    render();
    if(!start.disabled)start.focus({preventScroll:true});
  });
  const clock=h("div",{class:"starter-wait"},h("span",{},"Simulation clock"),advance);
  const bar=h("div",{class:"starter-bar"},h("i"));
  const kind=cases.some(([id])=>id===initial?.kind) ? initial.kind : "normal";
  let model=starterModel(kind), wide, timer, last, active=false, gesture=false, pointer=null, pressed=0;
  if(initial?.master===true){
    model.master();
    // Revisit the next attempt after the earlier attempts and cooling periods.
    if(kind==="nostart" && Number.isInteger(initial.tries) && initial.tries>0 && initial.tries<6){
      for(let i=0;i<initial.tries;i++){
        model.engage();
        model.advance(10);
        model.advance(model.state.cool);
      }
    }
  }
  const mode=chips(F.ctrl,cases,kind,v=>{if(v!==model.state.kind)restart(v);},{label:"Starter case"});
  F.stage.before(mode.el);
  F.stage.after(metrics,bar);
  buttons.append(master,start,reset);
  F.ctrl.append(buttons,clock,status);
  F.explain('<details><summary>Why let it cool?</summary><p>A starter draws a large current. In the 172S example, limit each attempt to 10 seconds. Allow 20 seconds between attempts and 10 minutes after the third. If the next series also fails, find the cause.</p><p>Only the starting circuit is shown. The short start time and automatic release are simulated. Check the limits and starting procedure in your airplane’s handbook.</p><p class="src">172SPHBUS-04 § 4 · PHAK 7 · AFH 2</p></details>');

  function layout(){
    const landscape=F.stage.clientWidth>=665;
    if(landscape===wide)return;
    wide=landscape;
    circuit(svg,wide);
    lightCircuit(svg,model.state);
  }
  const ro=new ResizeObserver(layout);
  ro.observe(F.stage);
  const io=new IntersectionObserver(entries=>svg.classList.toggle("in-view",entries[0].isIntersecting));
  io.observe(F.stage);
  function restart(kind){
    model=starterModel(kind);
    active=gesture=false;
    pointer=null;
    render();
  }
  function press(latch=false){
    if(model.blocked())return;
    if(model.state.key){
      active=false;
      model.release();
    }else{
      model.engage();
      pressed=performance.now();
      active=!latch;
    }
    render();
  }
  function up(cancel=false){
    if(!active)return;
    active=false;
    const now=performance.now();
    model.advance((now-last)/1000);
    // A quick tap is an accessible alternative to holding a button.
    if(cancel||now-pressed>=240)model.release();
    render();
  }
  start.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button!==0||start.disabled||gesture)return;
    pointer=e.pointerId;
    start.setPointerCapture(e.pointerId);
    gesture=true;
    press();
  });
  function endPointer(e){
    if(e.pointerId!==pointer)return;
    pointer=null;
    gesture=false;
    up(e.type!=="pointerup");
  }
  for(const event of ["pointerup","pointercancel","lostpointercapture"])start.addEventListener(event,endPointer);
  start.addEventListener("keydown",e=>{
    if(![" ","Enter"].includes(e.key))return;
    e.preventDefault();
    if(!e.repeat&&!gesture){gesture=true;press();}
  });
  start.addEventListener("keyup",e=>{
    if(pointer===null&&[" ","Enter"].includes(e.key)){e.preventDefault();gesture=false;up();}
  });
  // A mouse press on an already focused button can blur it in Safari.
  // Pointer capture still owns that press until release or cancellation.
  function cancel(){
    pointer=null;
    gesture=false;
    up(true);
  }
  start.addEventListener("blur",()=>{if(pointer===null)cancel();});
  window.addEventListener("blur",cancel);
  function clockTick(){
    const now=performance.now();
    const {key,cool}=model.state;
    model.advance((now-last)/1000);
    last=now;
    if(key!==model.state.key||cool>0&&!model.state.cool){
      active=false;
      render();
    }else showTime();
  }
  function showTime(){
    const m=model.state;
    const value=m.crank.toFixed(1)+" s", cooling=m.cool>0?whole(Math.ceil(m.cool)):"—";
    if(elapsed.textContent!==value)elapsed.textContent=value;
    if(rest.textContent!==cooling)rest.textContent=cooling;
    bar.classList.toggle("cooling",m.cool>0);
    const fill=m.cool>0?1-m.cool/(m.tries===3?600:20):m.key?m.crank/10:0;
    bar.firstChild.style.transform="scaleX("+fill+")";
    if(m.key||m.cool>0)timer=setTimeout(clockTick,m.key?80:250);
  }
  function render(){
    clearTimeout(timer);
    last=performance.now();
    const m=model.state, stuck=m.running&&m.kind==="stuck";
    master.textContent=m.master?"Master on":"Master off";
    master.setAttribute("aria-pressed",String(m.master));
    master.disabled=m.running||m.key;
    start.disabled=model.blocked();
    start.textContent=m.key?(active?"Release":"Stop"):"Hold START";
    start.setAttribute("aria-pressed",String(m.key));
    reset.textContent=m.running?"Shut down":"Reset";
    reset.classList.toggle("pri",stuck);
    reset.disabled=m.key;
    draw.textContent=stuck||m.key?"High":"None";
    draw.className=stuck?"fault":m.key?"on":"";
    clock.hidden=!m.cool;
    const [a,b]=starterMessage(m);
    const count=m.tries&&m.kind==="nostart"?" · "+(m.tries>3?"Series 2":"Series 1")+", try "+((m.tries-1)%3+1):"";
    title.textContent=a+count;
    description.textContent=!m.tries&&watch[m.kind]
      ? (m.master?"Tap START in this example. ":"Switch the master on. ")+watch[m.kind]
      : b;
    status.classList.toggle("fault",stuck);
    lightCircuit(svg,m);
    showTime();
  }
  layout();
  render();
  return {destroy(){window.removeEventListener("blur",cancel);clearTimeout(timer);ro.disconnect();io.disconnect();F.destroy();}};
}
