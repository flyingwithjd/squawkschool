// Unscored pronunciation and CTAF listening practice. Share the same local
// clips and spelling table as Radio. Free typing stays in this lesson only.
import { chips } from "./base.js?v=c7741bf882";
import { h } from "../core/util.js?v=c7741bf882";
import { PHONETIC, DIGITS_WORD, validTail } from "../../radio/js/callsign.js?v=c7741bf882";
import { lessonVoice } from "./lesson-voice.js?v=c7741bf882";
import { examples, callParts } from "./radio-examples.js?v=c7741bf882";

import { grid,plane,path,box,line,many,dot,label,ink,gold,dim } from "./plot.js?v=c7741bf882";
import { paintNumber } from "./number-paint.js?v=c7741bf882";

const positions={
  in:[180,136,0,"10 miles south","3,500 feet · Inbound to land"],
  dw:[172,139,90,"Left downwind","Full stop"],
  base:[298,115,0,"Turning left base","Full stop"],
  fin:[319,72,270,"Final","Full stop"],
  clr:[182,18,0,"Past the hold line","On Alfa"],
  dep:[29,72,270,"Departing","Straight out"]
};
function legMap(leg){
  const [x,y,a]=positions[leg];
  const taxi="M95 70V36Q95 23 108 23H236Q250 23 250 37V72M182 69V20";
  const base='<g opacity=".48">'+grid(0,0,360,172,18,9)+'</g>'+
    box(107,9,103,16,"#1e354e")+path(taxi,"#294157",9)+path(taxi,"#c8964d",1)+
    box(79,61,184,22,"#354e68","#7f9ab6",1)+line(105,72,234,72,ink,1.15,"9 6")+
    many(7,j=>line(81,64+2.6*j,85,64+2.6*j,ink,1.6)+line(257,64+2.6*j,261,64+2.6*j,ink,1.6))+
    paintNumber("9",89,72,90,.2,ink)+paintNumber("27",254,72,-90,.2,ink)+
    label(332,19,"N",dim)+path("M332 42V26M327 32L332 25 337 32",dim,1.6);
  const route=leg==="clr"?line(173,42,191,42,gold,1.2)+line(173,45,191,45,gold,1.2)+
    line(173,49,191,49,gold,1.2,"4 2")+line(173,52,191,52,gold,1.2,"4 2")+
    box(151,29,20,20,"#0a141f",gold,2)+label(161,44,"A",gold):
    leg==="dep"?path("M79 72H0",gold,1.6,"none","6 4"):
    leg==="in"?label(180,105,"10 MI",dim):
    path("M60 139H265Q298 139 298 106V105Q298 72 265 72H263","#7896b6",1.5,"none","5 4")+
    path(leg==="dw"?"M60 139H266":leg==="base"?"M265 139Q298 139 298 106V105Q298 72 265 72":"M264 72H355",gold,2);
  return `<svg viewBox="0 0 360 172" aria-hidden="true">${base+route+dot(x,y,17,"#152131",gold)+plane(x,y,a,.78,gold)}</svg>`;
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
      field.innerHTML=legMap(leg);
      plan.replaceChildren(h("b",{},positions[leg][3]),h("span",{},positions[leg][4]));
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
