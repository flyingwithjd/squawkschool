// Illustrate one level interval at the selected cabin pressure altitude.
// §91.211(a) governs the minimums. Equipment and physiological observations
// are separate, since choosing a system cannot predict a pilot's response.
import { relativePressure, pressure } from "./isa.js?v=c2f8d58401";
import { frame, slider, chips } from "./base.js?v=c2f8d58401";
import { h, s } from "../core/util.js?v=c2f8d58401";
import { ink,dim,bg,blue,gold,green,fine,muted,line,box,dot,path,label,many,grid,group } from "./plot.js?v=c2f8d58401";
import { steel,metal,edge,bracket,aircraft } from "./drafting.js?v=c2f8d58401";

// Ordinary exposure only. Never apply these estimates to rapid decompression
// or round a higher altitude down to a more optimistic row.
// AIM 8-1-2(a)(3) warns of much earlier impairment at 20,000 ft than
// the PHAK 17 table suggests. Keep the two AIM examples separate.
const lossOfAbility = new Map([[18000, "20–30 min"], [20000, "5–12 min"]]);
const TUC = new Map([[22000, "5–10 min"], [25000, "3–5 min"], [28000, "2½–3 min"], [30000, "1–2 min"], [35000, "30–60 s"], [40000, "15–20 s"], [45000, "9–15 s"]]);
// Between rows, borrow the next higher published row. Never interpolate.
export function nextRow(altitude) {
  if (altitude<=18000 || lossOfAbility.has(altitude) || TUC.has(altitude)) return null;
  const aim=altitude<20000;
  const [at,time]=[...(aim?lossOfAbility:TUC)].find(([row])=>row>altitude)||[];
  return at ? {at,time,aim} : null;
}
// Stops used in the lessons: the 91.211 bands, then published examples.
const ruleStops=[12500,13000,14500,15500];
const altitudeStops={study:[0,...ruleStops,20000,25000,35000],systems:[0,5000,10000,...ruleStops,20000]};
const timeStops=[20,30,31,40];
// FAA CAMI, Introduction to Aviation Physiology, Oxygen Requirements table.
// Linear interpolation between rows is illustrative. Do not extrapolate.
const AIR = [[0,96],[5000,94],[10000,90],[15000,70],[20000,62]];
export function spo2(a) {
  if (a < 0) return null;
  for (let i=1; i<AIR.length; i++) {
    const [end,y] = AIR[i];
    if (a>end) continue;
    const [start,x] = AIR[i-1];
    return Math.round(x+(y-x)*(a-start)/(end-start));
  }
  return null;
}

export function oxygenRule(altitude, minutes) {
  const band = altitude > 15000 ? 3 : altitude > 14000 ? 2 : altitude > 12500 ? 1 : 0;
  const use = band >= 2 ? minutes : band === 1 ? Math.max(0,minutes-30) : 0;
  return { band, use, occupants:band===3 };
}

const systems = {
  air:["Cabin air","As you climb, the oxygen fraction stays near 21%. Falling pressure reduces the oxygen in each breath."],
  cannula:["Cannula","Tubing delivers oxygen through the nose. Above 18,000 ft, use an approved mask system. Check equipment limits and flow."],
  flow:["Continuous-flow mask","The regulator sends a steady stream into the mask. A reservoir bag stores oxygen between breaths."],
  diluter:["Diluter-demand","The regulator adds oxygen to cabin air during inhalation. The proportion changes with altitude. A proper mask seal matters."],
  pressure:["Pressure-demand","This system can deliver oxygen under positive pressure at high altitude. Mask fit and training are critical."],
  pulse:["Pulse-demand","The device senses inhalation and supplies a pulse of oxygen. Check that it triggers reliably and verify the unit’s approved limits."]
};
const ft=a=>a.toLocaleString("en-US")+" ft";
const advice = a => a>10000 ? "The AIM recommends oxygen at this altitude by day and at night." :
  a>5000 ? "The AIM recommends oxygen at this altitude at night." :
  "The AIM recommends oxygen above 5,000 ft at night and above 10,000 ft by day.";

// ISA through the lower stratosphere. The comparison holds temperature
// and sample volume fixed so particle count follows pressure. Both samples
// depict dry ambient air, never blood saturation or predicted performance.
const pressureRatio=feet=>feet<=36089?relativePressure(feet):relativePressure(36089)*Math.exp((36089-feet)/20806);
export function airSample(feet){
  const ratio=pressureRatio(feet);
  const count=Math.round(72*ratio);
  return {count,oxygen:Math.round(.21*count),inHg:pressure(0)*.2095*ratio,percent:Math.round(100*ratio)};
}

