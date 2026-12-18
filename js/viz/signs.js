// Airport signs (AIM 2-3-7 to 2-3-13; AC 150/5340-18H). Learn: tap a sign for what it means and what you do.
// Drill: a random sign, pick its meaning. Real sign colors are used here because the color IS the message.
import { frame, chips } from "./base.js?v=b94f0f3eeb";
import { revealInPlace } from "./reveal-in-place.js?v=b94f0f3eeb";
import { h, shuffle } from "../core/util.js?v=b94f0f3eeb";
const R = "sg-red", K = "sg-loc", Yl = "sg-dir", B = "sg-dist";
const HOLD4 = `<svg viewBox="0 0 40 30" class="sg-g"><path d="M2,6H38M2,12H38" stroke="currentColor" stroke-width="2.4" stroke-dasharray="5 3"/><path d="M2,18H38M2,24H38" stroke="currentColor" stroke-width="2.4"/></svg>`;
const LADDER = `<svg viewBox="0 0 40 30" class="sg-g"><path d="M2,9H38M2,21H38" stroke="currentColor" stroke-width="2.4"/><path d="M6,9V21M10,9V21M18,9V21M22,9V21M30,9V21M34,9V21" stroke="currentColor" stroke-width="2"/></svg>`;
export const SIGNS = [
  { id: "hold", cls: R, html: "15-33", kind: "Mandatory · runway holding position", mean: "Hold point for Runway 15-33. The threshold for 15 is to the left, 33 to the right.", act: "With a tower operating, hold short until ATC clears you to cross or enter. Without a tower, check the runway and both approaches before entering.", src: "AIM 2-3-8" },
  { id: "toff", cls: R, html: "33", kind: "Mandatory · holding position at the runway's beginning", mean: "Holding position at the beginning of Runway 33.", act: "Hold short until cleared onto the runway by the tower. At a nontowered airport, check the runway and approaches and announce your intentions on CTAF.", src: "AIM 2-3-8" },
  { id: "apch", cls: R, html: "15-APCH", kind: "Mandatory · approach area holding position", mean: "This is the holding position for the Runway 15 approach area.", act: "When ATC says to hold short of the runway 15 approach area, stop so no part of the airplane extends past the marking.", src: "AIM 2-3-8" },
  { id: "ils", cls: R, html: "ILS", kind: "Mandatory · ILS critical area holding position", mean: "Holding position for the ILS critical area.", act: "If ATC instructs you to hold short of the ILS critical area, stop here and wait for clearance.", src: "AIM 2-3-5, 2-3-8" },
  { id: "noent", cls: R + " sg-noentry", html: `<svg viewBox="0 0 40 40" class="sg-ne"><circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M9,20H31" stroke="currentColor" stroke-width="5"/></svg>`, kind: "Mandatory · no entry", mean: "Aircraft must not enter this area.", act: "Do not enter. Stop and get directions.", src: "AIM 2-3-8" },
  { id: "tloc", cls: K, html: "B", kind: "Location · taxiway", mean: "You are on taxiway B.", act: "Confirm you are where your clearance or plan says you should be.", src: "AIM 2-3-9" },
  { id: "rloc", cls: K, html: "22", kind: "Location · runway", mean: "You are on runway 22.", act: "Cross-check with your heading indicator and compass that this is the runway you meant.", src: "AIM 2-3-9" },
  { id: "rbound", cls: Yl, html: HOLD4, kind: "Location · runway boundary", mean: "This sign faces the runway as you exit and marks the edge of its protected area.", act: "Taxi until the whole airplane is past it. Then you are clear of the runway.", src: "AIM 2-3-9" },
  { id: "ibound", cls: Yl, html: LADDER, kind: "Location · ILS critical area boundary", mean: "Seen as you leave the ILS critical area.", act: "Taxi until the whole airplane is past it. Then you are clear of the ILS critical area.", src: "AIM 2-3-9" },
  { id: "dir", cls: "sg-array", html: `<span class="sg-dir">&#8598;&nbsp;A</span><span class="sg-loc">B</span><span class="sg-dir">C&nbsp;&#8594;</span>`, kind: "Direction, with a location sign", mean: "You’re on B. Taxiway A branches left and C branches right.", act: "Match the arrows to your cleared route. Left turns are shown to the left of the location sign.", src: "AIM 2-3-10" },
  { id: "dest", cls: Yl, html: "FUEL&nbsp;&#8594;", kind: "Destination", mean: "The taxi route to the fuel area is to the right.", act: "Use the arrow to check the route against your taxi instructions.", src: "AIM 2-3-11" },
  { id: "dest2", cls: Yl, html: "&#8592;&nbsp;22&#8226;27", kind: "Destination · outbound", mean: "Runways 22 and 27 share a common taxi route to the left (the dot joins them).", act: "Check the route against your clearance before turning. Confirm which runway is yours.", src: "AIM 2-3-11" },
  { id: "info", cls: Yl, html: "CTAF&nbsp;122.8", kind: "Information (example)", mean: "This gives the airport’s common traffic advisory frequency.", act: "Compare it with the frequency you have set for this airport.", src: "AIM 2-3-12" },
  { id: "dist", cls: B, html: "3", kind: "Runway distance remaining", mean: "3,000 feet of runway remain.", act: "Read the white numeral in thousands of feet of landing runway remaining.", src: "AIM 2-3-13" },
];
const GROUPS = [
  ["all","All signs",SIGNS.map(s=>s.id)],
  ["mand","Mandatory",["hold","toff","apch","ils","noent"]],
  ["loc","Location & boundaries",["tloc","rloc","rbound","ibound"]],
  ["dir","Direction & destination",["dir","dest","dest2"]],
  ["info","Information & distance",["info","dist"]]
];
// Describe what is visible even when a learner cannot see the graphic.
// The drill needs to leave the interpretation to the student.
const appearance = {
  hold:"White 15-33 on red",toff:"White 33 on red",apch:"White 15-APCH on red",ils:"White ILS on red",
  noent:"White circle with a horizontal bar on red",tloc:"Yellow B on black",rloc:"Yellow 22 on black",
  rbound:"Two dashed rows over two solid lines on yellow",ibound:"A black ladder pattern on yellow",
  dir:"Yellow left arrow A, black center panel B, yellow C right arrow",dest:"FUEL and a right arrow on yellow",
  dest2:"Left arrow and 22 dot 27 on yellow",info:"CTAF 122.8 on yellow",dist:"White 3 on black"
};
const lookup = id => SIGNS.find(s=>s.id===id);
function symbol(id) {
  const entry=lookup(id);
  const sign=h("span",{class:"sg "+entry.cls,role:"img","aria-label":appearance[id]});
  sign.innerHTML=entry.html;
  return sign;
}

