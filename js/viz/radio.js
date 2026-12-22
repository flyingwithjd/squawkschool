// Unscored pronunciation and CTAF listening practice. Share the same local
// clips and spelling table as Radio. Free typing stays in this lesson only.
import { chips } from "./base.js?v=c7741bf882";
import { h, s } from "../core/util.js?v=c7741bf882";
import { PHONETIC, DIGITS_WORD, validTail } from "../../radio/js/callsign.js?v=c7741bf882";
import { lessonVoice } from "./lesson-voice.js?v=c7741bf882";
import { examples, callParts } from "./radio-examples.js?v=c7741bf882";

import { grid,path,box,line,dot,label,ink,gold,dim } from "./plot.js?v=c7741bf882";
import { compassNorth,hills,river,road,town } from "./map-ink.js?v=c7741bf882";
import { caller,circuit,fieldBase } from "./traffic-map.js?v=c7741bf882";

const positions={
  in:["10 miles south","3,500 feet · Inbound to land","Flying north toward the field from ten miles south. The range line measures distance."],
  dw:["Entering left downwind","Full stop","Joining the south side of the pattern and flying east, opposite the direction of landing."],
  base:["Turning left base","Full stop","Turning from eastbound downwind to northbound base, east of the runway."],
  fin:["Final","Full stop","Westbound on final, approaching Runway 27 from the east."],
  clr:["Past the hold line","On Alfa","The entire airplane, including the tail, is beyond the holding position marking on Alfa."],
  dep:["Before entering","Straight out","Stopped behind the solid lines. The dashed route shows the planned departure to the west."]
};
function legMap(leg){
  const ground=leg==="clr"||leg==="dep";
  const map=s("svg",{viewBox:ground?"80 46 200 117":"0 52 360 210",role:"img",
    "aria-label":"North up. "+positions[leg][2]});
  // Change scales for a distant inbound report. Show range without
  // suggesting a straight flight through the pattern.
  if(leg==="in"){
    map.innerHTML=box(0,52,360,210,"#0c1522")+
      `<g opacity=".55">${grid(0,52,360,210,15,9)+hills(18,54,.74,6)+hills(303,227,.91,-8)+
      river("M-9 187Q51 180 68 147T101 126C149 173 131 81 195 104S272 78 370 154",3)+
      road("M74 251L91 177L137 165L223 76L251 48")+road("M219 75L325 170")+town(222,78,.45,14)+town(91,177,.59,8)}</g>`+
      compassNorth(333,75,.87)+
      dot(180,84,15,"#101d29","#99bad5",1.2)+box(168,82,24,4,ink,"none",.5)+
      label(152,89,"Squawk Field",ink,"end",15)+
      path("M175 106H185M180 106V183M175 183H185",dim,1.2)+
      label(192,150,"10 mi",ink,"start",15);
    caller(map,180,218,0);
    return map;
  }
  fieldBase(map,74);
  const route=s("g",{},map);
  if(ground){
    const departing=leg==="dep",x=departing?251:196;
    // At this zoom the airplane, the marking and its two solid lines
    // fit separately. Call before entry, or after the tail clears.
    route.innerHTML=dot(265,60,11,"#0c1522")+compassNorth(265,58,.52)+
      (departing?
        line(236,134,119,134,"#09121f",2.4)+line(236,134,119,134,gold,1.3,"4 2")+
        path("M125 131L119 134L125 137",gold,1.45)+
        box(160,149,40,12,"#0c1522")+line(162,154,175,154,gold,1.2,"4 2")+label(178,157,"Plan",gold,"start",8):
        box(x-23,97,11,10,"#09121f",gold,.9)+label(x-17.5,104.9,"A",gold,"middle",8.4)+
        path("M233 134H208Q196 134 196 122V119","#09121f",2.6)+
        path("M233 134H208Q196 134 196 122V119M193 122L196 119L199 122",gold,1.35))+
      box(x-47,109,37,9.5,"#0c1522","none",1)+
      label(x-28.5,116.2,"Hold line",ink,"middle",7)+
      line(x-10,113.5,x-5,113.5,ink,.75);
    caller(map,x,99,departing?180:0,.38);
    return map;
  }
  // The same left circuit as the traffic-location exercise for Runway 27.
  s("path",{d:circuit,transform:"translate(360 268) scale(-1 -1)",fill:"none",
    stroke:"#90aecd","stroke-width":1.6,"stroke-dasharray":"5 4"},route);
  const [x,y,heading,segment]={
    dw:[180,222,90,"M126 265L161 230Q169 222 180 222H294M253 218l7 4-7 4"],
    base:[312,216,45,"M270 222H294Q318 222 318 198V158M314 173l4-7 4 7"],
    fin:[294,134,270,"M318 158Q318 134 294 134H266"]
  }[leg];
  s("path",{d:segment,fill:"none",stroke:gold,"stroke-width":2.2,"stroke-linejoin":"round"},route);
  caller(map,x,y,heading,.84);
  return map;
}

