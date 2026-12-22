// Exact, curated connections between the words a student looks up and a
// diagram they can manipulate. Nothing here opens a lesson or starts a check.
import { investigations } from "../../data/investigations.js?v=c7741bf882";
import { dictionary, findDefinition, spellingSuggestion } from "../core/dictionary.js?v=c7741bf882";
import { normalizeQuery } from "../core/course-search.js?v=c7741bf882";
import { openStudyDialog } from "./studyhelp.js?v=c7741bf882";
import { esc, h } from "../core/util.js?v=c7741bf882";

// A suggestion never changes the student's words without an explicit click.
export function spellingButton(input) {
  const term=spellingSuggestion(input.value.trim());
  if(!term)return;
  return h("button",{type:"button",class:"search-spelling",onclick(){
    input.value=term;
    input.dispatchEvent(new Event("input",{bubbles:true}));
    input.focus({preventScroll:true});
  }}, "Search for ",h("strong",{},"“"+term+"”"));
}

// A few diagrams belong directly to a lesson, without a Flight Lab test.
const lessonDemos={
  arm:{kind:"arm",page:"gl5/terms",lesson:"gl5/terms",name:"Weight, arm and moment",group:"air"},
  tread:{kind:"wheel",page:"gl1/walk",lesson:"gl1/walk/view/2/cords",teach:"gl1/walk/2",name:"Checking the whole tire"},
  disc:{kind:"wheel",page:"gl1/subs",lesson:"gl1/subs",teach:"gl1/subs/1/wheel",name:"Inside the main wheel"},
  leak:{kind:"wheel",page:"fl1/pre",lesson:"fl1/pre/view/1/gear",teach:"fl1/pre",name:"Checking the brake line"},
  nose:{kind:"nose",page:"gl2/airframe",lesson:"gl2/airframe/view/2",teach:"gl2/airframe/2",name:"172S nose gear"}
};
const entries=[
  ["tread","Turn the tire to see what the pavement hides","tire|tires|tyre|tyres|tread|tire cords|cords|tire inspection|inspect the tires|tread inspection|tire wear|tire damage|hidden tread|contact patch|flat spot|wheel pants"],
  ["disc","Turn the wheel and follow the brake disc","wheel|wheels|main gear|main wheel|main wheels|landing gear|brakes|brake|toe brakes|disc brake|disk brake|hydraulic brakes|rotor|caliper|brake pads|brake disc|brake disk"],
  ["leak","Compare a dry fitting with a leaking one","brake line|hydraulic fluid|brake fluid|brake fluid leak|wet caliper|brake leak|leaking brake|brake leaks|leaking brake line"],
  ["nose","See why the links fold over a bump","nose gear|nosewheel|shock strut|torque link|oleo strut|nosewheel motion","bump"],
  ["nose","Follow a pedal input to the nosewheel","nosewheel steering|nose wheel steering|steering bungee|nose gear steering|bungee","steer"],
  ["nose","See how the damper resists a shaking nosewheel","shimmy|shimmy damper|nosewheel shaking|nosewheel shake|nose wheel shake","shimmy"],
  ["arm","Move a bag and watch the moment change","moment|moments|moment arm|weight times arm|weight and balance|w and b|weight balance|weight distribution|balance arm|datum|arm|reference datum|weight and balance moment|moment in weight and balance|cg shift|weight shift|moving baggage|shift weight|center of gravity|cg"],
  ["moment","Burn fuel and follow the center of gravity","fuel burn|cg limits|aft cg|forward cg|cg envelope|center of gravity limits|aft center of gravity|forward center of gravity|cg calculation"],
  ["aileron","Turn the yoke and check both ailerons","aileron|ailerons|flight control check|free and correct|reversed controls|control check"],
  ["angle","Compare the nose with the flight path","angle of attack|aoa|flight path angle|pitch attitude|critical angle of attack"],
  ["keel","Change the sideslip and watch the roll","keel effect|keel|lateral stability|roll stability"],
  ["power","Compare best glide with minimum sink","best glide|minimum sink|power required|region of reversed command|reversed command|behind the power curve|back side of the power curve|drag curve"],
  ["gradient","Change the climb and check the ridge","climb gradient|climb rate|rate of climb|angle of climb|obstacle clearance|climb performance"],
  ["glide","See which landing area is within reach","glide range|gliding distance|glide distance|glide ratio|gliding range|engine out glide"],
  ["cover","Change cloud cover and find the ceiling","cloud cover|sky cover|cloudcover|ceiling|cloud ceiling|cloud height|cloud coverage|cloud amount|sky coverage|sky condition|cloud layers|cloud codes|ceiling height|cloud cover codes|metar clouds|metar cloud cover|cloud cover metar|few|sct|bkn|ovc|broken|scattered|overcast|broken clouds|scattered clouds|oktas|eighths"],
  ["barb","Decode the flags and feathers","wind barb|wind barbs|wind direction|wind speed|wind symbols|wind flag|wind feathers"],
  ["mass","Move an air mass over a new surface","air mass|air masses|air mass modification|airmass"],
  ["freezing","Follow a drop through the freezing level","freezing rain|ice pellets|sleet|freezing level|warm nose|precipitation types"],
  ["beam","See what lies below a radar beam","weather radar|radar beam|beam overshoot|radar coverage|nexrad|radar limitations|radar beam height"],
  ["timing","Move the clock through a forecast","taf|terminal aerodrome forecast|tempo|taf groups|taf time|taf validity|taf forecast"],
  ["margin","Check the space below the clouds","cloud clearance|cloud clearances|cloud separation|vfr cloud clearance|vfr minimums|vfr weather minimums|weather minimums"],
  ["available","Start at an intersection and check the distance","intersection departure|intersection takeoff|runway available|takeoff run available|shortened runway"],
  ["closure","Check a closure across midnight","runway closure|notam|notams|notice to airmen|notice to air missions|notam time|closed runway"],
  ["directive","Check when an inspection comes due","airworthiness directive|airworthiness directives|recurring ad|recurring airworthiness directive|ad compliance"],
  ["logbook","Find the missing maintenance entry","maintenance records|maintenance entry|maintenance log|maintenance logbook|preventive maintenance|maintenance record"],
  ["taxi","Read a clearance at the hold line","runway incursion|hold short|holding position|hold short line|hold line|runway crossing|runway holding position markings|taxi clearance"],
  ["chain","See where you can break the chain","error chain|accident chain|poor judgment chain|hazardous chain of events|risk management|get there itis|external pressures"],
  ["escape","Count the cost of a late decision","engine failure after takeoff|engine failure on takeoff|engine out after takeoff|power loss after takeoff|turnback|impossible turn"],
  ["fix","Check two screens against the ground","gps|gps failure|gps error|pilotage|gps position|gps interference|gps integrity|gps spoofing|independent source|gps outage"],
  ["static","Block the static port and compare instruments","blocked static port|static port|static blockage|static system|pitot static system|static pressure"],
  ["modes","Compare armed and active guidance","automation|automation bias|automation management|mode awareness|autopilot|autopilot modes|armed mode|active mode|flight mode annunciator"],
  ["avoid","Compare your route with a restriction","tfr|temporary flight restriction|temporary flight restrictions|flight restriction|restriction times"],
  ["radial","Set a course and read the radial","vor|vor navigation|radial|vor radial|vor radials|to from|vor indicator|omni bearing selector"],
  ["horizon","See what happens when lights tilt","false horizon|night illusions|night illusion|visual illusion|tilted horizon|false horizon illusion|spatial disorientation"],
  ["fuel","Work out what fuel will be left","fuel reserve|fuel reserves|vfr fuel reserves|fuel endurance|fuel planning|fuel remaining|diversion fuel|recalculate fuel"]
];
const topics=new Map();
for(const [id,prompt,names,mode] of entries) {
  const entry={...(lessonDemos[id]||investigations[id]),id,prompt,mode};
  const title=normalizeQuery(entry.name);
  if(!topics.has(title))topics.set(title,entry);
  for (const name of names.split("|")) topics.set(normalizeQuery(name),entry);
}
export function illustration(raw,allowed) {
  const q=normalizeQuery(raw);
  const match=topics.get(q)||topics.get(normalizeQuery(dictionary.get(findDefinition(q))?.term||""));
  if(!match)return;
  return !allowed||allowed.includes(match.page.split("/")[0])?match:undefined;
}

