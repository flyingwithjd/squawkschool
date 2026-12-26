// A plan-view schematic for Flight Lab. The blue fill encodes usable
// quantity, not the real shape of the fuel surface or a gauge reading.
import { chips, slider } from "./base.js?v=ca0d48736e";
import { h, s } from "../core/util.js?v=ca0d48736e";
import { CAP, UNUSE, fuelFeedback, fuelState } from "./fuel-state.js?v=ca0d48736e";

function fuelDiagram() {
  const root = h("div",{class:"ft-plane","aria-hidden":"true"});
  const svg = s("svg",{viewBox:"-304 0 608 418",fill:"none"},root);
  const tank = {}, tap = {};
  // Draw a single mirrored half of the Skyhawk, including the stepped
  // taper, root fairing, window frame and the rear control surfaces.
  for (const side of ["L","R"]) {
    const g = s("g",{transform:side==="L"?"scale(-1 1)":""},svg);
    const wire = (d,cls="") => s("path",{d,class:cls},g);
    wire("M0 9Q7 9 8 16L48 18Q51 19 48 20L12 21Q25 23 27 49L30 95V184L20 226Q13 265 7 352L5 390H0M7 335L86 348Q90 349 90 353V381L6 389M30 102H120L279 110Q295 111 295 120V147Q295 152 282 153V165L120 183H30", "ft-outline");
    wire("M0 21H12M0 34H23M0 58H28M0 80H28M0 183H30M0 191Q20 190 23 193L18 211Q17 216 0 216M0 227H20M0 266H14M0 298H11M0 334H8M0 354H6M0 388V404");
    wire("M24 102L23 89Q23 83 0 83M6 21Q19 27 21 53L24 84M25 184L16 227 5 335 2 358V389M2 335V296Q4 294 4 301V336M0 15H7M8 16L9 21");
    wire("M0 102H30M0 114H279L294 118M0 121H295M0 161H120L282 153M120 102V183M279 110V165M152 104V179M184 106V176M216 108V172M248 109V169M288 112V152M85 102V182M53 102V161M29 121L28 182");
    wire("M8 369H89M16 337V387M34 340V369M52 343V385M69 346V369M84 349V382M6 382H89M7 390L16 392");
    s("rect",{x:34,y:110,width:100,height:46,rx:3,class:"ft-frame"},g);
    tank[side]=s("rect",{x:35,y:111,width:98,height:44,rx:2,class:"ft-level"},g);
    wire("M59 111V155M84 111V155M109 111V155M34 144H42M34 133H46M34 122H42","ft-mark");
    tap[side]=wire("M34 143H21L8 156","ft-line");
    wire("M84 159V203L119 238H157","ft-lead");
    s("circle",{cx:84,cy:159,r:2.8,class:"ft-dot"},g);
  }
  const main = s("path",{d:"M0 150V48M-6 56L0 47 6 56",class:"ft-line"},svg);
  s("circle",{cx:0,cy:159,r:9,class:"ft-valve"},svg);
  const needle = s("path",{d:"M0 159V153",class:"ft-needle"},svg);
  const read = {};
  for (const side of ["L","R"]) {
    read[side] = h("strong");
    root.append(h("span",{class:"ft-usable ft-"+side},read[side]," usable"));
  }
  return {root, draw({remaining,run,wet},sel){
    for (const k of ["L","R"]) {
      const level = remaining[k]/(CAP-UNUSE);
      tank[k].setAttribute("y",155-44*level);
      tank[k].setAttribute("height",44*level);
      tap[k].classList.toggle("feeding",run && wet.includes(k));
      read[k].textContent=remaining[k].toFixed(1)+" gal";
    }
    main.classList.toggle("feeding",run);
    needle.setAttribute("transform","rotate("+({BOTH:0,LEFT:-90,RIGHT:90})[sel]+" 0 159)");
  }};
}

// Flight and pump selections can matter even if the line diagram is
// unchanged. Keep the primary warning and explain what still limits flow.
function supplyDetail(st,state,detail) {
  const {flight,edp,aux}=state;
  const warning=st.warn?.[0];
  const feeding=st.wet.length;
  let phase="", pump="";
  if (flight==="to" && warning!=="both")
    phase="This 172S requires BOTH for takeoff and landing.";
  if (flight==="slip" && warning!=="level" && warning!=="dry") {
    if (!feeding) phase="A slip or skid cannot restore the fuel supply.";
    else if (state.sel!=="BOTH") phase="A single tank selection is for level flight only.";
    else phase=feeding===2?"Set one tank to 0 gal to see the slip or skid time limit.":
      "With one tank dry, this 172S limits slips or skids to 30 seconds.";
  }
  if (!feeding) {
    if (!st.remaining.L && !st.remaining.R) detail="Neither tank has usable fuel left.";
    if (!edp) pump="The engine pump has failed.";
    if (aux) pump+=(pump?" ":"")+"The auxiliary pump has no usable fuel to draw.";
  } else if (aux) {
    if (edp) pump="The engine pump already supplies fuel. The same tanks feed the auxiliary pump.";
    else if (warning) pump="The auxiliary pump is supplying fuel.";
  }
  // The default reminder about reading the diagram gives way to the
  // active comparison. Do not replace a warning or a pump-failure note.
  if (!warning && edp && feeding===2 && (phase||pump)) detail="";
  return [detail,phase,pump].filter(Boolean).join(" ");
}

