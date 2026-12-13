// Reuse Flight Lab's renderer. The target layer lives on the panel plane,
// with native keyboard and touch controls for checks away from the panel.
import {createDeck} from "./cockpit-scene.js?v=8d5134aa42";
import {panelState,panelTargets,practiceState} from "./flow-panel.js?v=8d5134aa42";
import {practiceControls} from "./practice-controls.js?v=8d5134aa42";
import {readings} from "../core/skyhawk.js?v=8d5134aa42";
import {s,h} from "../core/util.js?v=8d5134aa42";

const areas={
  all:["Full panel",750,263,1560,765],
  flight:["Flight",419,214,530,436],
  engine:["Engine",425,212,850,442],
  gauges:["Oil & fuel",160,241,327,385],
  tach:["Tachometer",738,162,263,255],
  ann:["Annunciators",654,114,390,234],
  radios:["Radios",969,219,404,461],
  switches:["Switches",344,474,664,303],
  master:["Ignition & master",194,484,354,269],
  lights:["Pump & lights",461,498,365,227],
  power:["Power",904,507,554,240],
  controls:["Yoke",418,390,513,359],
  ap:["Autopilot",1305,493,390,235]
};
const glassAreas={
  flight:["PFD",427,215,803,449],
  engine:["Engine",944,217,323,373],
  radios:["MFD",1140,217,709,425],
  switches:["Switches",357,498,725,252],
  master:["Ignition & master",214,484,411,269],
  lights:["Pump & lights",540,498,352,227]
};
// Use one scale for the whole switch row on tablets. On a phone, overlap
// the two switch close-ups so the ignition, avionics and pump stay legible.
const touchAreas={
  power:["Power",902,488,542,226],
  switches:["Switches",360,488,728,240],
  master:["Ignition & master",210,488,416,226],
  lights:["Pump & lights",450,488,416,226]
};
const tabletPower=["Power",923,488,728,240];
const glassLights=["Pump & lights",506,488,416,226];
const cabin={
  ckl:["Checklist","M6 4h12v17H6z M9 3h6v4H9z M9 11l2 2 4-4 M9 17h6"],
  prop:["Prop area","M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0 M12 12Q3 4 10 4L12 12Q21 20 14 20Z"],
  seat:["Seat & belts","M7 6a2 2 0 1 0 0-4 2 2 0 1 0 0 4 M6 9l3 7h8l3 5 M2 10l4 10h8 M7 13l7-6"],
  door:["Door","M4 21V4l12-2 4 8v11H4z M7 6l7-1 3 6H7z M14 15h3"],
  fsel:["Fuel selector","M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0 M12 5l-3 8h6l-3-8Z M12 13v5"],
  fsh:["Fuel shutoff","M4 7h16v5H4z M10 12v7h4v-7 M4 4h16"]
};
const zone=id=>{
  if(["tach","fuelq","oil","amm"].includes(id))return "engine";
  if(["asi","att","tc","hdg","vsi","alt","stbyAlt","ann"].includes(id))return "flight";
  if(["rad","mfd"].includes(id))return "radios";
  if(["key","malt","mbat","avn","bus1","bus2","stby"].includes(id))return "master";
  if(["pump","bcn","land","taxi","nav","strb"].includes(id))return "lights";
  if(["thr","mix","trim","flp"].includes(id))return "power";
  return id==="ap"?"ap":id==="yoke"?"controls":id in cabin?"all":"switches";
};
export function procedureDeck(sw,svg,flow,hook,meta,grade,follow){
  const viewport=h("div",{class:"sf-viewport"},svg);
  const bar=h("div",{class:"sf-tools"}),extras=h("div",{class:"sf-extras"}),demo=h("div",{class:"sf-demo"});
  const view=h("select",{"aria-label":"Cockpit view"});
  const label=h("output",{class:"sf-indication","aria-label":"Cockpit status"});
  const focus=h("button",{type:"button",class:"sf-focus"});
  const editor=h("div",{class:"sf-operate",hidden:true});
  const hint=h("span",{class:"sf-zoom-hint",role:"status"});
  const shortcuts=h("div",{class:"sf-areas",role:"group","aria-label":"Panel areas",hidden:true});
  const moving=h("output",{class:"sf-drag-value",hidden:true});
  viewport.append(moving);
  bar.append(h("label",{},view),focus,label,hint,shortcuts);
  sw.replaceChildren(editor,viewport,bar,extras,demo);
  let state,bay="all",targets={},glass=false,active=[],mode,views;
  let snapshot,settings={},index=-1,gesture,ignoreClick=false,picking=false;
  const coarse=matchMedia("(pointer: coarse)");
  const layout=()=>coarse.matches?(viewport.clientWidth>=620?"tablet":"phone"):"desktop";
  let device=layout(),touchZoom;
  const nodes={},history=[];
  let completed;
  const practice=practiceControls(editor,{
    read:()=>state,
    follow:()=>follow(editor),
    partPassed:()=>choose("all"),
    grade(ok,confirmed){
      if(ok)Object.assign(settings,confirmed);
      grade(ok);
    },
    preview(patch){
      Object.assign(settings,patch);
      state=practiceState(flow,snapshot,settings,completed);
      syncTargets();
      refresh();
    },
    selectControl(id,tap){
      markSelected();
      // A deliberate tap on a touch screen can open a detail view. Once the
      // student chooses Full panel, even these taps leave the camera alone.
      if(tap&&touchZoom&&bay==="all"&&nodes[id]){
        choose(bank(id));
      }else refresh();
    }
  });
  function markSelected(){
    const ids=practice.ids();
    for(const el of sw.querySelectorAll(".sf-c"))el.classList.toggle("selected",ids.includes(el.dataset.id));
  }
  function bank(id){
    if(!glass){
      if(id==="ann")return "ann";
      if(zone(id)==="engine"&&active.length<4)return id==="tach"?"tach":"gauges";
    }
    const area=zone(id);
    return device==="tablet"&&(area==="master"||area==="lights")?"switches":area;
  }
  function framing(b){
    if(b==="engine"&&state.single)return ["Engine",189,223,322,371];
    if(device!=="desktop"){
      if(b==="power"&&device==="tablet")return tabletPower;
      if(b==="lights"&&glass)return glassLights;
      if(touchAreas[b])return touchAreas[b];
    }
    return views?.[b]||areas.all;
  }
  // The wheel projects over the switch labels when looking straight on.
  const wheels=()=>bay==="controls"||bay==="all"&&
    (mode==="practice"||!["lights","master","ap"].includes(zone(active[0])));
  const renderer=createDeck(viewport,null,null,null,{
    framing,
    wheels,
    align(x,y,w,height,paths){
      svg.setAttribute("viewBox",[x-w/2,y-height/2,w,height].join(" "));
      const wheel=nodes.yoke;
      wheel.setAttribute("tabindex",paths.length?"0":"-1");
      wheel.setAttribute("aria-hidden",String(!paths.length));
      for(const [i,path] of wheel.querySelectorAll("path").entries())path.setAttribute("d",paths[i]||"");
      for(const [id,[left,top,width,ht]] of Object.entries(targets)){
        const off=Math.abs(left+width/2-x)>w/2 || Math.abs(top+ht/2-y)>height/2;
        const g=nodes[id];
        if(g.getAttribute("tabindex")!==(off?"-1":"0")){
          g.setAttribute("tabindex",off?"-1":"0");
          g.setAttribute("aria-hidden",String(off));
        }
      }
    }
  });
  function build(panel,steps){
    resetGesture();
    history.length=0;settings={};index=-1;picking=false;
    glass=panel==="g";
    targets=panelTargets(glass);
    views={...areas,...(glass?glassAreas:{})};
    if(glass){delete views.gauges;delete views.tach;delete views.ann}
    view.replaceChildren(...Object.entries(views).map(([k,[name]])=>new Option(name,k)));
    for(const id in nodes)delete nodes[id];
    svg.replaceChildren();
    extras.replaceChildren();
    for(const group of glass?["MASTER","AVIONICS"]:["MASTER"])
      s("desc",{class:"sf-lab"},svg).textContent=group;
    for(const [id,[x,y,w,height]] of Object.entries(targets)){
      const {label,name}=meta[id];
      const g=s("g",{class:"sf-c",role:"button","aria-label":name,tabindex:0},svg);
      s("title",{class:"sf-lab"},g).textContent=label;
      s("rect",{x,y,width:w,height,rx:w===height?w/2:Math.min(9,w/8),class:"sf-body"},g);
      nodes[id]=g;hook(g,id);
    }
    // Wheels project in front of the panel. Keep their open centers clear,
    // and let either seat's wheel count as the same checklist control.
    const wheel=s("g",{class:"sf-c",role:"button","aria-label":meta.yoke.name,tabindex:0},svg);
    for(let i=0;i<2;i++)s("path",{class:"sf-body","stroke-linejoin":"round"},wheel);
    nodes.yoke=wheel;hook(wheel,"yoke");
    const used=new Set(steps.flatMap(x=>x.c));
    for(const [id,[name,path]] of Object.entries(cabin)){
      if(!used.has(id))continue;
      const icon=s("svg",{"aria-hidden":"true",viewBox:"0 0 24 24"});
      s("path",{d:path},icon);
      const button=h("button",{type:"button",class:"sf-c","aria-label":meta[id].name},icon,name);
      hook(button,id);extras.append(button);
    }
  }
  function setupCamera(){
    device=layout();
    touchZoom=device!=="desktop";
    bay="all";picking=false;
    // In Practice, revealing the editor above the panel would move the
    // entire cockpit down under the pointer at the end of the drag.
    if(mode==="practice")viewport.after(editor);
    else viewport.before(editor);
    buildShortcuts();
  }
  function buildShortcuts(){
    shortcuts.replaceChildren();
    if(mode==="practice"&&device!=="desktop"){
      const banks=device==="tablet"?["flight","engine","switches","power"]:["master","lights","power","engine"];
      for(const id of banks){
        const name=id==="master"?"Master":id==="lights"?"Lights":views[id][0];
        shortcuts.append(h("button",{type:"button","data-area":id,onclick:()=>manual(id)},name));
      }
    }
  }
  function resize(){
    const next=layout();
    if(!state||next===device)return;
    // Rotation changes the available space, not the student's selection.
    if(next==="desktop"||device==="desktop")touchZoom=next!=="desktop";
    device=next;
    if(device==="tablet"&&(bay==="master"||bay==="lights"))bay="switches";
    else if(device==="phone"&&bay==="switches"){
      const target=practice.ids()[0]||active[0];
      if(zone(target)==="master"||zone(target)==="lights")bay=zone(target);
    }
    buildShortcuts();
    refresh();
  }
  const sizeObserver=new ResizeObserver(resize);
  sizeObserver.observe(viewport);
  coarse.addEventListener("change",resize);
  function refresh(){
    const outside=bay==="outside",r=readings(state);
    view.value=bay;
    viewport.dataset.view=bay;
    const toggle=demo.querySelector(".sf-outside");
    if(toggle)toggle.textContent=outside?"Inside":"Outside";
    label.textContent=outside?"Drag to rotate":state.batteryMode==="Test"?"TEST":glass&&!state.master?
      (state.standbyOn?"STBY BATT":"PFD off"):r.rpm.toLocaleString("en-US")+" RPM";
    focus.textContent=picking?"Cancel":bay!=="all"?"Full panel":"Zoom in";
    focus.title=focus.textContent;
    focus.setAttribute("aria-pressed",String(picking));
    viewport.classList.toggle("sf-picking",picking);
    hint.hidden=!picking;
    hint.textContent=picking?"Choose an area on the panel":"";
    shortcuts.hidden=picking||!shortcuts.childElementCount;
    for(const b of shortcuts.children){
      const pressed=String(b.dataset.area===bay);
      if(b.getAttribute("aria-pressed")!==pressed)b.setAttribute("aria-pressed",pressed);
    }
    renderer.update(state,null,bay);
  }
  function choose(b){
    picking=false;
    bay=b;
    refresh();
  }
  function manual(b){
    touchZoom=device!=="desktop"&&b!=="all";
    choose(b);
  }
  view.onchange=()=>manual(view.value);
  focus.onclick=()=>{
    if(bay!=="all"){manual("all");return}
    const target=practice.ids()[0]||active[0];
    if(!nodes[target]){
      picking=!picking;
      refresh();
      return;
    }
    manual(bank(target));
  };
  // Inspection consumes the gesture, including the browser's synthesized click.
  // A short tap selects a control or confirms an observation in either mode.
  function inspect(e){
    const id=e.target.closest("[data-id]")?.dataset.id;
    const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const region=pos.y>420?(pos.x<320?"master":pos.x<660?"lights":pos.x<1160?"power":"ap"):
      pos.x>810?"radios":pos.x<260&&!glass?"gauges":"flight";
    manual(id?bank(id):region);
  }
  function resetGesture(){
    moving.hidden=true;
    gesture=null;
    ignoreClick=false;
  }
  svg.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button!==0)return;
    resetGesture();
    const id=e.target.closest("[data-id]")?.dataset.id;
    gesture={id,x:e.clientX,y:e.clientY,pointer:e.pointerId,start:e.timeStamp};
    if(id==="key"){
      const r=nodes.key.getBoundingClientRect();
      const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      if(Math.hypot(x,y)>r.width*.12)gesture.grip={x,y};
    }
  });
  svg.addEventListener("pointermove",e=>{
    if(!gesture||gesture.pointer!==e.pointerId||picking)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.drag){
      if(ignoreClick||Math.hypot(dx,dy)<6)return;
      gesture.drag=practice.startDrag(gesture.id,gesture.grip);
      if(!gesture.drag)return;
      svg.setPointerCapture(e.pointerId);
      markSelected();
      ignoreClick=true;
    }
    gesture.drag.move(dx,dy);
    if(editor.hidden){
      moving.textContent=gesture.drag.readout();
      moving.hidden=false;
    }
  });
  // Some browsers use the root SVG's pan-y policy even for a handle with
  // touch-action:none. Keep a vertical lever drag from turning into a page
  // scroll, while leaving blank space and multi-touch gestures available.
  svg.addEventListener("touchmove",e=>{
    if(gesture?.drag&&e.touches.length===1&&e.cancelable)e.preventDefault();
  },{passive:false});
  function endGesture(e){
    if(!gesture||gesture.pointer!==e.pointerId)return;
    // On touch, moving capture from the hit shape to the SVG also emits a
    // bubbling lostpointercapture on that shape. The drag is still active.
    if(e.type==="lostpointercapture"&&e.target!==svg)return;
    const drag=gesture.drag;
    if(!drag&&!picking&&e.timeStamp-gesture.start>=500)ignoreClick=true;
    gesture=null;
    moving.hidden=true;
    drag?.finish(e.type==="pointercancel"||e.type==="lostpointercapture");
  }
  for(const event of ["pointerup","pointercancel","lostpointercapture"])svg.addEventListener(event,endGesture);
  // A touch pointer leaves after pointerup but before the synthetic click.
  // Preserve the consumed gesture until that click or a new pointerdown.
  svg.addEventListener("pointerleave",()=>{if(gesture&&!gesture.drag)resetGesture()});
  svg.addEventListener("click",e=>{
    if(ignoreClick||picking){
      e.stopPropagation();
      if(picking)inspect(e);
      ignoreClick=false;
    }
  },true);
  svg.addEventListener("contextmenu",e=>e.preventDefault());
  sw.addEventListener("keydown",e=>{
    if(e.key==="Escape"){manual("all")}
    else if(picking&&(e.key==="Enter"||e.key===" ")&&svg.contains(e.target)){
      e.preventDefault();e.stopPropagation();
      manual(bank(e.target.closest("[data-id]").dataset.id));
    }
  },true);
  function runupTools(id){
    demo.replaceChildren();demo.hidden=true;
    // The same yoke inputs drive the panel and the exterior inspection.
    if(flow==="runup"&&mode==="learn"&&id==="yoke"&&renderer.webgl){
      demo.hidden=false;
      view.add(new Option("Outside","outside"));
      demo.append(h("button",{type:"button",class:"sf-outside",onclick:()=>choose(bay==="outside"?"controls":"outside")},"Outside"));
    }
  }
  function syncTargets(){
    if(glass){
      targets=panelTargets(glass,state.single);
      viewport.dataset.displays=state.single?(state.standbyOn||state.master?"pfd":"off"):"both";
      for(const [id,[x,,width]] of Object.entries(targets)){
        const rect=nodes[id].querySelector("rect");
        rect.setAttribute("x",x);
        rect.setAttribute("width",width);
      }
    }else delete viewport.dataset.displays;
  }
  function update(steps,nextIndex,currentMode,show,justDone){
    mode=currentMode;
    active=show;
    picking=false;
    if(index===-1)setupCamera();
    view.querySelector('[value="outside"]')?.remove();
    const prior=steps.slice(0,nextIndex);
    completed=new Set(prior.map(item=>item.action));
    snapshot=panelState(flow,glass,prior);
    // Back and phase links revisit the start of a step, including its
    // substeps. Discard pending edits and any later branch of the flow.
    const revisit=mode==="learn"&&!justDone;
    if(revisit){
      settings={...history[nextIndex]};
      history.length=nextIndex;
    }
    state=practiceState(flow,snapshot,settings,completed);
    if(revisit||index!==nextIndex){
      index=nextIndex;
      if(mode==="learn")history[index]={...settings};
      practice.prepare(steps[index],glass,mode==="learn");
      markSelected();
    }
    syncTargets();
    for(const node of extras.children)node.hidden=mode==="learn"&&!show.includes(node.dataset.id);
    extras.hidden=![...extras.children].some(node=>!node.hidden);
    runupTools(show[0]);
    // Confirming a setting returns to the overview. Do not immediately
    // zoom to the next highlighted control, even if it is in the same area.
    if(justDone||revisit||bay==="outside"&&demo.hidden)bay="all";
    if(!justDone&&touchZoom&&bay==="all"&&nodes[show[0]])bay=bank(show[0]);
    refresh();
  }
  return {build,update,operate:practice.open,adjustable:practice.adjustable,
    destroy(){resetGesture();sizeObserver.disconnect();coarse.removeEventListener("change",resize);renderer.destroy()}};
}
