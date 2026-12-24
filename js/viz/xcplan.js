// One fictional day VFR trip, then two independent outcomes. A shared plan
// supplies the map vectors, log, fuel ledger, timing and debrief.
import {h,s} from "../core/util.js?v=1b8537ec57";
import {bearing,windTriangle} from "./wind-math.js?v=1b8537ec57";
import {xcArt} from "./xc-art.js?v=1b8537ec57";

const clock=m=>String(Math.floor(m/60)).padStart(2,"0")+String(m%60).padStart(2,"0")+"Z";
const duration=seconds=>Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
const leg=(fix,nm,gs)=>({fix,nm,ete:duration(Math.round(3600*nm/gs)),gal:(nm*8.5/gs).toFixed(1)});
export function tripPlan(){
  const air=windTriangle(72,300,15,110),time=86/air.gs,cruiseGal=time*8.5;
  const legs=[["Long Lake",18],["Fenwick¹",23],["BRM",22],["KXBV",23]];
  const actual=18*60/10,remaining=68/actual;
  return {...air,cruiseGal,arrival:40-3-cruiseGal,eta:clock(1030+Math.round(60*time)),
    delayed:clock(1210+Math.round(60*time)),actual,updated:clock(1040+Math.round(60*remaining)),
    updatedGal:remaining*8.5,log:[...legs.map(([fix,nm])=>leg(fix,nm,air.gs)),leg("Total",86,air.gs)]};
}
const trip=tripPlan();
const stages=[
  {key:"route",name:"Route & altitude",alt:"North up. Long Lake, the point abeam Fenwick and BRM are the three checkpoints on the 86 NM leg.",
    data:["Ashford to Bramble Valley · 86 NM","True course 072° · Variation 8° W","Terrain under the route tops out at 2,400 ft MSL. A nearby obstruction reaches 3,900 ft MSL."],
    ask:"Which level VFR cruise altitude fits the magnetic course and keeps you more than 3,000 ft above the terrain?",
    options:["4,500 ft MSL","5,500 ft MSL","6,000 ft MSL"],answer:1,
    trap:["4,500 ft leaves just 2,100 ft over the high ground.","","The eastbound VFR series includes a 500 ft offset."],
    why:"Add 8° west to 072° true for 080° magnetic. In level VFR cruise here, use odd thousands plus 500 unless ATC authorizes otherwise. At 5,500 you have 3,100 ft over the highest terrain and 1,600 ft over the nearby obstruction. Check clouds and airspace too.",
    ref:"14 CFR 91.159"},
  {key:"wx",name:"Forecast",alt:"Bramble Valley. Scattered clouds in the first group give way to thunderstorm conditions in the next.",
    data:["You plan to leave at 1700Z on the 24th. Start with an arrival near 1800Z.",
      "TAF KXBV 241130Z 2412/2512 30010KT P6SM SCT050 FM242100 27015G25KT 5SM -TSRA BKN040CB"],
    ask:"Which wind and sky are forecast at your original arrival time?",
    options:["270° at 15 gusting 25, broken at 4,000 ft","300° at 10, overcast at 500 ft","300° at 10, scattered at 5,000 ft"],answer:2,
    trap:["That change starts in the 2100Z group.","SCT means scattered. The three digits count hundreds of feet.",""],
    why:"1800Z falls in the first group. SCT050 puts the scattered layer at 5,000 ft above the airport. FM242100 starts the thunderstorm forecast at 2100Z on the 24th. Check the whole route and updated observations before committing.",
    ref:"AIM 7-1 · FAA Aviation Weather Handbook"},
  {key:"wb",name:"Loading",alt:"Arms run aft from the datum. Seats are forward of fuel. Baggage has the longest arm.",
    data:["Weight in lb × arm in inches","Empty 1,680 × 39.8  ·  Front seats 340 × 37","Fuel 240 × 48  ·  Bags 40 × 95","Limit 2,550 lb · CG range here 35–47.3 in"],
    ask:"What weight and center of gravity do you take to the performance chart?",
    options:["2,300 lb at 41.2 in","2,300 lb at 39.8 in","2,060 lb at 40.4 in"],answer:0,
    trap:["","39.8 in is the empty airplane’s balance point.","You left out the usable fuel."],
    why:"Add the four moments to get 94,764 lb-in. Divide by 2,300 lb for a CG of 41.2 in. Both values fit. Fuel is aft of that CG, so burning it shifts the CG forward. Check the landing point against the envelope as well.",
    ref:"PHAK 10"},
  {key:"perf",name:"Takeoff",alt:"Takeoff profile with distances along the runway to liftoff and to 50 ft. Vertical scale enlarged.",
    data:["Ashford · Elevation 2,400 ft · Runway 27","METAR KXAF 241653Z 31008KT 10SM SCT060 25/08 A2982","Dry, level pavement · 4,200 ft available","At 2,300 lb, the example chart gives 1,250 ft of roll and 2,250 ft over 50 ft."],
    ask:"Roughly what density altitude and distance to clear 50 ft should go in the plan?",
    options:["2,500 ft DA · 2,250 ft","4,300 ft DA · 2,250 ft","4,300 ft DA · 1,250 ft"],answer:1,
    trap:["2,500 ft is the pressure altitude. Check the temperature as well.","","At 1,250 ft the wheels are just leaving the surface."],
    why:"29.82 adds about 100 ft to field elevation. Standard temperature at 2,500 ft is about 10 °C. Add about 120 ft for each of the 15 extra degrees. The sample 50 ft distance leaves 1,950 ft of pavement beyond it. Check actual obstacles, climb performance and your own margin.",
    ref:"PHAK 11 · 14 CFR 91.103"},
  {key:"log",name:"Wind & nav log",alt:"The true airspeed arrow plus the wind arrow gives the ground track. The wind blows from the left rear.",
    data:["Take off at 1700Z. Climb locally and cross Ashford at 1710Z, level at 5,500 ft.","True course 072° · TAS 110 kt","Use the 6,000 ft wind estimate of 300° true at 15 kt. Variation 8° W."],
    ask:"What true heading and groundspeed do you expect on the timed leg?",
    options:["078° true · 99 kt","074° true · 119 kt","066° true · 119 kt"],answer:2,
    trap:["The wind comes from behind your left wing. It helps your groundspeed.","074° is the corrected magnetic heading. The wind calculation uses true north.",""],
    why:`A 10 kt tailwind helps. An 11 kt crosswind from the left calls for nearly 6° of left correction. Fly ${bearing(trip.heading)} true, or ${bearing(trip.heading+8)} magnetic before compass deviation. At about ${Math.round(trip.gs)} kt you reach the destination fix near ${trip.eta}. Allow more time to land.`,
    ref:"PHAK 16"},
  {key:"fuel",name:"Fuel margin",alt:"The trip burn and the minimum reserve are marked separately against the usable fuel on board.",
    data:["Day VFR · 40 gal usable at takeoff","Local climb 1.5 gal · Cruise 6.1 gal","Arrival 1.5 gal · Normal cruise 8.5 gal/h"],
    ask:"How much fuel do you expect on landing, and how much of that covers the day VFR planning minimum after the destination?",
    options:["30.9 gal left · 4.25 gal reserve","26.6 gal left · 4.25 gal reserve","30.9 gal left · 8.50 gal reserve"],answer:0,
    trap:["","The reserve stays in the tanks if the flight goes as planned.","An hour can be a good personal minimum. The question asks for the regulation."],
    why:`Subtract the three burns from 40 for ${trip.arrival.toFixed(1)} gal on landing. Before starting, allow for wind and forecast weather, the trip to the first intended landing and at least another 30 minutes at normal cruise by day. That last part takes 4.25 gal. Budget separately for diversions and delays.`,
    ref:"14 CFR 91.151(a) · PHAK 16"},
  {key:"air",name:"Fenwick shelf",alt:"At closest approach you stay seven miles from Fenwick’s airport and 1,400 feet above the Class C shelf.",
    data:["41 NM along the route, pass 7 NM abeam Fenwick at 5,500 ft MSL.","Class C outer shelf · 2,500–4,100 ft MSL","Ordinary powered trainer in the U.S. No special authorizations."],
    ask:"You stay above the shelf within its footprint. What normally applies here?",
    options:["Two-way contact is required to overfly","Only a radio is required above the shelf","Altitude-reporting transponder and ADS-B Out"],answer:2,
    trap:["The radio entry rule applies before entering Class C. You stay clear.","Equipment rules also cover the air directly over Class C.",""],
    why:"You stay above Class C, so that overflight alone doesn’t require an entry call. The equipment rules extend above the ceiling within the lateral boundaries up to 10,000 ft MSL. Request flight following when available. Establish two-way communications before descending into Class C.",
    ref:"14 CFR 91.130, 91.215, 91.225"},
  {key:"notice",name:"Runway closure",alt:"Magnetic north up. Yellow X marks close the east-west runway. Runway 33 points northwest.",
    data:["KXBV notice · Runway 09/27 closed 1600–2000Z. Runway 15/33 remains open.","ETA "+trip.eta+" · Forecast 300° true at 10 kt","8° W variation · Runway 33 heads 330° magnetic. Available 3,100 ft. Sample landing distance over 50 ft is 1,350 ft."],
    ask:"If the wind holds, which runway would you brief for a headwind?",
    options:["27 with about 8 kt of headwind","33 with about 9 kt of headwind","15 with about 9 kt of headwind"],answer:1,
    trap:["Runway 27 is closed at the original ETA.","","Runway 15 would give you a tailwind."],
    why:"300° true becomes 308° magnetic. For Runway 33 the wind is 22° from the left, about 9 kt headwind and 4 kt crosswind. Recheck the current wind, traffic pattern, notices, landing distance and exit. Keep a suitable diversion airport within reach.",
    ref:"PHAK 11, 14, 16 · 14 CFR 91.103"},
  {key:"go",name:"Delayed departure",alt:"The revised arrival occurs only a few minutes before the forecast shift. The time line ends at 2100Z.",
    data:["A maintenance delay costs three hours. The airplane is ready at 2000Z.","The latest briefing still puts thunderstorms at KXBV from 2100Z. No safe route around them has been confirmed.","New ETA at the fix "+trip.delayed+" · Landing still to come"],
    ask:"Your passenger points out that you can still arrive before 2100Z. What do you do?",
    options:["Stay on the ground and replan","Go now and make a straight-in landing","Pick a gap on datalink radar in flight"],answer:0,
    trap:["","A shorter pattern can’t guarantee when a storm reaches the field.","A datalink picture can be several minutes older than it looks."],
    why:"Seven minutes to spare at the fix leaves almost no room to arrive and land. Gust fronts can arrive ahead of the rain, and forecast timing can move. Delay or cancel. Get an updated briefing and plan a safe route and escape options before reconsidering. This version ends at Ashford.",
    ref:"AIM 7-1 · PHAK 2, 12"},
  {key:"time",name:"On-time flight",alt:"A different outcome. You pass Long Lake 18 NM from Ashford with 68 NM left to the destination.",
    data:["Rewind to a day with no delay. All preflight checks passed, with ample weather margin.","Over Ashford 1710Z · Long Lake 1720Z","18 NM flown · 68 NM left · 8.5 gal/h"],
    ask:"At this pace, when will you reach the destination fix and how much more cruise fuel will you use?",
    options:["1753Z · 4.8 gal","1758Z · 5.4 gal","1758Z · 6.1 gal"],answer:1,
    trap:["That assumes your planned groundspeed. Check the watch.","","6.1 gal was the planned cruise burn for all 86 miles."],
    why:`18 NM in 10 minutes is ${trip.actual} kt. That leaves about 38 minutes to the fix, giving ${trip.updated} and another ${trip.updatedGal.toFixed(1)} gal before arrival. Use fuel actually remaining to recheck the landing reserve. Compare the revised ETA with the latest weather and your diversion options.`,
    ref:"PHAK 16 · 14 CFR 91.151"}
];

