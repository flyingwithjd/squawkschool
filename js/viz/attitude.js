// Hazardous-attitude drill: read a pilot's thought, name the attitude, get the antidote (PHAK Ch 2, Fig 2-4).
import { revealInPlace } from "./reveal-in-place.js?v=026efb1c50";
// The thoughts are made-up examples written for practice.
import { thoughtArt } from "./attitude-art.js?v=026efb1c50";
import { frame } from "./base.js?v=026efb1c50";
import { h, shuffle } from "../core/util.js?v=026efb1c50";
const ATT = { anti: ["Anti-authority", "Follow the rules. They are usually right."], imp: ["Impulsivity", "Not so fast. Think first."], inv: ["Invulnerability", "It could happen to me."], macho: ["Macho", "Taking chances is foolish."], res: ["Resignation", "I'm not helpless. I can make a difference."] };
// Each picture shows a different situation. Give the student a specific
// action to try after recognizing and countering the thought.
export const THOUGHTS = [
  ["The checklist is for beginners. Nobody tells me how to start this airplane.", "anti", "checklist",
    "Use the approved checklist. After an interruption, go back to the last item you know you completed, or restart the section if you’re unsure."],
  ["Clouds are getting lower. Quick, let’s launch before we lose our chance!", "imp", "rush",
    "Stay on the ground while you check the trend, your limits and the alternatives."],
  ["Running out of fuel happens to other pilots. I can skip the fuel check.", "inv", "fuel",
    "Verify usable fuel before departure and compare it with the trip, contingencies and reserves."],
  ["My friends are watching. I’ll show them how short I can land.", "macho", "audience",
    "Fly the approach you briefed. Go around if it becomes unstable."],
  ["The weather ahead is getting worse. There’s nothing I can do about it now.", "res", "weather",
    "Choose a clear way out while you still have room. Check the weather and fuel for the new route."],
  ["They put a temporary restriction right on my route. I’m ignoring it.", "anti", "tfr",
    "Read the current NOTAM and verify the area, altitude and time. Stay clear unless authorized."],
  ["The engine is rough on the ramp. Quick, try a switch, any switch!", "imp", "rough",
    "Keep the airplane on the ground. Use the aircraft procedure and resolve the problem before flight."],
  ["That crosswind is above my limit. I’ll prove I can handle it anyway.", "macho", "wind",
    "Stick to your limit. Look for a suitable runway with less crosswind or wait."],
  ["Other pilots get trapped under clouds in this valley. That couldn’t happen to me.", "inv", "valley",
    "Familiar terrain can still disappear. Keep a clear escape route and act before the gap closes."],
  ["My passenger insists on continuing. I guess I have no choice.", "res", "passenger",
    "Explain the limits and offer a safe alternative. The decision is yours as pilot in command."]
];
// Harder, less literal thoughts for the antidote drill later in the course.
export const SUBTLE = [
  ["That before-landing flow is written for people who don’t know this airplane like I do.", "anti", "checklist",
    "Run the written checklist anyway. Familiarity is when skipped items slip through."],
  ["The gap in the clouds is closing. Start up now and we’ll plan the route in the air.", "imp", "rush",
    "Stay parked and plan the route, the fuel and a way out before starting the engine."],
  ["The gauges read a bit low, but pilots who run tanks dry are the careless ones.", "inv", "fuel",
    "Measure the fuel and add what the trip and reserve require."],
  ["Everyone’s on the club frequency. Watch me grease this one on from a tight pattern.", "macho", "audience",
    "Fly the normal pattern you would fly with nobody listening."],
  ["This weather does what it wants. I just hope it holds off until we’re down.", "res", "weather",
    "Pick a clear alternate now and turn toward it while you have room."],
  ["Those temporary restrictions are aimed at airline traffic, so clipping the edge is fine.", "anti", "tfr",
    "Read the restriction and route around it unless you have authorization."],
  ["It’s running rough. Let me flip through a few settings and see what happens.", "imp", "rough",
    "Identify the symptom, then follow the checklist for a rough engine."],
  ["The wind’s over my number, but my instructor trained me better than those who diverted.", "macho", "wind",
    "Hold your limit and divert or wait for the wind to ease."],
  ["I’ve flown this valley for years. The people in those accident reports weren’t locals.", "inv", "valley",
    "Set a turnaround point and use it, however well you know the terrain."],
  ["My passenger has more hours than I do, so I’ll go along even though this looks wrong.", "res", "passenger",
    "Speak up and make the call yourself. You are the pilot in command."]
];
// Pair the FAA terms with the thought a new student is learning to recognize.
const cues = {
  anti:"Resisting rules",
  imp:"Acting too fast",
  inv:"It won’t happen to me",
  macho:"Proving myself",
  res:"Giving up"
};
const reasons = {
  anti:"The pilot dismisses a rule or procedure.",
  imp:"A need to act immediately takes the place of checking the problem.",
  inv:"The pilot assumes a known risk only affects other people.",
  macho:"The pilot wants to prove a point by taking a risk.",
  res:"The pilot acts as if the outcome is out of their hands."
};

