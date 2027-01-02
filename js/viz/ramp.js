// Match a control input to the surfaces it moves. Picking a component on
// the Skyhawk and using a button share the same state, including in 2D.
import { h } from "../core/util.js?v=c2f8d58401";

import { partButtons, ivoryParts } from "./part-preview.js?v=c2f8d58401";
import { illustrateTerms } from "../core/rich.js?v=c2f8d58401";
import { PARTS, MAP, SUBS, PARENT, majors } from "./skyhawk-parts.js?v=c2f8d58401";

// Keep one viewing angle while comparing inputs. The student's View
// adjustment survives centering the controls and visiting the parts tour.
// High enough behind the tail to see the top of each moving surface.
const rampView = {tg:[-4.5,4.4,0], az:-162, el:28, fov:20, d:27, fitHere:.74};
const controls = {
  ailerons: {
    label:"Yoke right", title:"Ailerons", pose:{ail:22},
    text:"The right aileron moves up and the left one drops. In flight, the left wing makes more lift and the airplane starts rolling right."
  },
  flaps: {
    label:"Lower flaps", title:"Flaps", pose:{flap:30},
    text:"Both flaps move down together. The extra lift lets you fly more slowly. The added drag helps you descend without speeding up."
  },
  elevator: {
    label:"Yoke back", title:"Elevator", pose:{elev:-23},
    text:"The back edge of the horizontal tail moves up. In flight, that pushes the tail down and raises the nose."
  },
  gear: {
    label:"Right pedal", title:"Rudder and landing gear", pose:PARTS.gear.pose, targets:["gear","rudder"],
    text:"As you taxi, the right pedal moves the rudder and steers the nosewheel right. Pressing the top applies the right main brake."
  }
};
const intro = {
  title:"Compare the wing controls",
  text:"Turn the control wheel (yoke) right, then lower the flaps. Which panels move together?"
};

