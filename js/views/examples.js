// Exact, curated connections between the words a student looks up and a
// diagram they can manipulate. Nothing here opens a lesson or starts a check.
import { investigations } from "../../data/investigations.js?v=ca0d48736e";
import { dictionary, findDefinition, spellingSuggestion, normalizeQuery } from "../core/dictionary.js?v=ca0d48736e";
import { openStudyDialog } from "./studyhelp.js?v=ca0d48736e";
import { diagramFailure } from "../viz/index.js?v=ca0d48736e";
import { esc, h, loadPart } from "../core/util.js?v=ca0d48736e";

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
const lessonFigure=(page,viz,name)=>({kind:"lesson",page,lesson:page,teach:page,viz,name});
const lessonDemos={
  arm:{kind:"arm",page:"gl5/terms",lesson:"gl5/terms",name:"Weight, arm and moment",group:"air"},
  tread:{kind:"wheel",page:"gl1/walk",lesson:"gl1/walk/view/2/cords",teach:"gl1/walk/2",name:"Checking the whole tire"},
  disc:{kind:"wheel",page:"gl1/subs",lesson:"gl1/subs",teach:"gl1/subs/1/wheel",name:"Inside the main wheel"},
  leak:{kind:"wheel",page:"fl1/pre",lesson:"fl1/pre/view/1/gear",teach:"fl1/pre",name:"Checking the brake line"},
  nose:{kind:"nose",page:"gl2/airframe",lesson:"gl2/airframe/view/2",teach:"gl2/airframe/2",name:"172S nose gear"},
  runway:lessonFigure("ap1/num","compass","Runway numbers"),
  parallels:lessonFigure("ap1/par","compass","Parallel runways"),
  paint:lessonFigure("ap2/types","rwymarks","Reading the pavement"),
  threshold:lessonFigure("ap2/disp","rwymarks","Displaced threshold"),
  taxiway:lessonFigure("ap3/twy","holdmarks","Where can you turn?"),
  departure:lessonFigure("fl8/normal","fieldprof","Takeoff and climb"),
  arrival:lessonFigure("fl8/stab","fieldprof","Aiming point and touchdown"),
  short:lessonFigure("fl8/short","fieldprof","Short-field technique"),
  soft:lessonFigure("fl8/soft","fieldprof","Soft-field technique")
};
function selectedFigure(viz,mode,technique){
  if(viz==="compass")return mode==="1"?lessonDemos.runway:lessonDemos.parallels;
  if(viz==="rwymarks")return mode==="disp"?lessonDemos.threshold:lessonDemos.paint;
  if(viz==="fieldprof"){
    if(technique==="short"||technique==="soft")return lessonDemos[technique];
    return mode==="ld"?lessonDemos.arrival:lessonDemos.departure;
  }
}
const entries=[
  ["tread","Turn the tire to see what the pavement hides","tire|tires|tyre|tyres|tread|tire cords|cords|tire inspection|inspect the tires|tread inspection|tire wear|tire damage|hidden tread|contact patch|flat spot|wheel pants"],
  ["disc","Turn the wheel and follow the brake disc","wheel|wheels|main gear|main wheel|main wheels|landing gear|brakes|brake|toe brakes|disc brake|disk brake|hydraulic brakes|rotor|caliper|brake pads|brake disc|brake disk"],
  ["leak","Compare a dry fitting with a leaking one","brake line|hydraulic fluid|brake fluid|brake fluid leak|wet caliper|brake leak|leaking brake|brake leaks|leaking brake line"],
  ["nose","See why the links fold over a bump","nose gear|nosewheel|shock strut|torque link|oleo strut|nosewheel motion",{mode:"bump"}],
  ["nose","Follow a pedal input to the nosewheel","nosewheel steering|nose wheel steering|steering bungee|nose gear steering|bungee",{mode:"steer"}],
  ["nose","See how the damper resists a shaking nosewheel","shimmy|shimmy damper|nosewheel shaking|nosewheel shake|nose wheel shake",{mode:"shimmy"}],
  ["runway","Turn the runway and read both ends","runway|runways|runway heading|runway number|runway numbers|runway ends|reciprocal runway|reciprocal runway number",{hdg:273}],
  ["parallels","See which runway becomes the left one","parallel runways|parallel runway|runway letters|parallel runway numbers|runway left and right",{hdg:360,map:"lr"}],
  ["paint","Compare visual and instrument runway markings","runway markings|runway centerline|runway painting|runway stripes|runway types",{type:"visual"}],
  ["threshold","Find where the landing area begins","threshold|displaced threshold|runway threshold|runway arrows",{type:"disp"}],
  ["taxiway","Compare solid and dashed taxiway edges","taxiway|taxiways|taxiway edge|taxiway edge markings|taxiway lines|taxiway markings",{start:"edged"}],
  ["departure","Watch the nosewheel lift before the mains","takeoff|take off|normal takeoff|takeoff roll|liftoff",{phase:"to"}],
  ["departure","See what changes before liftoff","rotation|takeoff rotation|rotate",{phase:"to",startStep:1}],
  ["arrival","Compare the aiming point with touchdown","landing|normal landing|stabilized approach|normal approach|landing profile|aiming point",{phase:"ld"}],
  ["arrival","Watch the wheels through the roundout","roundout|flare|landing flare|touchdown",{phase:"ld",startStep:2}],
  ["short","Compare obstacle clearance and climb","short field|short field technique|short field takeoff",{phase:"to",tech:"short"}],
  ["short","Follow the path over the obstacle","short field landing|short field approach",{phase:"ld",tech:"short"}],
  ["soft","Watch the wheels leave the surface","soft field|soft field technique|soft field takeoff",{phase:"to",tech:"soft"}],
  ["soft","Follow the nosewheel through touchdown","soft field landing|soft field approach",{phase:"ld",tech:"soft"}],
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
for(const [id,prompt,names,opts] of entries) {
  const entry={...(lessonDemos[id]||investigations[id]),id,prompt,opts};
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
export function showExample(host,trigger,match,existing,embedded=false) {
  const dialog=existing||openStudyDialog(host,trigger,match.name,"");
  dialog.classList.add("concept-dialog");
  const body=dialog.querySelector(".study-body");
  const next=match.teach?`<a class="btn pri" href="/teach/${match.teach}">Check yourself</a>`:
    match.kind?"":`<a class="btn pri" href="/flight/checks/${match.id}">Try a question</a>`;
  body.innerHTML=`<div class="concept-demo" aria-busy="true" data-viz="${match.kind||"experiment"}">
    <p role="status">Opening diagram…</p></div>`;
  const foot=h("div",{class:"concept-foot"});
  if(embedded) foot.append(h("button",{type:"button",class:"btn",onclick:()=>dialog.close()},"Back to search"));
  else foot.innerHTML=`<a class="btn arrow" href="/lesson/${match.lesson}">Open lesson</a>${next}`;
  dialog.append(foot);
  dialog.querySelector("h2").textContent=match.name;
  dialog.querySelector(".study-head button").focus({preventScroll:true});
  dialog.scrollTop=0;
  const demo=body.querySelector(".concept-demo");
  let view, failed=false;
  const stop=()=>{view?.destroy?.();view=null;};
  dialog.addEventListener("close",stop,{once:true});
  // Navigation can remove the dialog without firing a close event.
  const onLeave=()=>{ if(!dialog.isConnected||!dialog.open)stop(); };
  const watch=new MutationObserver(()=>{onLeave();if(!dialog.isConnected)watch.disconnect();});
  watch.observe(host,{childList:true});
  dialog.addEventListener("close",()=>watch.disconnect(),{once:true});
  async function draw(){
    demo.setAttribute("aria-busy","true");
    if(failed)demo.replaceChildren(h("p",{role:"status"},"Opening diagram…"));
    try{
      // Only local, curated records supply a module name. Match the
      // lesson's layout and discard its state when the example closes.
      const type=match.kind==="lesson"?match.viz:
        match.kind==="arm"?"arm":match.kind==="wheel"?"wheel-probe":
        match.kind==="nose"?"nose-gear":"experiment";
      const mod=await loadPart(import.meta.url,`../viz/${type}.js?v=ca0d48736e`);
      if(!dialog.isConnected||!dialog.open)return;
      demo.replaceChildren();
      if(match.kind==="lesson"){
        demo.classList.add("lab-practice");
        const panel=h("div",{class:"page-visual","data-viz":type});
        demo.append(panel);
        // The student may go from a normal landing to a soft-field
        // takeoff. Both exits should follow the operation now in view.
        const onConfig=(mode,tech)=>{
          const active=selectedFigure(match.viz,mode,tech);
          if(!active)return;
          dialog.querySelector("h2").textContent=active.name;
          if(embedded)return;
          foot.querySelector("a").href="/lesson/"+active.lesson;
          foot.querySelector(".pri").href="/teach/"+active.teach;
        };
        view=await mod.mount(panel,{...match.opts,onConfig,embedded});
      }else view=await mod.mount(demo,{id:match.id,exploreOnly:true,draft:{...match.opts}});
      onLeave();
    }catch{
      if(!dialog.isConnected||!dialog.open)return;
      const retry=h("button",{class:"btn",type:"button",onclick:draw},"Try again");
      diagramFailure(demo,retry,failed&&!embedded,"The diagram couldn’t open. You can still read the lesson.");
      if(failed)retry.focus({preventScroll:true});
      failed=true;
    }finally{demo.removeAttribute("aria-busy");}
  }
  draw();
}
