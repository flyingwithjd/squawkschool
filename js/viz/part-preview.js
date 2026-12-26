// Hover and activation use the same visible geometry. A preview never
// replaces the selection, moves the camera or changes the lesson.
import { h } from "../core/util.js?v=ca0d48736e";

// Within a selected assembly, isolate its hovered detail in gold by
// turning the other selected parts ivory. Unrelated previews still use
// ivory, so hovering cannot give away the answer to a ramp question.
export function ivoryParts(selected, hovered) {
  if (!hovered.size) return hovered;
  const detail = hovered.size < selected.size && [...hovered].every(key=>selected.has(key));
  const ivory = new Set(detail ? selected : hovered);
  for (const key of detail ? hovered : selected) ivory.delete(key);
  return ivory;
}

// Mobile WebKit may synthesize a mouse move at the tap coordinates
// after feedback scrolls into view. A real mouse can be a secondary
// device, so check any-hover rather than guessing from screen width.
let hoverDevices;
export function hoverPointer(e) {
  return e.pointerType==="mouse" && (hoverDevices ??= matchMedia("(any-hover: hover)")).matches;
}

export function partPreview({stage,canvas,hover,hitTest,describe,signal}) {
  const tag=h("span",{class:"part-preview",hidden:true,"aria-hidden":"true"});
  stage.append(tag);
  let key=null, frame=0, pending=null;
  function preview(name,targets=[],text="") {
    if(name===key)return;
    key=name;
    hover(targets);
    tag.textContent=text;
    tag.hidden=!text;
    // Other lesson views have a specifications band above the canvas.
    if (text) tag.style.top = (canvas.offsetTop+12)+"px";
    if(name)canvas.dataset.hoverPart=name;
    else delete canvas.dataset.hoverPart;
  }
  function clear() {
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    pending=null;
    preview(null);
  }
  function move(e) {
    if(!hoverPointer(e))return clear();
    if(e.buttons){
      if(!pending||Math.hypot(e.clientX-pending.clientX,e.clientY-pending.clientY)>8)clear();
      return;
    }
    // Retain just the last position so a camera move that ends under
    // a stationary pointer can recheck its target once, without polling.
    pending={clientX:e.clientX,clientY:e.clientY};
    refresh();
  }
  function refresh() {
    if(!pending||frame)return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      const hit=hitTest(pending);
      const choice=hit && describe(hit.part);
      if(choice)preview(choice.name,choice.targets,choice.text);
      else preview(null);
    });
  }
  canvas.addEventListener("pointermove",move,{passive:true,signal});
  // Keep the preview painted during a normal mouse press. The
  // selection is committed on release, in the same frame as clear().
  canvas.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="mouse"||e.button!==0)clear();
  },{signal});
  for(const name of ["pointerleave","pointerup","pointercancel","lostpointercapture"])
    canvas.addEventListener(name,clear,{signal});
  window.addEventListener("blur",clear,{signal});
  // The button group handles its own scroll changes. A queued scroll
  // after a button came into view must not discard its fresh preview.
  window.addEventListener("scroll",()=>{if(pending)clear()},{capture:true,passive:true,signal});
  signal.addEventListener("abort",()=>{
    clear();
    tag.remove();
  },{once:true});
  return {clear,refresh,preview};
}


// Button previews use the same part lists as canvas picks, without running
// a click handler, changing the camera, or revealing an answer. Delegate
// from the stable group so replacing a row of questions needs no rebinding.
export function partButtons(group,resolve,show,signal,selector="button,[role=button]") {
  let current=null, press=null;
  function clear(){
    if(!current)return;
    current=null;
    show([]);
  }
  function enter(e){
    const b=e.target.closest(selector);
    if(!b||b===current||!group.contains(b))return;
    if(e.type==="focusin"){
      if(!b.matches(":focus-visible"))return;
    }else{
      if(!hoverPointer(e)||e.buttons)return;
      // A layout change (e.g. Skip to parts) can move a different
      // button under the resting mouse. Wait for deliberate movement.
      if(press&&(press.button===b||press.x===e.clientX&&press.y===e.clientY))return;
      press=null;
    }
    if(b.disabled||b.getAttribute("aria-disabled")==="true")return;
    const parts=resolve(b);
    if(!parts?.length)return;
    current=b;
    show(parts,b);
  }
  function leave(e){
    if(press?.button?.contains(e.target)&&!(e.relatedTarget instanceof Node&&press.button.contains(e.relatedTarget)))press.button=null;
    if(current?.contains(e.target)&&!(e.relatedTarget instanceof Node&&current.contains(e.relatedTarget)))clear();
  }
  for(const event of ["pointermove","focusin"])group.addEventListener(event,enter,{signal});
  for(const event of ["pointerout","focusout"])group.addEventListener(event,leave,{signal});
  group.addEventListener("pointerdown",e=>{
    press=e.pointerType==="mouse"?{x:e.clientX,y:e.clientY,button:current}:null;
    if(!press||e.button!==0||!current?.contains(e.target))clear();
  },{capture:true,signal});
  group.addEventListener("pointerleave",()=>{press=null;clear()},{signal});
  for(const event of ["pointercancel","click"])
    group.addEventListener(event,clear,{capture:true,signal});
  window.addEventListener("blur",clear,{signal});
  window.addEventListener("scroll",()=>{
    if(current&&!current.matches(":hover,:focus-visible"))clear();
  },{passive:true,capture:true,signal});
  signal.addEventListener("abort",clear,{once:true});
  return clear;
}