// Keep surviving particles in place as the student moves the slider.
// Order is fixed and spatially scattered. Each prefix keeps a near-21% mix.
const jitter=i=>{
  const v=Math.sin(13.45*i+3)*27631.45;
  return v-Math.floor(v);
};
const sites=Array.from({length:72},(_,i)=>i).sort((a,b)=>jitter(a)-jitter(b));
const particles=sites.map((i,k)=>{
  const x=11.6+11.6*(i%12)+4.6*jitter(i+72), y=9+10.6*Math.floor(i/12)+4.1*jitter(i+144);
  const oxygen=Math.round((k+1)*.21)>Math.round(k*.21);
  return oxygen?group(dot(-1.65,0,2.4,gold)+dot(1.65,0,2.4,"#ffaf39")+dot(-2,-.8,.9,ink),x,y,(i*131)%180):
    dot(x,y,1.9,"#4e7391","#94acbf",.6);
});
function comparison(feet,sample){
  const chamber=(ux,caption,count,c)=>group(
    label(78,17,caption,c,"middle",16)+
    group(box(0,0,156,76,"#081422",edge,13)+box(4,4,148,68,"#152934","#395367",10)+
      path("M9 66Q5 66 5 56V17Q5 5 16 5H75 M151 27V54Q151 71 140 71H62",steel,.8)+
      particles.slice(0,count).join("")+
      path("M7 32V15Q7 8 17 8H33L81 70H45Z","none",0,"#dbeeff09"),0,25),
    ux,2);
  return chamber(13,"Sea level",72,dim)+chamber(191,ft(feet),sample.count,ink)+
    line(180,14,180,103,edge,1,"3 4")+
    label(91,124,airSample(0).inHg.toFixed(2)+" inHg",blue,"middle",16)+label(269,124,sample.inHg.toFixed(2)+" inHg",blue,"middle",16)+
    label(180,146,"O₂ partial pressure in dry air",metal,"middle",15)+
    group(dot(-2,0,3.2,gold)+dot(2,0,3.2,"#ffaf39"),41,165,24)+
    label(54,170,"≈21% oxygen",gold,"start",15)+dot(205,165,2.8,"#4e7391",dim,.8)+label(217,170,"Other gases",dim,"start",15);
}

// Supplied oxygen timing over one breath. Height is qualitative. Nasal
// tubing can carry gas from different systems, so show an explicit example.
function delivery(type,altitude) {
  const plate=bracket(5,5,350,128,8,edge);
  if(type==="air"){
    const rel=pressureRatio(altitude);
    const bar=(y,t,f,c)=>label(16,y+5,t,dim,"start",15)+box(124,y-6,150,12,fine)+box(124,y-6,150*f,12,c)+
      label(342,y+5,(airSample(0).inHg*f).toFixed(2),c,"end",16);
    return plate+label(16,28,"O₂ partial pressure · inHg",ink,"start",16)+bar(53,"Sea level",1,metal)+
      bar(82,"This cabin",rel,blue)+label(16,118,"Same fraction · ≈21% of dry air",gold,"start",15);
  }
  const nasal=type==="cannula"||type==="pulse";
  const steady=type==="flow"||type==="cannula";
  const fig=path("M31 45V34H47V45Q59 49 59 61V113Q59 121 52 121H26Q19 121 19 113V61Q19 49 31 45Z",metal,1.3,"#163b39")+
    path("M27 111V61Q27 53 35 51","#559993",2)+line(20,61,58,61,steel)+line(20,105,58,105,edge)+
    box(29,30,24,10,edge,metal,1)+box(33,17,12,12,steel)+box(23,13,32,7,"#2f485f",metal,2)+
    dot(61,34,11,bg,metal,1.5)+path("M54 35Q61 20 68 35",blue,1.5)+line(61,34,65,30,ink,2)+dot(61,34,2,ink)+
    label(40,88,"O₂",ink)+
    path("M73 34Q88 34 88 53V67",blue,2)+
    (nasal?path("M88 67Q88 78 75 83V96Q75 106 86 106H94Q106 106 106 96V83Q88 78 88 67M87 106V98M94 106V98",blue,2):
      path("M88 66L75 93Q72 106 89 106Q107 106 103 93Z",metal,1.5,"#29435e")+dot(89,95,5,bg,blue)+
      (type==="flow"?box(82,106,14,18,"#26405c",metal,6):""));
  // Distinguish a battery-operated pulse unit, a mixing port and a
  // sealed regulator even where two devices share the same timing.
  const regulator=type==="pulse"?box(77,44,23,18,"#18314a",metal,3)+
    path("M80 53H84V48H87V58H90V53H96",green,1.7):
    type==="diluter"?dot(88,55,8,bg,steel)+path("M88 48V54M97 55H88V62",blue,1.7)+
      path("M113 55H98M102 51L98 55 102 59",metal,1.4):
    type==="pressure"?dot(88,55,10,bg,metal)+path("M83 51L88 55 93 51M83 56L88 60 93 56",gold,1.8)+
      path("M88 70L78 94Q75 103 89 103Q103 103 100 94Z",blue,1.2):"";
  const d=steady?"M125 71H342":type==="pulse"?"M125 95V50H139V95H342":
    "M125 95C139 48 163 45 180 50Q209 56 234 95H342";
  return plate+fig+regulator+grid(125,43,217,52,6,3)+box(125,43,109,52,blue+"13","none",0)+
    label(178,30,"Inhale",ink,"middle",14)+label(289,30,"Exhale",dim,"middle",14)+
    line(234,36,234,100,muted,1.3,"4 3")+path(d,gold,3)+
    label(234,119,steady?"Steady flow":type==="pulse"?"Dose at onset":type==="pressure"?"Pressure assist":"Air + oxygen",gold,"middle",15);
}

