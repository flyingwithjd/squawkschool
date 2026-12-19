// Unscored pronunciation and CTAF listening practice. Share the same local
// clips and spelling table as Radio. Free typing stays in this lesson only.
import { chips } from "./base.js?v=c7741bf882";
import { h } from "../core/util.js?v=c7741bf882";
import { PHONETIC, DIGITS_WORD } from "../../radio/js/callsign.js?v=c7741bf882";
import { lessonVoice } from "./lesson-voice.js?v=c7741bf882";
import { examples, callParts } from "./radio-examples.js?v=c7741bf882";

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
    const id = tail.replace(/^N/,"") || sample.slice(1);
    const name = "Skyhawk " + [...id].map(spell).join(" ");
    const select = h("select",{"aria-label":"Position"});
    for (const [key,label] of examples) select.add(new Option(label,key));
    select.value=leg;
    const hide = h("button",{class:"chip",type:"button"});
    const controls = h("div",{class:"rd-letters"},select,hide);
    const row = h("div",{class:"rd-call"});
    const guide = note("");
    const airfield = h("div",{class:"label"},"Squawk Field · Runway 27");
    function draw() {
      voice.stop();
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
    wrap.append(airfield,controls,voice.el,row,guide);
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
