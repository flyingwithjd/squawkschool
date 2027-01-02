// Airport signs (AIM 2-3-7 to 2-3-13; AC 150/5340-18H). Learn: tap a sign for what it means and what you do.
// Drill: a random sign, pick its meaning. Real sign colors are used here because the color IS the message.
import { frame, chips } from "./base.js?v=c2f8d58401";
import { revealInPlace } from "./reveal-in-place.js?v=c2f8d58401";
import { h, s, shuffle } from "../core/util.js?v=c2f8d58401";
import { plates, signScene } from "./sign-view.js?v=c2f8d58401";
export const SIGNS = [
  { id: "hold", kind: "Mandatory · runway holding position", mean: "Hold point for Runway 15-33. The threshold for 15 is to the left, 33 to the right.", act: "With a tower operating, hold short until ATC clears you to cross or enter. Without a tower, check the runway and both approaches before entering.", src: "AIM 2-3-8" },
  { id: "toff", kind: "Mandatory · holding position at the runway's beginning", mean: "Holding position at the beginning of Runway 22.", act: "Hold short until cleared onto the runway by the tower. At a nontowered airport, check the runway and approaches and announce your intentions on CTAF.", src: "AIM 2-3-8" },
  { id: "apch", kind: "Mandatory · approach area holding position", mean: "This is the holding position for the Runway 15 approach area.", act: "When ATC says to hold short of the Runway 15 approach area, keep the whole airplane behind the yellow marking beside 15-APCH. The newer standard uses a ladder. Some airports still have four lines, so go by the sign.", src: "AIM 2-3-5, 2-3-8 · AC 150/5340-1M" },
  { id: "ils", kind: "Mandatory · ILS critical area holding position", mean: "Holding position for the ILS critical area.", act: "If ATC tells you to hold short of the ILS critical area, stop before the yellow ladder beside the ILS sign. Wait for clearance.", src: "AIM 2-3-5, 2-3-8" },
  { id: "noent", kind: "Mandatory · no entry", mean: "Aircraft must not enter this area.", act: "Do not enter. Stop and get directions.", src: "AIM 2-3-8" },
  { id: "tloc", kind: "Location · taxiway", mean: "A location sign for Bravo alone.", act: "Confirm you are where your clearance or plan says you should be.", src: "AIM 2-3-9" },
  { id: "rloc", kind: "Location · runway", mean: "You are on runway 22.", act: "Cross-check with your heading indicator and compass that this is the runway you meant.", src: "AIM 2-3-9" },
  { id: "rbound", kind: "Location · runway boundary", mean: "The runway boundary as you exit.", act: "You’ll cross the dashed pair first. Continue until every part of the airplane clears the pavement marking, then report clear when requested.", src: "AIM 2-3-9" },
  { id: "ibound", kind: "Location · ILS critical area boundary", mean: "The ILS critical area boundary on exit.", act: "Look for the matching yellow ladder across the taxiway. You’re clear of the ILS critical area once the entire airplane passes it.", src: "AIM 2-3-9" },
  { id: "dir", kind: "Direction, with a location sign", mean: "You’re on B. Taxiway A branches left and C branches right.", act: "Match the arrows to your cleared route. Left turns are shown to the left of the location sign.", src: "AIM 2-3-10" },
  { id: "taxiB", kind:"Direction · taxiway", mean:"The turn onto Taxiway Bravo is to the right.", act:"Follow the arrow only if your route takes you onto Bravo. A location sign for Bravo would have a yellow B on black.", src:"AIM 2-3-10" },
  { id: "dest", kind:"Destination", mean:"The taxi route to the fuel area is to the right.", act:"Use the arrow to check the route against your taxi instructions.", src:"AIM 2-3-11" },
  { id: "to22", kind:"Destination · runway", mean:"The taxi route to Runway 22 goes right.", act:"Check the next turn on the diagram. This sign gives no authority to enter the runway.", src:"AIM 2-3-11" },
  { id: "dest2", kind: "Destination · outbound", mean: "Runways 22 and 27 share a common taxi route to the left (the dot joins them).", act: "Check the route against your clearance before turning. Confirm which runway is yours.", src: "AIM 2-3-11" },
  { id: "info", kind: "Information (example)", mean: "This gives the airport’s common traffic advisory frequency.", act: "Compare it with the frequency you have set for this airport.", src: "AIM 2-3-12" },
  { id: "dist", kind: "Runway distance remaining", mean: "3,000 feet of runway remain.", act: "Read the number in thousands of feet. Check your planned limit separately. This sign doesn’t account for your specific landing clearance.", src: "AIM 2-3-13" },
];
const GROUPS = [
  ["all","All signs",SIGNS.map(s=>s.id)],
  ["same","Compare Runway 22",["toff","rloc","to22"]],
  ["mand","Mandatory",["hold","toff","apch","ils","noent"]],
  ["loc","Location & boundaries",["tloc","rloc","rbound","ibound"]],
  ["dir","Direction & destination",["dir","taxiB","dest","dest2","to22"]],
  ["info","Information & distance",["info","dist"]]
];
// Describe what is visible even when a learner cannot see the graphic.
// The drill needs to leave the interpretation to the student.
const appearance = {
  hold:"White 15-33 on red",toff:"White 22 on red",apch:"White 15-APCH on red",ils:"White ILS on red",
  noent:"White circle with a horizontal bar on red",tloc:"Yellow B on black",rloc:"Yellow 22 on black",
  rbound:"Two solid black lines above two dashed rows on yellow",ibound:"A black ladder pattern on yellow",
  dir:"Yellow panel with up-left arrow and A, black panel with yellow B, yellow panel with C and right arrow",dest:"FUEL and a right arrow on yellow",
  taxiB:"Black B and a right arrow on yellow",to22:"Black 22 and a right arrow on yellow",
  dest2:"Left arrow and 22 dot 27 on yellow",info:"CTAF 122.8 on yellow",dist:"White 3 on black"
};
const lookup = id => SIGNS.find(s=>s.id===id);
function symbol(id) {
  const {art,width,height}=plates[id];
  const sign=s("svg",{viewBox:`0 0 ${width} ${height}`,width:width*.7,height:height*.7,role:"img","aria-label":appearance[id]});
  sign.innerHTML=`<g transform="translate(${width/2} ${height/2})">${art}</g>`;
  return sign;
}