export function mount(host,opts={}) {
  const draft=opts.draft||{};
  let {mode=opts.mode||"learn", group="all", current="hold", deck=[], choices=[], picked=null, right=0, count=0}=draft;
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
      if (deck.length>1&&deck.at(-1)===current) deck.unshift(deck.pop());
    }
    current=deck.pop();
    choices=shuffle([current,...shuffle(SIGNS.map(s=>s.id).filter(id=>id!==current)).slice(0,3)]);
    picked=null;
    draw();
  }
  function showDetails(){
    const sg=lookup(current);
    status.replaceChildren(h("div",{class:"label"},mode==="learn"?"Sign type":picked===current?"Correct":"Not quite"),
      h("h3",{},sg.kind),h("p",{},sg.mean),h("p",{},sg.act," ",h("span",{class:"src"},sg.src)));
  }
  function preview(){
    const sign=symbol(current);
    display.replaceChildren(sign);
    display.setAttribute("aria-label",appearance[current]);
    for (const b of wall.querySelectorAll("button")) b.setAttribute("aria-pressed",String(b.dataset.sign===current));
    showDetails();
  }
  function drill(){
    const prompt=h("h3",{},"What does this sign mean?");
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
    display.replaceChildren(symbol(current));
    display.setAttribute("aria-label",appearance[current]);
    wall.replaceChildren(display);
    content.replaceChildren(score,prompt,options,status);
    update();
  }
  function draw(){
    F.root.classList.toggle("sg-drill",mode==="drill");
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
  if(mode==="drill"&&!choices.length) deal(); else draw();
  F.on(()=>Object.assign(draft,{mode,group,current,deck,choices,picked,right,count}));
  return F;
}