const SAY = { A: "AL-FAH", B: "BRAH-VOH", C: "CHAR-LEE", D: "DELL-TAH", E: "ECK-OH", F: "FOKS-TROT", G: "GOLF", H: "HOH-TEL", I: "IN-DEE-AH", J: "JEW-LEE-ETT", K: "KEY-LOH", L: "LEE-MAH", M: "MIKE", N: "NO-VEM-BER", O: "OSS-CAH", P: "PAH-PAH", Q: "KEH-BECK", R: "ROW-ME-OH", S: "SEE-AIR-RAH", T: "TANG-GO", U: "YOU-NEE-FORM", V: "VIK-TAH", W: "WISS-KEY", X: "ECKS-RAY", Y: "YANG-KEY", Z: "ZOO-LOO",
  0: "ZEE-RO", 1: "WUN", 2: "TOO", 3: "TREE", 4: "FOW-ER", 5: "FIFE", 6: "SIX", 7: "SEV-EN", 8: "AIT", 9: "NIN-ER" };

const spell = ch => PHONETIC[ch] ?? DIGITS_WORD[Number(ch)];
const segments = ["Airport and traffic", "Aircraft", "Position and plan", "Airport again"];
const sample = "N172SP";

export function mount(host, opts = {}) {
  const panel = h("figure",{class:"radio-words"});
  const modes = h("div",{class:"radio-modes"});
  const wrap = h("div",{class:"radio-demo"});
  panel.append(modes,wrap);
  host.append(panel);
  const draft = opts.draft || {};
  let {mode = opts.mode || "phon", tail = sample, leg = "dw", useType = false, cover = false} = draft;
  let line = "";
  const voice = lessonVoice(()=>line,"Hear all");
  const note = text => h("p",{class:"radio-help"},text);

  function playable(cls,text,...children) {
    const card = h(voice.available ? "button" : "div",{class:cls},...children);
    if(voice.available) {
      card.type = "button";
      card.setAttribute("aria-label","Hear "+text);
      card.addEventListener("click",()=>voice.play(text,card));
    }
    return card;
  }

  function phonetics() {
    const input = h("input",{class:"rd-in",type:"text",maxlength:8,autocomplete:"off",autocapitalize:"characters",
      spellcheck:"false","aria-label":"Letters and digits",value:tail,placeholder:sample});
    const toggle = h("button",{type:"button",class:"chip","aria-pressed":String(useType)},"Use Skyhawk");
    const controls = h("div",{class:"rd-letters"},input,toggle);
    const tiles = h("div",{class:"rd-tiles"});
    const output = h("p",{class:"rd-big","aria-live":"polite"});
    function draw() {
      voice.stop();
      const letters = [...(useType ? tail.replace(/^N/,"") : tail)];
      const words = letters.map(spell);
      if(useType && letters.length) words.unshift("Skyhawk");
      line = words.join(" ");
      voice.button.disabled = !letters.length;
      output.textContent = line || "Type letters or digits to begin";
      const entries = letters.map(ch=>[ch,spell(ch),SAY[ch]]);
      if(useType && letters.length) entries.unshift(["Type","Skyhawk","SKY-HAWK"]);
      tiles.replaceChildren(...entries.map(([ch,word,sound])=>playable("rd-tile",word,
        h("b",{},ch),h("i",{},word),h("em",{},sound))));
    }
    input.addEventListener("input",()=>{
      const cleaned = input.value.toUpperCase().replace(/[^A-Z0-9]/g,"");
      const caret = input.value.slice(0,input.selectionStart).toUpperCase().replace(/[^A-Z0-9]/g,"").length;
      if(input.value!==cleaned){input.value = cleaned;input.setSelectionRange(caret,caret);}
      tail = cleaned;
      draw();
    });
    toggle.addEventListener("click",()=>{
      useType = !useType;
      toggle.setAttribute("aria-pressed",String(useType));
      toggle.classList.toggle("on",useType);
      draw();
    });
    toggle.classList.toggle("on",useType);
    wrap.append(h("div",{class:"label"},"Letters and digits"), controls,output,voice.el,tiles,
      note((voice.available ? "Tap a tile to hear one word. " : "")+"With “Use Skyhawk” on, the aircraft model replaces the initial N in a U.S. call sign."));
    draw();
  }

  function call() {
    const id = (validTail(tail)?tail:sample).replace(/^N/,"");
    const name = "Skyhawk " + [...id].map(spell).join(" ");
    const select = h("select",{"aria-label":"Position"});
    for (const [key,label] of examples) select.add(new Option(label,key));
    select.value=leg;
    const hide = h("button",{class:"chip",type:"button"});
    const controls = h("div",{class:"rd-letters"},select,hide);
    const row = h("div",{class:"rd-call"});
    const guide = note("");
    const airfield = h("div",{class:"label"},"Squawk Field · 27 · N"+id);
    const field = h("div",{class:"rd-map"});
    const plan = h("div",{class:"rd-plan"});
    const strip = h("div",{class:"rd-strip"},field,plan);
    function draw() {
      voice.stop();
      field.replaceChildren(legMap(leg));
      plan.replaceChildren(h("b",{},positions[leg][0]),h("span",{},positions[leg][1]));
      const parts = callParts(leg,name);
      line = parts.join(", ");
      hide.textContent = cover ? "Show words" : "Hide words";
      hide.setAttribute("aria-expanded",String(!cover));
      row.replaceChildren(...parts.map((text,i)=>{
        const label = h("span",{class:"label"},`${i+1} · ${segments[i]}`);
        if(cover) return h("div",{class:"rd-seg is-prompt"},label);
        return playable("rd-seg",text,label,h("span",{class:"rd-t"},text));
      }));
      guide.textContent = cover
        ? "Say the four parts from memory. Reveal the words when you’re ready to compare."
        : (voice.available ? "Tap any part to hear it separately. " : "")+"Use the airport name at both ends of the call. Other airports may share the frequency.";
    }
    hide.addEventListener("click",()=>{cover=!cover;draw();});
    select.addEventListener("change",()=>{leg=select.value;draw();});
    const exercise=h("div",{class:"rd-builder"},controls,voice.el,row,guide);
    wrap.append(airfield,h("div",{class:"rd-board"},strip,exercise));
    if(tail&&!validTail(tail))wrap.append(note("Using N172SP for this U.S. example. You can still practice any letters and digits under Phonetics."));
    draw();
  }
  function show(value) {
    voice.stop();
    mode=value;
    wrap.replaceChildren();
    if (mode==="call") call();
    else phonetics();
  }
  chips(modes,[["phon","Phonetics"],["call","CTAF call"]],mode,show,{label:"Radio practice"});
  show(mode);
  return {destroy(){
    Object.assign(draft,{mode,tail,leg,useType,cover});
    voice.destroy();
    panel.remove();
  }};
}