// Pair related faces. A learner who only knows a background color should
// still have to read the inscription. Each sign is dealt once per cycle.
const contrasts=[
  ["hold","toff","apch","ils","noent"],
  ["rbound","ibound","ils","hold","apch"],
  ["tloc","taxiB","dir","rloc","to22"],
  ["rloc","to22","dest2","dist","toff"],
  ["dest2","dest","dir","info","to22","taxiB"],
];
function foils(id){
  const near=contrasts.filter(g=>g.includes(id));
  return shuffle(near[Math.floor(Math.random()*near.length)].filter(k=>k!==id)).slice(0,3);
}

export function mount(host,opts={}) {
  const draft=opts.draft||{};
  // In the teaching example the colors change while the runway stays the same.
  const compare=opts.teaching && opts.mode==="learn";
  let {mode=opts.mode||"learn", group=opts.initial?.group??(compare?"same":"all"),
    current=opts.initial?.sign??(compare?"toff":"hold"),
    deck=[], choices=[], picked=null, older=false, revealed=false, right=0, count=0}=draft;
  const F=frame(host,{cls:"capin ctrl-top signs"});
  F.root.insertBefore(F.ctrl,F.stage);
  const select=h("select",{class:"hv-sel","aria-label":"Filter airport signs"},GROUPS.map(([v,label])=>h("option",{value:v},label)));
  select.value=group;
  chips(F.ctrl,[["learn","Learn"],["drill","Drill"]],mode,v=>{
    if (v===mode) return;
    mode=v;
    if (mode==="drill") deal();
    else draw();
  },{label:"Mode"});
  select.addEventListener("change",()=>{
    group=select.value;
    deck=[];
    if(mode==="drill") deal();
    else { current=pool()[0]; draw(); }
  });
  F.ctrl.append(select);
  const pool=()=>GROUPS.find(([key])=>key===group)[2];
  const wall=h("div",{class:"sg-wall"});
  const display=h("div",{class:"sg-large",tabindex:-1});
  const content=h("div",{class:"sg-details"});
  const status=h("div",{class:"sg-feedback",role:"status"});
  const next=h("button",{type:"button",class:"btn pri",onclick:()=>{
    deal();
    revealInPlace(display);
  }},"Next sign →");
  F.stage.append(wall,content);

  function deal(){
    if (!deck.length) {
      deck=shuffle(pool());
      if (choices.length&&deck.length>1&&deck.at(-1)===current) deck.unshift(deck.pop());
    }
    current=deck.pop();
    choices=shuffle([current,...foils(current)]);
    picked=null;
    revealed=false;
    draw();
  }
  function showDetails(){
    const sg=lookup(current);
    status.replaceChildren(h("div",{class:"label"},mode==="learn"?"Sign type":picked===current?"Correct":"Not quite"),
      h("h3",{},sg.kind),h("p",{},sg.mean),h("p",{},sg.act," ",h("span",{class:"src"},sg.src)));
    if(mode==="drill"&&picked&&picked!==current){
      const item=(name,id)=>h("div",{},h("span",{class:"label"},name),symbol(id));
      status.insertBefore(h("div",{class:"sg-compare"},item("Shown",current),item("You picked",picked)),status.children[1]);
    }
  }
  const marking=chips(h("div"),[["ladder","Ladder marking"],["lines","Older four lines"]],older?"lines":"ladder",v=>{
    older=v==="lines";
    display.firstChild.replaceWith(signScene(current,appearance[current],older));
  },{label:"Marking beside the sign"});
  function preview(){
    display.replaceChildren(signScene(current,appearance[current],older));
    if(current==="apch")display.append(marking.el);
    for (const b of wall.querySelectorAll("button")) b.setAttribute("aria-pressed",String(b.dataset.sign===current));
    showDetails();
  }
  function drill(){
    const prompt=h("h3",{},"What does this sign tell you?");
    const score=h("span",{class:"label"});
    const options=h("div",{class:"sg-choices",role:"group","aria-label":prompt.textContent});
    const update=()=>{
      score.textContent=count?right+" / "+count+" correct":"Sign drill";
      if (picked===null) return;
      for (const b of options.children) {
        b.setAttribute("aria-disabled","true");
        b.setAttribute("aria-pressed",String(picked===b.dataset.sign));
        b.classList.toggle("correct",b.dataset.sign===current);
      }
      showDetails();
      status.append(next);
    };
    for(const id of choices) options.append(h("button",{type:"button",class:"btn","data-sign":id,onclick:()=>{
      if(picked!==null)return;
      picked=id;
      count++;
      if(picked===current) right++;
      update();
      revealInPlace(status,{focus:null,preview:true});
    }},lookup(id).mean));
    status.replaceChildren();
    display.replaceChildren(signScene(current,appearance[current]));
    wall.replaceChildren(display);
    // In the sign drill, let the student read the sign before any
    // wording can give it away. Keep the same hand across a detour.
    content.replaceChildren(score,prompt);
    if (!opts.embedded && !revealed && picked===null) {
      const show=h("button",{type:"button",class:"btn sg-show"},"Show choices");
      show.onclick=()=>{
        revealed=true;
        show.replaceWith(options);
        revealInPlace(options,{focus:options.firstChild,keep:display});
      };
      content.append(show);
    } else content.append(options);
    content.append(status);
    update();
  }
  function draw(){
    F.root.classList.toggle("sg-drill",mode==="drill");
    F.root.classList.toggle("sg-filtered",mode==="learn"&&group!=="all");
    F.root.classList.toggle("sg-runway",mode==="learn"&&group==="same");
    if(mode==="drill") { drill(); return; }
    wall.replaceChildren(...pool().map(id=>h("button",{type:"button",class:"sg-btn","data-sign":id,
      "aria-label":appearance[id],onclick:()=>{
        current=id;
        preview();
        revealInPlace(status,{focus:null,preview:true});
      }},symbol(id))));
    content.replaceChildren(display,status);
    preview();
  }
  if(mode==="drill"&&!choices.length) {
    // The instructor asks about the black B flanked by two arrows. Deal
    // that junction once, then use the rest of the mixed deck as usual.
    if((opts.teaching || opts.initial?.sign==="dir") && group==="all" && !deck.length) {
      deck=shuffle(pool().filter(k=>k!=="dir"));
      deck.push("dir");
    }
    deal();
  } else draw();
  F.on(()=>Object.assign(draft,{mode,group,current,older,deck,choices,picked,revealed,right,count}));
  return F;
}