const symbol=`<svg aria-hidden="true" viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
  <path d="M5 11h14m9 0h5M5 19h4m10 0h14M5 27h10m10 0h8"/>
  <g fill="#2d261b"><circle cx="23.5" cy="11" r="3.6"/><circle cx="14" cy="19" r="3.6"/><circle cx="20" cy="27" r="3.6"/></g>
</svg>`;
export function exampleButton(match) {
  return match?`<button type="button" class="concept-show" aria-haspopup="dialog">${symbol}
    <span><span class="label">Interactive example</span>${esc(match.prompt)}</span>
    <span aria-hidden="true">↗</span></button>`:"";
}

// Reuse the lesson figure, but never overwrite a reading bookmark, test a
// skill, or keep a resize observer alive when a student closes the dialog.
export function showExample(host,trigger,match,existing) {
  const dialog=existing||openStudyDialog(host,trigger,match.name,"");
  dialog.classList.add("concept-dialog");
  const body=dialog.querySelector(".study-body");
  const next=match.teach?`<a class="btn pri" href="#/teach/${match.teach}">Check yourself</a>`:
    match.kind?"":`<a class="btn pri" href="#/flight/checks/${match.id}">Try a question</a>`;
  body.innerHTML=`<div class="concept-demo" aria-busy="true" data-viz="${match.kind||"experiment"}">
    <p role="status">Opening diagram…</p></div>
    <div class="concept-foot"><a class="btn arrow" href="#/lesson/${match.lesson}">Open lesson</a>
    ${next}</div>`;
  dialog.querySelector("h2").textContent=match.name;
  dialog.querySelector(".study-head button").focus({preventScroll:true});
  dialog.scrollTop=0;
  const demo=body.querySelector(".concept-demo");
  let view;
  const stop=()=>{view?.destroy?.();view=null;};
  dialog.addEventListener("close",stop,{once:true});
  // A hash change can remove the dialog without firing a close event.
  const onLeave=()=>{ if(!dialog.isConnected||!dialog.open)stop(); };
  const watch=new MutationObserver(()=>{onLeave();if(!dialog.isConnected)watch.disconnect();});
  watch.observe(host,{childList:true});
  dialog.addEventListener("close",()=>watch.disconnect(),{once:true});
  async function draw(){
    try{
      const mod=match.kind==="arm"?await import("../viz/arm.js?v=c7741bf882"):
        match.kind==="wheel"?await import("../viz/wheel-probe.js?v=c7741bf882"):
        match.kind==="nose"?await import("../viz/nose-gear.js?v=c7741bf882"):
        await import("../viz/experiment.js?v=c7741bf882");
      if(!dialog.isConnected||!dialog.open)return;
      demo.replaceChildren();
      view=await mod.mount(demo,{id:match.id,exploreOnly:true,draft:{mode:match.mode}});
      onLeave();
    }catch{
      if(!dialog.isConnected)return;
      demo.innerHTML='<p role="status">The diagram couldn’t open. You can still read the lesson.</p><button class="btn" type="button">Try again</button>';
      demo.querySelector("button").onclick=draw;
    }finally{demo.removeAttribute("aria-busy");}
  }
  draw();
}
