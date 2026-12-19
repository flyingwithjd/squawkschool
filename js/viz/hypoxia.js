// Illustrate one level interval at the selected cabin pressure altitude.
// §91.211(a) governs the minimums. Equipment and physiological observations
// are separate, since choosing a system cannot predict a pilot's response.
import { frame, slider } from "./base.js?v=e1feb68ba6";
import { h } from "../core/util.js?v=e1feb68ba6";

// PHAK Fig 17-1 examples, also used in the pressurization illustrations.
export const TUC = [[20000, "30 min or more"], [22000, "5–10 min"], [25000, "3–5 min"], [28000, "2½–3 min"], [30000, "1–2 min"], [35000, "30–60 s"], [40000, "15–20 s"], [45000, "9–15 s"]];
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

export function mount(host, opts={}) {
  let altitude = 13000, minutes = 40;
  const F = frame(host, {cls:"cabin-oxygen",heading:true,
    corners:{tl:"One level segment",tr:"14 CFR 91.211(a)"}});
  const lane = h("div",{class:"oxygen-span"});
  const track = h("div",{class:"oxygen-track","aria-hidden":"true"},lane);
  const since = h("span"), until = h("span");
  const legend = h("div",{class:"oxygen-labels","aria-hidden":"true"},since,until);
  const decision = h("strong",{class:"oxygen-time"});
  const why = h("p",{class:"oxygen-why"});
  const prompt = h("div", {role:"status","aria-atomic":"true"},decision);
  F.stage.append(h("div",{class:"label"},"Required flight crew · oxygen use"),prompt,track,legend);
  const controls=h("div",{class:"oxygen-sliders"});
  F.stage.append(controls,why);
  const heightControl = slider(controls,{label:"Cabin pressure altitude",min:0,max:45000,step:500,value:altitude,fmt:ft,oninput:a=>{altitude=a;update();}});
  const timeControl = slider(controls,{label:"Time at altitude",min:1,max:60,value:minutes,fmt:m=>m+" min",oninput:m=>{minutes=m;update();}});
  const heading=h("strong"), detail=h("p"), caution=h("p",{class:"oxygen-caution"});
  const hint=h("div",{class:"oxygen-hint"},heading,detail);
  const picker=h("select",{"aria-label":"Compare oxygen delivery"},
    Object.entries(systems).map(([value,[name]])=>h("option",{value},name)));
  if (opts.systems) {
    F.ctrl.append(h("label",{class:"oxygen-picker"},h("span",{class:"label"},"Compare delivery"),picker));
    picker.onchange=update;
  }
  F.ctrl.append(hint,caution);
  F.explain(opts.systems
    ? 'The sample estimates blood oxygen saturation on cabin air. Equipment choice alone can’t predict your reading. <span class="src">FAA CAMI · PHAK 7 · FDA pulse oximeters</span>'
    : 'Time of useful consciousness is the estimated time a person can still act effectively without added oxygen. It can be much shorter than the examples. Respond to suspected hypoxia immediately. <span class="src">PHAK 17 · AIM 8-1-2</span>');
  function update() {
    const {band,use,occupants}=oxygenRule(altitude,minutes);
    heightControl.input.setAttribute("aria-valuetext",ft(altitude));
    timeControl.input.setAttribute("aria-valuetext",minutes+" min");
    decision.textContent = use===0 ? "No minimum here" :
      use===minutes ? "Full "+minutes+" min" : "Last "+use+" min";
    why.textContent = occupants ? "Above 15,000 ft, provide oxygen to every occupant. Required crew must use it throughout." :
      band===2 ? "Above 14,000 ft, required crew must use oxygen the entire time. The rule for all occupants starts above 15,000 ft." :
      band===1 ? "Above 12,500 ft through 14,000 ft, required crew must use oxygen for time beyond 30 min in this band." :
      "At or below 12,500 ft, this rule sets no crew-use minimum. Impairment can start lower.";
    lane.style.width=(100*use/minutes)+"%";
    since.textContent=use && use!==minutes ? "First 30 min" : "0 min";
    until.textContent=use===0 ? minutes+" min" : "Oxygen · "+use+" min";
    if (opts.systems) {
      const [name,description]=systems[picker.value];
      const v=spo2(altitude);
      heading.textContent=picker.value==="air"
        ? (v==null ? "Above the cabin-air table" : "Cabin-air example ≈ "+v+"%")
        : name+" · check the equipment";
      detail.textContent=description;
      caution.textContent=advice(altitude);
    } else {
      const sample=TUC.filter(([a])=>altitude>=a).at(-1);
      heading.textContent=sample ? "Useful consciousness near "+ft(sample[0]) : "What can change first?";
      detail.textContent=sample
        ? "Example without added oxygen at "+ft(sample[0])+" — "+sample[1]+". Never use this as a countdown."
        : altitude>=12000 ? "Judgment and coordination can deteriorate before the pilot recognizes a problem." :
          "Night vision can suffer as low as 5,000 ft. Symptoms vary from person to person.";
      caution.textContent=advice(altitude);
    }
  }
  update();
  return {destroy(){F.destroy();}};
}