// Keep the setting and the proposed action fixed for the two pilots.
// Their reason for taking the risk determines which antidote fits.
function sameDecision(counter) {
  const scene=counter?"audience":"wind";
  const challenge=(counter?SUBTLE:THOUGHTS).find(t=>t[2]===scene);
  const other=counter
    ?"I’ll force it on for the first turnoff. Overruns happen to sloppier pilots than me."
    :"That crosswind is over my limit, but losing control could never happen to me.";
  return [challenge,[other,"inv",scene,challenge[3]]];
}

export function mount(host, {draft={},counter=false,teaching=false}={}) {
  const F=frame(host,{cls:"capin mnemo attitude"+(counter?" counter":""),heading:true,
    corners:{tl:counter?"Pick the antidote":"Name the attitude",tr:"PHAK Fig 2-4"}});
  const wrapper=h("div",{class:"mn-wrap"});
  F.stage.append(wrapper);

  let pair=draft.pair ?? teaching;
  const source=counter?SUBTLE:THOUGHTS;
  let deck=draft.deck || (pair?sameDecision(counter):shuffle(source));
  let i=draft.i || 0, right=draft.right || 0, choice=draft.choice;
  function draw(focus=false) {
    const [text,correct,picture,act]=deck[i], end=i===deck.length-1;
    const scene=h("div",{class:"att-picture"});
    scene.innerHTML=thoughtArt(picture);
    const question=h("div",{class:"mn-det att-thought",tabindex:"-1"},scene,
      h("div",{},h("span",{class:"label"},(pair?"Pilot ":"Thought ")+(i+1)+" / "+deck.length),
        h("h3",{class:"att-statement"},"“"+text+"”")));
    const row=h("div",{class:"mn-row",role:"group","aria-label":counter?"Select the antidote":"Name the attitude"});
    const out=h("div",{class:"mn-det",role:"status"});
    const next=h("button",{type:"button",class:"btn",onclick:()=>{
      if (end) { i=0; right=0; pair=false; deck=shuffle(source); }
      else i++;
      choice=null; draft.options=null;
      draw(true);
    }},pair?(end?"Practice more":"Compare pilots →"):end?"Try another round":"Next thought →");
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
        h("p",{class:"att-next"},act),
        h("p",{},right+" of "+(i+1)+" correct"+(end?" this round.":" so far.")),next);
    }
    const options=Object.keys(ATT);
    if(counter&&!draft.options){
      // Offer both plausible responses in the comparison. Keep the same
      // options in view so students listen for the pilot's reasoning.
      draft.options=pair?["inv","anti","macho"]:shuffle([correct,...shuffle(options.filter(k=>k!==correct)).slice(0,2)]);
    }
    for(const id of counter?draft.options:options) {
      const name=ATT[id][counter?1:0];
      row.append(h("button",{class:"mn-l","data-id":id,type:"button",onclick:()=>{
        if (choice) return;
        choice=id;
        if (id===correct) right++;
        explain();
        revealInPlace(out,{focus:null,preview:true});
      }},name,counter?null:h("small",{},cues[id])));
    }
    wrapper.replaceChildren(question,row,out);
    if (choice) explain();
    if (focus) revealInPlace(question);
  }
  F.explain(counter?"Pick the thought that directly counters the pilot’s reasoning. Then name one action you would take.":"Listen for the reason behind the choice. What would you say to yourself to break that train of thought?");
  draw();
  return {destroy(){ Object.assign(draft,{deck,i,right,choice,pair}); F.destroy(); }};
}
