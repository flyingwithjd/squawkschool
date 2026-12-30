// Compare the same record under two uses. Every case is a domestic day-VFR
// cross-country in a normally registered, standard-category light trainer.
// All unlisted items are assumed current. This is a reading exercise.
import { htmlScene } from "./kit.js?v=352907c997";
import { h } from "../core/util.js?v=352907c997";

const airplane = new URL("../../assets/skyhawk-side.webp", import.meta.url).href;
const trainingDate = "Feb 29, 2028"; // Deliberate end-of-month edge, independent of the device clock.
const names = {
  ann:"Annual inspection", time:"Time since inspection", xp:"Transponder test",
  elt:"ELT inspection", cell:"ELT transmitter use", reg:"Registration"
};
const entries = {
  ann:["Nov 8, 2027", "A November 2027 annual runs through November 30, 2028.", "91.409(a)"],
  time:["64 hours", "64 hours since the last annual or 100-hour inspection leaves room for today’s lesson.", "91.409(b)"],
  xp:["Jun 9, 2026", "The transponder test is good through June 30, 2028. Count 24 calendar months.", "91.413"],
  elt:["Nov 8, 2027", "The ELT inspection runs through November 30, 2028. Count 12 calendar months.", "91.207(d)"],
  cell:["18 min total", "18 minutes is within the one-hour use limit. The battery life limit is a separate check.", "91.207(c)"],
  reg:["On board · exp. 2031", "The current registration matches the airplane and is on board.", "91.203(a)"]
};
const records = [
  {
    keys:["ann","time","xp","elt"], key:"time", value:"104 hours", title:"Who supplies the airplane?",
    context:"Compare the time since the most recent annual or 100-hour inspection.",
    miss:"The school provides both the airplane and paid instruction. The 100-hour limit applies. Extra time to reach an inspection site cannot be used for this lesson.",
    pass:"You supply your own airplane and hire only the instructor. This lesson alone does not trigger the 100-hour rule. The annual still applies."
  },
  {
    keys:["reg","time","ann","elt"], key:"ann", value:"Feb 2, 2027", title:"When does the annual expire?",
    context:"The mechanic signed on February 2 of last year. Use calendar months.",
    pass:"Through today. Twelve calendar months take that February inspection through the last day of February 2028, a leap year. Tomorrow would be too late."
  },
  {
    keys:["xp","ann","time","elt"], key:"ann", value:"Jan 26, 2027", title:"Two different inspection clocks",
    context:"A mechanic completed a 100-hour inspection 12 flight hours ago.", override:{time:["12 hours","Only 12 hours have elapsed since the 100-hour inspection. Check the annual date separately."]},
    miss:"The annual expired January 31, 2028. A 100-hour inspection cannot renew it. An annual can satisfy the 100-hour requirement."
  },
  {
    keys:["ann","cell","elt","time"], key:"cell", value:"42 min + 23 min", title:"Add the activations",
    context:"Two activations since the last battery change. This trip takes us 80 NM from home.",
    miss:"65 minutes is more than one cumulative hour. The ELT battery needs replacement or recharging as applicable. Its inspection date is a separate check."
  },
  {
    keys:["ann","time","elt","xp"], key:"xp", value:"Jan 31, 2026", title:"Into Class C",
    context:"Your planned route enters Class C and requires the transponder. No deviation has been authorized.",
    miss:"The 24-calendar-month test ran out January 31, 2028. You cannot use this transponder on the planned flight until the required check is complete.", ref:"91.413, 91.215"
  },
  {
    keys:["reg","xp","ann","time"], key:"reg", value:"At the office", title:"A document left behind",
    context:"The aircraft is registered, but the certificate is at the office. You have no valid temporary authority.",
    miss:"Registration is current but the document is missing from the airplane. Get the current certificate on board before departure."
  },
  {
    keys:["time","xp","elt","ann"], key:"elt", value:"Jan 5, 2027", title:"Battery or transmitter?",
    context:"The battery was replaced last month. This flight goes 80 NM from home.",
    miss:"The 12-calendar-month ELT inspection expired January 31. A change of battery alone does not satisfy the ELT inspection."
  }
];
export function recordCase(index, owner) {
  const file = records[index];
  const issue = file.miss && !(file.pass && owner) ? file.key : null;
  const rows = file.keys.map(key => {
    const [value,feedback] = file.override?.[key] || entries[key];
    return {
      key, name:names[key], value:key === file.key ? file.value : value,
      feedback:key === file.key ? (issue ? file.miss : file.pass) : feedback,
      ref:key === file.key && file.ref || entries[key][2]
    };
  });
  return { issue, rows, title:file.title, context:file.context };
}