export function ramp(F, model, {resume, onProgress} = {}) {
  let active = true, part = null;
  let input = Object.hasOwn(controls,resume?.input) ? resume.input : "";
  let controlTurn = Number.isFinite(resume?.controlTurn) && Math.abs(resume.controlTurn)<=180 ? resume.controlTurn : 0;
  function remember() {
    const turn = model.turn?.() || 0;
    if (active) controlTurn = turn;
    onProgress?.({input, part, turn, controlTurn});
  }
  F.root.querySelector(".viewctl input")?.addEventListener("input",remember);
  const status = h("span",{class:"label"});
  const reset = h("button",{type:"button", class:"ramp-reset",onclick:()=>{
    const from=input;
    activate("");
    actions.querySelector(`[data-part="${from}"]`)?.focus({preventScroll:true});
  }},"Reset");
  const swap = h("button",{type:"button",class:"ramp-switch"});
  const bar = h("div",{class:"ramp-bar"},status,reset,swap);
  const actions = h("div",{class:"ramp-inputs",role:"group","aria-label":"Skyhawk controls"});
  const reply = h("div",{class:"ramp-feedback","aria-live":"polite","aria-atomic":"true"});
  // Superimpose the alternatives so a longer explanation never moves the
  // aircraft or the controls. The inactive entries are hidden from AT.
  for (const [key,item] of Object.entries({"":intro,...controls})) {
    reply.append(h("div",{"data-response":key},h("h3",{},item.title),h("p",{},item.text)));
    if (key) actions.append(h("button",{type:"button","data-part":key,
      onclick:()=>activate(input===key?"":key)},item.label));
  }
  F.root.classList.add("ramp-figure");
  F.stage.before(bar,reply);
  (F.root.querySelector(".viewctl") || F.stage).after(actions);
  const nav = h("div",{class:"tour-nav",role:"group","aria-label":"Five major components"});
  const heading = h("h3",{tabindex:"-1"});
  const copy = h("p");
  const info = h("div",{class:"tour-text",role:"status","aria-atomic":"true"},heading,copy);
  const drill = h("div",{class:"tour-detail",role:"group","aria-label":"Look closer"});
  const step = h("button",{type:"button",class:"btn pri arrow"});
  const back = h("button",{type:"button",class:"tour-back"});
  const guide = h("div",{class:"part-guide"},info,h("div",{class:"part-actions"},back,step),drill);
  F.root.append(nav,guide);
  for (const key of majors) nav.append(h("button",{type:"button",class:"chip","data-v":key,
    onclick:()=>tour(key)},PARTS[key].name));

  let returnToReading = null;
  const terms = new Map([
    ["fuselage","fuselage"], ["wing","wing"], ["empennage","empennage"],
    ["landing gear","gear"], ["powerplant","powerplant"]
  ]);
  for (const [key, part] of Object.entries(PARTS)) terms.set(part.name.toLowerCase(),key);
  terms.set("lift strut","struts");
  illustrateTerms(F.root,terms,(key, backToText)=>{
    returnToReading = backToText;
    tour(key);
    if (backToText) focusView(swap);
  });

  function focusView(target) {
    target.focus({preventScroll:true});
    // Only explicit changes of view can realign the lesson. Once the
    // heading is in place, leave the viewport alone on subsequent steps.
    const top = F.root.getBoundingClientRect().top;
    const start = parseFloat(getComputedStyle(F.root).scrollMarginTop) || 84;
    if (top < start - 12 || top > start + 30) window.scrollTo({top:scrollY+top-start,behavior:"instant"});
  }
  function preview(id) {
    const key = id === "rudder" ? "gear" : id;
    const control = controls[key];
    if (control) return {name:key,targets:control.targets||[key],text:control.title};
    const name = MAP[id];
    if (name) return {name,targets:PARTS[name].hl,text:PARTS[name].name};
  }
  const clearButtons=model.previewButtons(F.root,b=>{
    if(active) return preview(b.dataset.part)?.targets;
    const key=b===step?b.dataset.next:b.dataset.v||MAP[b.dataset.part];
    return PARTS[key]?.hl;
  },b=>{
    if(active) return preview(b.dataset.part);
    const name=b===step?b.dataset.next:b.dataset.v;
    return {name,text:PARTS[name].name};
  });
  function refreshDiagram() {
    if (!model.flat) return;
    for (const node of F.stage.querySelectorAll("[data-part]"))
      node.toggleAttribute("data-clickable", !!MAP[node.dataset.part]);
  }
  function tour(key,focus=false,restoring=false) {
    part = key;
    clearButtons();
    active = false;
    const p = PARTS[key];
    const major = PARENT[key] || key;
    F.root.dataset.reading = major;
    const index = majors.indexOf(major);
    const last = index === majors.length - 1;
    F.root.classList.remove("on-ramp");
    reset.hidden = true;
    status.textContent = `Part ${index+1} of ${majors.length}`;
    swap.textContent = returnToReading ? "Back to reading" : "Back to controls";
    heading.textContent = p.name;
    copy.innerHTML = p.text;
    for(const btn of nav.children) btn.setAttribute("aria-pressed",String(btn.dataset.v===major));
    // Take the learner directly into this page's explanation from the
    // end of the tour. Standalone versions have no accompanying reading.
    step.hidden = last && !F.root.closest(".study-flow")?.querySelector(".study-reading");
    step.dataset.next = majors[index+1] || "";
    if (last) {
      step.textContent = "Read on";
      step.setAttribute("aria-label","Read on about the five parts");
      step.onclick = () => step.dispatchEvent(new CustomEvent("lesson-read",{bubbles:true}));
    } else {
      step.textContent = PARTS[majors[index+1]].name;
      step.setAttribute("aria-label","Next part, "+step.textContent);
      step.onclick = ()=>tour(majors[index+1],true);
    }
    back.hidden = !index && key === major;
    back.textContent = back.hidden ? "" : "← " + PARTS[key === major ? majors[index-1] : major].name;
    back.onclick = ()=>tour(key === major ? majors[index-1] : major,true);
    const subs = SUBS[major] || [];
    drill.hidden = !subs.length;
    if (drill.dataset.major !== major) {
      drill.dataset.major = major;
      drill.replaceChildren(h("span",{class:"label"},"Look closer"));
      for(const sub of subs) {
        drill.append(h("button",{type:"button",class:"chip","data-v":sub,onclick:e=>
          tour(e.currentTarget.getAttribute("aria-pressed")==="true"? major : sub)},PARTS[sub].name));
      }
    }
    for(const btn of drill.querySelectorAll("button")) btn.setAttribute("aria-pressed",String(btn.dataset.v===key));
    model.explore(key, restoring);
    refreshDiagram();
    if (restoring) return;
    remember();
    if (focus) focusView(heading);
    else {
      // Only recover an obscured aircraft when using the lower phone menu.
      const rect = F.stage.getBoundingClientRect();
      if (rect.top + rect.height / 2 < 60) F.root.scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  function activate(key, {enter=false,restoring=false} = {}) {
    clearButtons();
    part = null;
    active = true;
    input = key;
    F.root.classList.add("on-ramp");
    if (input) F.root.dataset.reading = PARENT[input] || input;
    else delete F.root.dataset.reading;
    status.textContent="On the ramp";
    reset.hidden = !input;
    swap.textContent="Explore parts";
    for (const b of actions.children) b.setAttribute("aria-pressed",String(b.dataset.part===key));
    for (const el of reply.children) el.setAttribute("aria-hidden",String(el.dataset.response!==key));
    const control=controls[key];
    model.show(control?.targets || (key ? [key] : []),control?.pose || {},
      {view:enter ? rampView : null,restoring});
    if (enter) model.restoreTurn?.(controlTurn);
    refreshDiagram();
    if (!restoring) remember();
  }
  swap.onclick=()=>{
    if(returnToReading){
      const goBack=returnToReading;
      returnToReading=null;
      swap.textContent="Back to controls";
      goBack();
    } else if(active) tour(PARENT[input]||input||majors[0],true);
    else { activate(input,{enter:true}); focusView(swap); }
  };
  if(Object.hasOwn(PARTS,resume?.part)){
    tour(resume.part,false,true);
    if(Number.isFinite(resume.turn)&&Math.abs(resume.turn)<=180) model.restoreTurn?.(resume.turn);
  } else activate(input,{enter:true,restoring:true});
  const pick=id=>{
    if(!id||!MAP[id])return true;
    const key=preview(id).name;
    if(active&&Object.hasOwn(controls,key)) activate(key);
    else tour(MAP[id]);
    return true;
  };
  pick.preview=preview;
  return pick;
}

export function staticRamp(host, opts) {
  const stage = h("div", { class: "ramp-static" });
  const root = h("figure", { class: "viz" }, stage);
  host.replaceChildren(root);
  // The diagram uses the same part IDs as the 3D model. Thin braces have
  // a wider invisible stroke to make pointing easier on small screens.
  stage.innerHTML = `<svg viewBox="0 0 360 210" role="img" aria-label="High-wing trainer from behind and above, with a brace under each wing. The body hides the nosewheel from this angle. Use the buttons to explore the parts.">
    <g stroke="#a6b8cd" stroke-width="1.2" fill="#182536" stroke-linejoin="round" stroke-linecap="round">
      <g data-part="gear">
        <path d="M168 101L146 125M192 101L214 125" stroke-width="2.4"/>
        <rect x="140" y="121" width="11" height="21" rx="4"/>
        <rect x="209" y="121" width="11" height="21" rx="4"/>
      </g>
      <g data-part="struts">
        <path d="M102 78L169 104 168 108 101 81Z M258 78L191 104 192 108 259 81Z"/>
        <path d="M104 80L168 106M256 80L192 106" stroke-opacity="0" stroke-width="12" pointer-events="stroke"/>
      </g>
      <g data-part="fuselage">
        <path d="M168 36Q180 28 192 36L196 82 193 108 184 169H176L167 108 164 82Z"/>
        <path d="M169 48Q180 42 191 48L193 55H167Z M167 86L193 86 191 101Q180 107 169 101Z" fill="#0b1421"/>
        <path d="M169 113H191M172 132H188" stroke-width=".7"/>
      </g>
      <path data-part="cowling" d="M174 18H186Q192 21 193 40H167Q168 21 174 18Z"/>
      <g data-part="engine" class="cutaway" stroke-width="1">
        <path d="M170 25H190V29H170Z M170 32H190V36H170Z M177 22H183V38H177Z"/>
      </g>
      <g data-part="propeller">
        <path d="M151 15L179 14 209 16 181 17Z"/><circle cx="180" cy="15" r="3"/>
      </g>
      <g data-part="wing">
        <path d="M13 79V63Q13 60 18 60L85 52H275L342 60Q347 60 347 63V79Q347 83 343 83H17Q13 83 13 79Z"/>
        <path d="M24 60V83M45 57V71M68 54V71M92 52V71M164 52V83M196 52V83M268 52V71M292 54V71M315 57V71M336 60V83" stroke-width=".75"/>
      </g>
      <g data-part="fuel">
        <path d="M108 55H157V68H108Z M203 55H252V68H203Z" stroke-dasharray="3 2"/>
        <circle cx="117" cy="60" r="2"/><circle cx="243" cy="60" r="2"/>
      </g>
      <g data-part="flaps"><path d="M92 71H164V83H92Z M196 71H268V83H196Z"/></g>
      <g data-part="ailerons"><path d="M24 71H92V83H24Z"/><path d="M268 71H336V83H268Z"/></g>
      <path class="ramp-deflection" d="M58 89V110 M52 104L58 110 64 104 M302 47V26 M296 32L302 26 308 32"
        stroke="#ffda65" stroke-width="2" fill="none" pointer-events="none"/>
      <path class="ramp-flap-dirs" d="M127 92V110M121 104L127 110 133 104M233 92V110M227 104L233 110 239 104" stroke="#ffda65" stroke-width="2" fill="none" pointer-events="none"/>
      <path class="ramp-elev-dirs" d="M144 145V125M138 131L144 125 150 131M216 145V125M210 131L216 125 222 131" stroke="#ffda65" stroke-width="2" fill="none" pointer-events="none"/>
      <g data-part="hstab"><path d="M126 156L178 150 234 156V167H126Z"/></g>
      <path data-part="elevator" d="M126 167H176V177H128Z M184 167H234L232 177H184Z"/>
      <path data-part="trimtab" d="M188 172H213V177H188Z"/>
      <path data-part="fin" d="M177 168L182 122 188 120 184 168Z"/>
      <path data-part="rudder" d="M184 168L188 120 191 121 189 178 181 183Z"/>
    </g></svg>`;
  // A front view keeps the steerable nosewheel visible in the 2D diagram.
  const above=stage.firstElementChild;
  const template=document.createElement("template");
  template.innerHTML=`<svg viewBox="0 0 360 210" role="img" aria-label="Skyhawk from the front. The pilot’s right is on your left.">
    <g stroke="#a6b8cd" stroke-width="1.3" fill="#182536" stroke-linejoin="round">
      <path d="M16 162H344" stroke="#435469" stroke-dasharray="5 5"/>
      <path data-part="fin" d="M174 64L178 35H182L186 64Z"/>
      <path data-part="rudder" d="M179 36H181L183 62H177Z"/>
      <path data-part="hstab" d="M127 92L180 90 233 92 231 96H129Z"/>
      <g data-part="wing">
        <path d="M10 51L145 57H215L350 51V58L218 68H142L10 58Z"/>
        <path d="M15 56L146 65H214L345 56" stroke-width=".6"/>
      </g>
      <path data-part="struts" d="M91 65L159 105 157 109 87 65Z M269 65L201 105 203 109 273 65Z"/>
      <path data-part="fuselage" d="M150 68H210L207 111Q180 133 153 111Z"/>
      <g data-part="gear">
        <path d="M161 113L128 146 133 149 169 116Z M199 113L232 146 227 149 191 116Z M177 120H183V147H177Z"/>
        <rect x="121" y="139" width="14" height="23" rx="5"/>
        <rect x="225" y="139" width="14" height="23" rx="5"/>
        <rect x="174" y="140" width="12" height="22" rx="5"/>
        <path class="ramp-tread" pointer-events="none" d="M178 142V160M182 142V160" stroke-width=".75"/>
        <ellipse class="ramp-turn" pointer-events="none" cx="185" cy="151" rx="2" ry="8"/>
      </g>
      <path data-part="cowling" d="M155 94Q180 86 205 94L201 115Q180 130 159 115Z"/>
      <g class="ramp-turn" pointer-events="none">
        <path d="M191 177Q175 177 159 168M161 176L159 168 168 167" stroke="#ffda65" fill="none" stroke-width="2"/>
        <text x="180" y="199" text-anchor="middle" fill="#cedcec" stroke="none" font-size="13">Front view · pilot’s right is to your left</text>
      </g>
      <g data-part="propeller">
        <path d="M140 76L182 100 220 130 178 106Z"/><circle cx="180" cy="103" r="5"/>
      </g>
    </g></svg>`;
  const front=template.content.firstElementChild;
  const controller=new AbortController();
  const pick = ramp({ root, stage }, {
    flat:true,
    previewButtons(group,resolve) {
      const show=keys=>{
        const selected = new Set([...stage.querySelectorAll(".lit")].map(el=>el.dataset.part));
        const ivory = ivoryParts(selected, new Set(keys));
        for (const el of stage.querySelectorAll("[data-part]"))
          el.classList.toggle("preview",ivory.has(el.dataset.part));
      };
      return partButtons(group,resolve,show,controller.signal,"button,[data-clickable]");
    },
    explore(key) { this.show(PARTS[key].hl, PARTS[key].pose || {}); },
    show(keys,pose) {
      const svg=keys.includes("gear")?front:above;
      if(stage.firstElementChild!==svg)stage.replaceChildren(svg);
      svg.classList.toggle("right-yoke", !!pose.ail);
      svg.classList.toggle("flaps-down", !!pose.flap);
      svg.classList.toggle("yoke-back", !!pose.elev);
      svg.classList.toggle("pedal-right", !!pose.steer);
      for (const part of stage.querySelectorAll("[data-part]")) {
        const selected = keys.includes(part.dataset.part);
        part.classList.toggle("lit", selected);
      }
    }
  }, opts);
  stage.addEventListener("click",e=>{
    const part=e.target.closest("[data-clickable]")?.dataset.part;
    if (part) pick(part);
  });
  return {destroy(){controller.abort();root.remove()}};
}