export function mount(host,{usable=37, draft={}}={}) {
  const initial = {qL:usable/2+UNUSE,qR:usable/2+UNUSE,sel:"BOTH",flight:"level",edp:true,aux:false,t:0};
  const state = {...initial,...draft};
  const diagram = fuelDiagram();
  const values = h("div",{class:"ft-sum","aria-live":"polite","aria-atomic":"true"});
  function stat(label) {
    const value = h("strong");
    values.append(h("div",{},h("span",{class:"label"},label),value," gal"));
    return value;
  }
  const total = stat("On board");
  values.append(h("i",{},"−"));
  const unusable = stat("Unusable");
  values.append(h("i",{},"="));
  const count = stat("Usable");

  const quantities = h("div",{class:"ft-tanks"});
  function tank(label,key) {
    return slider(quantities,{label,min:0,max:CAP,step:.5,value:state[key],fmt:n=>n.toFixed(1)+" gal",
      oninput:v=>{state[key]=v; state.t=0; draw();}});
  }
  const left = tank("Left tank","qL"), right = tank("Right tank","qR");
  const controls = h("div",{class:"ft-controls"});
  function group(label) {
    const wrap = h("div",{class:"ft-options"},h("span",{class:"label"},label));
    controls.append(wrap);
    return wrap;
  }
  const selector = chips(group("Selector"),[["LEFT","Left"],["BOTH","Both"],["RIGHT","Right"]],state.sel,
    v=>{state.sel=v; draw();},{label:"Fuel selector"});
  const flight = chips(group("Flight"),[["to","Takeoff / landing"],["level","Level cruise"],["slip","Slip or skid"]],state.flight,
    v=>{if(state.flight!==v)state.t=0;state.flight=v;draw();},{label:"Flight condition"});
  const pumps = group("Pumps");
  const edp = chips(pumps,[["fail","Engine pump fails"]],state.edp?null:"fail",v=>{state.edp=!v;draw();},
    {label:"Engine-driven pump",toggle:true});
  const aux = chips(pumps,[["on","Aux pump on"]],state.aux?"on":null,v=>{state.aux=!!v;draw();},
    {label:"Auxiliary pump",toggle:true});
  const label = h("strong"), text = h("span"), elapsed = h("span",{class:"ft-timer"});
  const status = h("div",{class:"ft-status"},h("div",{role:"status"},label,text),elapsed);
  const reset = h("button",{type:"button",class:"chip"},"Reset to plan");
  const note = h("div",{class:"ft-note"},h("span",{},"Each tank holds 28 gal, including 1.5 gal of unusable fuel. ",
    h("span",{class:"src"},"172S POH 2, 3")),reset);
  const fig = h("figure",{class:"viz fuellim","aria-label":"Cessna 172S usable fuel and selector"},
    values,diagram.root,quantities,controls,status,note);
  host.append(fig);
  reset.onclick = ()=>{
    Object.assign(state,initial);
    left.set(state.qL,false); right.set(state.qR,false);
    selector.set(state.sel); flight.set(state.flight); edp.set(null); aux.set(null);
    draw();
  };

  let timer = 0;
  function draw() {
    const st = fuelState(state), sum = state.qL+state.qR;
    const available = st.remaining.L+st.remaining.R;
    diagram.draw(st,state.sel);
    total.textContent=sum.toFixed(1);
    unusable.textContent=(sum-available).toFixed(1);
    count.textContent=available.toFixed(1);
    const [title,base] = fuelFeedback(st,state);
    const detail=supplyDetail(st,state,base);
    if (label.textContent!==title) label.textContent=title;
    if (text.textContent!==detail) text.textContent=detail;
    fig.dataset.supply = st.run ? st.wet.join("") : "off";
    fig.dataset.warning = st.warn?.[0] || "";
    const timing = st.warn?.[0]==="dry";
    elapsed.hidden=!timing;
    if (timing) elapsed.textContent=state.t+" / 30 s";
    if (timing && state.t<30) {
      if (!timer) timer=setTimeout(()=>{timer=0;state.t++;draw();},1000);
    } else {
      clearTimeout(timer);
      timer=0;
    }
  }
  draw();
  return {destroy(){
    clearTimeout(timer);
    Object.assign(draft,state);
    fig.remove();
  }};
}