export function mount(host, {draft = {}} = {}) {
  const { F, body } = htmlScene(host, { cls:"airworthy" });
  let {index = 0, owner = false, showComparison = false} = draft;
  const tag = (text) => h("span", {class:"aw-meta"}, text);
  const prompt = h("div",{class:"aw-stem"}), list = h("div",{class:"aw-sheet",role:"group","aria-label":"Check the four entries"});
  const note = h("div",{class:"aw-note","aria-live":"polite","aria-atomic":"true"});
  const counter = tag("");
  const arrow = (glyph,label,delta) => h("button",{type:"button","aria-label":label,onclick(){
    index = (index + delta + records.length) % records.length;
    showComparison = false;
    delete draft.entry;
    draw();
  }},glyph);
  const flip = h("div",{class:"aw-pager"},arrow("←","Previous record",-1),counter,arrow("→","Next record",1));
  const switches = ["School trainer", "Your airplane"].map((label,i) =>
    h("button",{type:"button",onclick(){ if (owner !== !!i) { owner=!!i; delete draft.entry; draw(); } }},label));
  const booking = h("div",{class:"aw-booking",role:"group","aria-label":"Who provides the airplane?"}, switches);
  const trip = h("section",{class:"aw-trip"},h("div",{class:"aw-banner"}, tag("C172S · Sample log"),
    h("img",{src:airplane,alt:"",width:300,height:100})),booking,prompt);
  const recordsPanel = h("div",{class:"aw-check"},tag("Which entry, if any, stops this flight?"), list,note);
  body.append(h("div",{class:"aw-top"},h("div",{},tag(trainingDate),h("h3",{},"Check the records")),flip),
    h("div",{class:"aw-columns"},trip,recordsPanel));
  function draw() {
    Object.assign(draft,{index,owner,showComparison});
    const file = recordCase(index,owner);
    counter.textContent = `${index+1} / ${records.length}`;
    switches.forEach((btn,i)=>btn.setAttribute("aria-pressed",String(owner === !!i)));
    prompt.replaceChildren(h("p",{},owner ? "You own the airplane and pay an instructor for a one-hour lesson." : "The school provides the airplane and instructor for a one-hour paid lesson."),
      h("p",{},file.context));
    const picks = [...file.rows,{key:"clear",name:"All four check out"}];
    function check(chosen, comparison = false) {
      const correct = chosen.key === (file.issue || "clear");
      const cited = chosen.key === "clear" ? file.rows.find(r=>r.key === (file.issue || records[index].key)) : chosen;
      const reveal = correct || chosen.key === "clear";
      if (index === 0 && reveal) showComparison = true;
      Object.assign(draft,{entry:chosen.key,comparison,showComparison});
      const title = comparison ? (owner ? "Your airplane passes this check." : "The school lesson has to wait.") :
        correct ? (file.issue ? "Good catch. Stop here." : "These entries check out.") :
        reveal ? `Check the ${cited.name.toLowerCase()}.` : "That entry checks out.";
      Array.from(list.children).forEach((btn,i)=>{
        const key=picks[i].key;
        btn.setAttribute("aria-pressed",String(btn.dataset.key===chosen.key));
        btn.classList.toggle("is-issue",reveal && key === file.issue);
        btn.classList.toggle("is-clear",key===chosen.key && correct && !file.issue);
      });
      note.className="aw-note answered";
      note.replaceChildren(h("strong",{},title),h("p",{},cited.feedback),
        h("span",{class:"src"},`14 CFR ${cited.ref}`),
        h("p",{class:"aw-try"},reveal ? (index===0 ? "Switch who provides the airplane to compare." : "Use the arrows to try another log.") : "Try another entry, or choose all four."));
    }
    list.replaceChildren(...picks.map((row)=>h("button",{type:"button",class:"aw-entry","data-key":row.key,"aria-pressed":"false",onclick:()=>check(row)},
      h("span",{},row.name),row.value ? h("b",{},row.value) : null)));
    if (draft.entry) {
      check(picks.find(r=>r.key===draft.entry),draft.comparison);
      return;
    }
    if (showComparison) {
      check(picks.find(r=>r.key === (file.issue || "clear")), true);
      return;
    }
    note.className="aw-note";
    note.replaceChildren(h("strong",{},file.title),h("p",{},"Assume all other checks are current. This exercise covers four entries only."));
  }
  draw();
  return {destroy(){ F.destroy(); }};
}