export function mount(host, opts={}) {
  const draft=opts.draft??{};
  let {altitude=opts.initial?.altitude??13000,minutes=40}=draft;
  const F = frame(host, {cls:"cabin-oxygen",heading:true,
    corners:{tl:"One level segment",tr:"14 CFR 91.211(a)"}});
  const lane = h("div",{class:"oxygen-span"});
  // A fixed scale makes the same 30 minutes line up before and after
  // changing the flight duration. The gold interval is a subset of the leg.
  const leg = h("div",{class:"oxygen-leg"},lane);
  const ticks = [0,15,30,45,60].map(t=>h("span",{style:"left:"+100*t/60+"%"},t===60?"60 min":t));
  const airplane=s("svg",{viewBox:"0 0 72 24",class:"oxygen-plane"});
  airplane.innerHTML=aircraft(36,12,72).repeat(2);
  const scale=h("div",{class:"oxygen-track","aria-hidden":"true"},leg,...ticks,airplane);
  const decision = h("strong",{class:"oxygen-time"});
  const why = h("p",{class:"oxygen-why"});
  const prompt = h("div", {role:"status","aria-atomic":"true"},decision);
  F.stage.append(h("div",{class:"label"},"Required flight crew · oxygen use"),prompt,scale);
  const study=opts.systems?null:s("svg",{class:"oxygen-samples",viewBox:"0 0 360 180",role:"img"});
  if(study)F.stage.prepend(study);
  const controls=h("div",{class:"oxygen-sliders"});
  F.stage.append(controls,why);
  const heightControl = slider(controls,{label:"Cabin pressure altitude",min:0,max:45000,step:500,value:altitude,fmt:ft,oninput:a=>{altitude=a;update();}});
  const timeControl = slider(controls,{label:"Time at altitude",min:1,max:60,value:minutes,fmt:m=>m+" min",oninput:m=>{minutes=m;update();}});
  // Each slider keeps its own presets directly beneath it.
  function presets(control,stops,text,name,kind){
    const cell=h("div",{class:"oxygen-control"});
    control.el.before(cell); cell.append(control.el);
    const set=chips(cell,stops.map(v=>[v,text(v)]),control.value,v=>control.set(v),{label:name});
    set.el.classList.add("oxygen-presets",kind);
    return set;
  }
  const heightPresets=presets(heightControl,altitudeStops[opts.systems?"systems":"study"],
    a=>a?a.toLocaleString("en-US"):"0 ft","Altitude presets in feet","oxygen-altitudes");
  for(const b of heightPresets.el.children)b.setAttribute("aria-label",ft(+b.dataset.v));
  const timePresets=presets(timeControl,timeStops,m=>m+" min","Time presets","oxygen-times");
  const heading=h("strong"), detail=h("p"), caution=h("p",{class:"oxygen-caution"});
  const hint=h("div",{class:"oxygen-hint"},heading,detail);
  const picker=h("select",{"aria-label":"Compare oxygen delivery"},
    Object.entries(systems).map(([value,[name]])=>h("option",{value},name)));
  if (opts.systems) {
    picker.value=draft.system??"air";
    F.ctrl.append(h("label",{class:"oxygen-picker"},h("span",{class:"label"},"Compare delivery"),picker));
    picker.onchange=update;
    hint.prepend(s("svg",{viewBox:"0 0 360 138",role:"img",class:"oxygen-trace"}));
  }
  F.ctrl.append(hint,caution);
  F.explain(opts.systems
    ? 'Gold marks required use on the timeline. The breathing diagrams show timing only. Blood oxygen estimates use an FAA example for cabin air. Individual responses vary. <span class="src">FAA CAMI · PHAK 7 · FDA pulse oximeters</span>'
    : 'Gold on the timeline marks required use. Time of useful consciousness is the estimated time a person can still act effectively without added oxygen. It can be much shorter than the examples. Respond to suspected hypoxia immediately. <span class="src">PHAK 17 · AIM 8-1-2</span>');
  let shown;
  function update() {
    if(study&&shown!==altitude){
      const sample=airSample(altitude);
      study.innerHTML=comparison(altitude,sample);
      study.setAttribute("aria-label","Equal volumes of dry air at the same temperature, each about 21% oxygen. At "+ft(altitude)+", oxygen pressure is "+sample.inHg.toFixed(2)+" inches of mercury, about "+sample.percent+"% of its sea level value.");
      shown=altitude;
    }
    const {band,use,occupants}=oxygenRule(altitude,minutes);
    heightControl.input.setAttribute("aria-valuetext",ft(altitude));
    timeControl.input.setAttribute("aria-valuetext",minutes+" min");
    heightPresets.set(altitude); timePresets.set(minutes);
    decision.textContent = use===0 ? "No minimum here" :
      use===minutes ? "Full "+minutes+" min" : "Last "+use+" min";
    why.textContent = occupants ? "Above 15,000 ft, provide oxygen to every occupant. Required crew must use it throughout." :
      band===2 ? "Above 14,000 ft, required crew must use oxygen the entire time. The rule for all occupants starts above 15,000 ft." :
      band===1 ? "Above 12,500 ft through 14,000 ft, required crew must use oxygen for time beyond 30 min in this band." :
      "At or below 12,500 ft, this rule sets no crew-use minimum. Impairment can start lower.";
    scale.classList.toggle("timed",band===1);
    scale.style.setProperty("--leg",(100*minutes/60)+"%");
    lane.style.width=(100*use/minutes)+"%";
    if (opts.systems) {
      const [name,description]=systems[picker.value];
      const v=spo2(altitude);
      const trace=hint.querySelector("svg");
      trace.innerHTML=delivery(picker.value,altitude);
      trace.setAttribute("aria-label",picker.value==="air"?"Dry air oxygen pressure decreases with altitude. Sea level "+airSample(0).inHg.toFixed(2)+", selected cabin "+airSample(altitude).inHg.toFixed(2)+" inches of mercury. The fraction stays near 21%.":description);
      heading.textContent=picker.value==="air"
        ? (v==null ? "Beyond the blood oxygen table" : "Blood oxygen saturation ≈ "+v+"%")
        : name+(picker.value==="cannula"?" · steady-flow example":" · example");
      const aboveLimit=altitude>18000 && ["cannula","pulse"].includes(picker.value);
      if(aboveLimit) heading.textContent="Above the cannula limit";
      detail.textContent=aboveLimit
        ? "At "+ft(altitude)+", this nasal setup is unsuitable. Use an approved mask system rated for the altitude. The trace only shows flow timing."
        : description;
      if(aboveLimit) trace.setAttribute("aria-label",detail.textContent);
      heading.classList.toggle("oxygen-limit",aboveLimit);
      caution.textContent=advice(altitude);
    } else {
      const sample=TUC.get(altitude),aim=lossOfAbility.get(altitude),next=nextRow(altitude);
      heading.textContent=aim ? "Ability to act at "+ft(altitude) : sample ? "Useful consciousness at "+ft(altitude) :
        next ? (next.aim?"Next higher example · ":"Next higher table row · ")+ft(next.at) : "What can change first?";
      detail.textContent=next
        ? (next.aim
          ? "No published figure for "+ft(altitude)+". At "+ft(next.at)+", AIM 8-1-2 warns you can lose the ability to take corrective action in "+next.time+" without supplemental oxygen. Act immediately."
          : "The PHAK table has no row for "+ft(altitude)+". Its next higher row, "+ft(next.at)+", gives "+next.time+" of useful consciousness without added oxygen. Rapid decompression can shorten this sharply. Never use it as a countdown.")
        : aim
        ? "AIM 8-1-2 warns you can lose the ability to take corrective action in "+aim+" without supplemental oxygen. Judgment can suffer much sooner. Act immediately."
        : sample
        ? "PHAK example without added oxygen, "+sample+". Rapid decompression can shorten this sharply. Never use it as a countdown."
        : altitude>=12000 ? "Judgment and coordination can deteriorate before the pilot recognizes a problem." :
          "Night vision can suffer as low as 5,000 ft. Symptoms vary from person to person.";
      caution.textContent=advice(altitude);
    }
  }
  update();
  F.on(()=>Object.assign(draft,{altitude,minutes,system:picker.value}));
  return F;
}