function logTable(){
  const line=(key,values)=>h("tr",{},values.map(v=>h(key,{},v)));
  return h("div",{class:"xcp-log"},h("table",{},h("caption",{},"Cruise · 8.5 gal/h"),
    h("thead",{},line("th",["To","NM","Min:sec","Gal"])),
    h("tbody",{},trip.log.map(l=>line("td",[l.fix,l.nm,l.ete,l.gal])))),
    h("small",{},"¹ Abeam the airport. Times use unrounded groundspeed. The total uses all 86 NM."));
}
export function mount(host,{draft={}}={}){
  const root=h("section",{class:"xcp","aria-label":"Cross-country practice"});
  const back=h("button",{type:"button","aria-label":"Previous planning step",onclick:()=>go(-1)},"←");
  const next=h("button",{type:"button","aria-label":"Next planning step",onclick:()=>go(1)},"→");
  const select=h("select",{"aria-label":"Planning step",onchange:()=>go(0)},
    stages.map((v,i)=>h("option",{value:i},(i+1)+" / "+stages.length+" · "+v.name)));
  const fig=h("div",{class:"xcp-art"});
  const data=h("div",{class:"xcp-data"});
  const ask=h("p",{class:"xcp-ask"});
  const answers=h("div",{class:"xcp-answers"});
  const why=h("div",{class:"xcp-why",role:"status","aria-atomic":"true"});
  const progress=h("div",{class:"xcp-marks","aria-hidden":"true"});
  const btn=h("button",{type:"button",class:"btn xcp-next",onclick:()=>{
    if(draft.step===stages.length-1){
      draft.choices={};
      draft.step=0;
    }else draft.step++;
    render();
    select.focus({preventScroll:true});
    root.scrollIntoView({block:"start"});
  }});
  draft.step??=0;
  draft.choices??={};
  root.append(h("div",{class:"xcp-nav"},back,select,next),progress,
    h("div",{class:"xcp-left"},fig,data),
    h("div",{class:"xcp-right"},ask,answers,why,btn),
    h("small",{class:"xcp-foot"},"Fictional trip · Use current information and the aircraft manual for real flights."));
  host.append(root);

  function go(by){
    draft.step=by?draft.step+by:select.selectedIndex;
    render();
  }
  function render(){
    const i=draft.step,stage=stages[i];
    select.selectedIndex=i;
    back.disabled=i===0;
    next.disabled=i===stages.length-1;
    const svg=s("svg",{viewBox:"0 0 360 180",role:"img","aria-label":stage.alt});
    svg.innerHTML=xcArt(stage.key,trip);
    fig.replaceChildren(svg);
    data.replaceChildren(...stage.data.map(t=>h(/^(METAR|TAF) /.test(t)?"samp":"p",{},t)));
    ask.textContent=stage.ask;
    answers.replaceChildren(...stage.options.map((option,n)=>
      h("button",{type:"button",onclick:()=>{draft.choices[i]=n;feedback();}},option)));
    feedback();
  }
  function feedback(){
    const i=draft.step,stage=stages[i],choice=draft.choices[i],ok=choice===stage.answer;
    progress.replaceChildren(...stages.map((item,n)=>h("span",{class:n===i?"here":draft.choices[n]===item.answer?"solved":""})));
    [...answers.children].forEach((b,n)=>{
      b.setAttribute("aria-pressed",String(choice===n));
      b.className=choice!==n?"":ok?"right":"miss";
    });
    why.replaceChildren();
    btn.hidden=!ok;
    if(choice==null)return;
    why.append(h("strong",{},ok?"That fits. ":"Check again. "),ok?stage.why:stage.trap[choice]);
    if(!ok)return;
    if(stage.key==="log")why.append(logTable());
    why.append(h("small",{},stage.ref));
    btn.textContent=i===stages.length-1?"Plan again":i===stages.length-2?"Try the on-time flight →":"Next · "+stages[i+1].name+" →";
  }
  render();
  return {destroy(){root.remove();}};
}
