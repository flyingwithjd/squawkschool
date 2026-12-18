// Hazardous-attitude drill: read a pilot's thought, name the attitude, get the antidote (PHAK Ch 2, Fig 2-4).
import { revealInPlace } from "./reveal-in-place.js?v=b94f0f3eeb";
// The thoughts are made-up examples written for practice.
import { frame } from "./base.js?v=b94f0f3eeb";
import { h, shuffle } from "../core/util.js?v=b94f0f3eeb";
const ATT = { anti: ["Anti-authority", "Follow the rules. They are usually right."], imp: ["Impulsivity", "Not so fast. Think first."], inv: ["Invulnerability", "It could happen to me."], macho: ["Macho", "Taking chances is foolish."], res: ["Resignation", "I'm not helpless. I can make a difference."] };
const THOUGHTS = [
  ["The checklist is for beginners. I know this airplane.", "anti"], ["The weather's going down. Let's just go now, before it closes in.", "imp"],
  ["Fuel exhaustion happens to careless pilots, not to me.", "inv"], ["My friends are watching from the ramp. I'll show them a really short landing.", "macho"],
  ["The forecast is bad, but the weather will do whatever it does. Nothing I can do.", "res"], ["That TFR is probably a mistake. I'm flying my route anyway.", "anti"],
  ["The engine is running a little rough. I'll skip the runup to save time.", "imp"], ["I've flown in worse crosswinds than this. I can handle 25 knots.", "macho"],
  ["Ice? I'll be through the clouds in a minute. I'll be fine.", "inv"], ["The passenger wants to keep going, so I'll go along with it.", "res"],
];
const reasons = {
  anti:"The pilot dismisses a rule or procedure.",
  imp:"A need to act immediately takes the place of checking the problem.",
  inv:"The pilot assumes a known risk only affects other people.",
  macho:"The pilot wants to prove a point by taking a risk.",
  res:"The pilot acts as if the outcome is out of their hands."
};

export function mount(host, {draft={}}={}) {
  const F=frame(host,{cls:"capin mnemo attitude",heading:true,corners:{tl:"Attitude drill",tr:"PHAK Fig 2-4"}});
  const wrapper=h("div",{class:"mn-wrap"});
  F.stage.append(wrapper);

  let deck=draft.deck || shuffle(THOUGHTS);
  let i=draft.i || 0, right=draft.right || 0, choice=draft.choice;
  function draw(focus=false) {
    const [text,correct]=deck[i], end=i===deck.length-1;
    const question=h("div",{class:"mn-det",tabindex:"-1"},
      h("span",{class:"label"},"Thought "+(i+1)+" / "+deck.length),
      h("h4",{},"“"+text+"”"));
    const row=h("div",{class:"mn-row",role:"group","aria-label":"Name the attitude"});
    const out=h("div",{class:"mn-det",role:"status"});
    const next=h("button",{type:"button",class:"btn",onclick:()=>{
      if (end) { i=0; right=0; deck=shuffle(THOUGHTS); }
      else i++;
      choice=null;
      draw(true);
    }},end?"Try another round":"Next thought →");
    function explain() {
      row.dataset.done="1";
      const ok=choice===correct;
      for (const b of row.children) {
        b.setAttribute("aria-disabled","true");
        b.setAttribute("aria-pressed",String(b.dataset.id===choice));
        b.classList.toggle("on",b.dataset.id===correct);
      }
      const [kind,answer]=ATT[correct];
      out.replaceChildren(h("span",{class:"label"},(ok?"Right":"Not quite")+" · "+kind),
        h("p",{},reasons[correct]),h("h4",{},"“"+answer+"”"),
        h("p",{},right+" of "+(i+1)+" correct"+(end?" this round.":" so far.")),next);
    }
    for(const [id,[name]] of Object.entries(ATT)) {
      row.append(h("button",{class:"mn-l","data-id":id,type:"button",onclick:()=>{
        if (choice) return;
        choice=id;
        if (id===correct) right++;
        explain();
        revealInPlace(out,{focus:null,preview:true});
      }},name));
    }
    wrapper.replaceChildren(question,row,out);
    if (choice) explain();
    if (focus) revealInPlace(question);
  }
  F.explain("Name the hazardous attitude, then say what would interrupt it. These examples are fictional. <span class=\"src\">PHAK Ch 2</span>");
  draw();
  return {destroy(){ Object.assign(draft,{deck,i,right,choice}); F.destroy(); }};
}
