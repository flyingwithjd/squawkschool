// Original U.S. report examples. The decoder covers the groups shown here.
import { revealInPlace } from "./reveal-in-place.js?v=026efb1c50";
import { frame, chips } from "./base.js?v=026efb1c50";
import { h, esc } from "../core/util.js?v=026efb1c50";
import {windGroup} from "./wind-math.js?v=026efb1c50";
import { weatherStrip, tafPeriods } from "./weather-strip.js?v=026efb1c50";
const EX = {
  metar: { src: "AIM 7-1 · U.S. METAR", made:true, text:"METAR KDSM 121653Z 14012G20KT 3SM -RA BR BKN012 OVC030 17/16 A2978 RMK AO2" },
  metar2: { src: "AIM 7-1 · U.S. METAR", made:true, text:"METAR KMCI 171953Z 23012KT 190V270 10SM SCT035 BKN080 24/12 A3002 RMK AO2" },
  taf: { src: "AIM 7-1 · U.S. TAF", made:true, text:"TAF KDSM 111130Z 1112/1212 10006KT P6SM SCT020 TEMPO 1112/1114 3SM BR BKN008 FM111500 16012G22KT P6SM SCT040 BKN090 FM120000 18008KT P6SM BKN060 PROB30 1202/1205 3SM TSRA BKN030CB" },
  fb: { src: "FAA Figure 17 · AWH 27", text: "FB AMA 6000 2714 DEN 9000 2321-04 MKC 3000 9900 STL 34000 730649 STL 39000 731960" },
  pirep: { src: "AIM 7-1-18 · AWH 24", made: true, text: "ABC UA /OV ABC090020 /TM 1645 /FL065 /TP C172 /SK BKN035-TOP055 /WX FV05SM HZ /TA 08 /WV 27025KT /TB LGT-MOD 040-060 /IC NEG /RM DURD SMOOTH ABV 070" },
};
const PR = {
  UA: ["Type", "UA is routine. Urgent reports use UUA for hazards such as severe turbulence, severe icing or volcanic ash."],
  "/OV": ["Location", "The pilot was 20 nautical miles east of the ABC station. Read 090° from the station to the airplane. That’s the radial. It tells you where the airplane was, whichever way it was flying."],
  "/TM": ["Time", "The encounter was at 1645 UTC. The pilot may have called later."],
  "/FL": ["Altitude", "The pilot first met the weather, haze, at 6,500 ft MSL. Read 065 in hundreds of feet. The /TB group gives the turbulence layer farther down the descent."],
  "/TP": ["Aircraft type", "A Cessna 172. Compare with an aircraft like yours. The same air can feel very different in a jet."],
  "/SK": ["Sky cover", "Broken clouds extend from 3,500 to 5,500 ft MSL. This pilot gives both base and top in hundreds of feet."],
  "/WX": ["Weather", "The pilot estimated 5 SM flight visibility in haze, first met at 6,500 ft. Visibility at the surface can differ."],
  "/TA": ["Temperature", "The air outside was 8 °C. An M ahead of the digits means minus."],
  "/WV": ["Wind", "From 270° magnetic at 25 kt in this U.S. PIREP. METAR winds and winds aloft forecasts use true north."],
  "/TB": ["Turbulence", "Light to moderate turbulence between 4,000 and 6,000 ft MSL on descent. Use this layer when checking your ride at 5,000 ft."],
  "/IC": ["Icing", "The pilot encountered no icing. Another aircraft at a different time or height could find ice."],
  "/RM": ["Remarks", "DURD means during descent. The pilot also found smooth air above 7,000 ft."],
};
// PIREP: station, then UA or UUA, then the slash groups
function tokenizePirep(t) { return t.split(/ (?=\/)/).map((x) => x.trim()); }
const WX = { MI: "shallow", BC: "patches", DR: "low drifting", BL: "blowing", SH: "showers", TS: "thunderstorm", FZ: "freezing", PR: "partial",
  DZ: "drizzle", RA: "rain", SN: "snow", SG: "snow grains", IC: "ice crystals", PL: "ice pellets", GR: "hail", GS: "small hail or snow pellets",
  BR: "mist", FG: "fog", FU: "smoke", DU: "dust", SA: "sand", HZ: "haze", PY: "spray", VA: "volcanic ash",
  PO: "dust/sand whirls", SQ: "squalls", FC: "funnel cloud", SS: "sandstorm", DS: "dust storm" };
const SKY = { SKC: "clear", CLR: "automated station, no layers detected through 12,000 ft AGL", FEW: "few (1/8–2/8 of the sky)", SCT: "scattered (3/8–4/8)", BKN: "broken (5/8–7/8)", OVC: "overcast (8/8)", VV: "vertical visibility into an obscuration" };
const ft = (n) => (+n * 100).toLocaleString("en-US") + " ft AGL";
const hr = (s) => s.slice(0, 2) + ":" + s.slice(2, 4) + " UTC";
function decode(tok, i, all, kind) {
  let m;
  if (kind === "pirep") { if (i === 0) return ["Station", "This exercise uses a fictional reporting station, ABC. The location of the encounter comes after /OV."]; const k = (tok.match(/^\/[A-Z]{2}|^UU?A$/) || [""])[0]; return PR[k] || ["Group", "Not decoded here. See AIM 7-1-18."]; }
  if (kind === "fb") {
    if (tok === "FB") return ["Legacy product", "The coded FB winds aloft table ended in November 2026. Each row here is a separate test example. A full table listed stations down the left and levels across the top, under a valid time and a period for use."];
    if (tok === "Quiz") return ["Practice row","This level and forecast group come from your question. Compare them with the station examples below."];
    const sites={
      AMA:"Amarillo. About 3,600 ft above sea level, so even at 6,000 ft there’s no temperature in this row.",
      DEN:"Denver. At 9,000 ft here you’re high enough above the station for both wind and temperature.",
      MKC:"Kansas City. This low-level sample from the Aviation Weather Handbook shows a special wind code.",
      STL:"St. Louis. Both winds start with 73. Compare the next two digits to see how the speed changes with altitude."
    };
    if (sites[tok]) return ["Station",sites[tok]];
    if (tok === "9900") return ["Wind","Light and variable, used for wind below 5 kt. The 3,000 ft level never includes a temperature in this product."];
    if (/^\d{1,2}000$/.test(tok)) return ["Level",+tok>=18000?`Flight level ${+tok/100}. Above 24,000 ft the temperature sign is omitted.`:`${(+tok).toLocaleString("en-US")} ft MSL${all[i-1]==="Quiz"?"":" at station "+all[i-1]}. Read across to the next group for the wind at that level.`];
    const {direction,knots,temp}=windGroup(tok);
    const tc=temp==null?"":`, temperature ${temp} °C`;
    const extra=knots>=100?` Subtract 50 from ${tok.slice(0,2)} and add 100 to ${tok.slice(2,4)}. Above 24,000 ft the last two digits give a negative temperature.`:temp==null?" This level is less than 2,500 ft above the station, so temperature is omitted.":" Read the first pair in tens of degrees true, the second in knots.";
    return ["Wind and temperature",`From ${direction}° true at ${knots} kt${tc}.${extra}`];
  }
  if (tok === "METAR") return ["Type", "Routine weather report, sent at regular intervals. A SPECI is issued when specified changes or events occur between routine observations."];
  if (tok === "SPECI") return ["Type", "A special observation when specified changes or events occur between routine reports."];
  if (tok === "TAF") return ["Type", "A U.S. terminal aerodrome forecast covers a 5 SM radius from the center of the airport’s runway complex. AMD marks an amendment."];
  if (i === 1 && /^[KP][A-Z0-9]{3}$/.test(tok)) return ["Station", `${tok}. In the 48 contiguous states, K plus the three-letter identifier. Many Alaska identifiers start with PA. In Hawaii, look for PH.`];
  if ((m = tok.match(/^(\d{2})(\d{4})Z$/))) return [kind === "taf" ? "Issued" : "Date and time", `Day ${m[1]} of the month at ${hr(m[2])} (Zulu).`];
  if ((m = tok.match(/^(\d{4})Z$/))) return ["Time", `${hr(m[1])} (Zulu). This chart-style report leaves out the day.`];
  if ((m = tok.match(/^(\d{2})(\d{2})\/(\d{2})(\d{2})$/))) return [all[i - 1] === "TEMPO" || all[i - 1] === "PROB30" ? "Period" : "Valid", `From day ${m[1]} at ${m[2]}:00 UTC to day ${m[3]} at ${m[4]}:00 UTC.`];
  if (tok === "AUTO") return ["Modifier", "An automatic report without human intervention. AO1 or AO2 in remarks describes the equipment."];
  if (tok === "COR") return ["Modifier", "A corrected report that replaces an earlier one."];
  if ((m = tok.match(/^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$/))) {
    if (tok === "00000KT") return ["Wind", "Calm"];
    return ["Wind", `${m[1] === "VRB" ? "Variable" : "From " + m[1] + "° true"} at ${+m[2]} kt${m[3] ? `, gusting to ${+m[3]} kt` : ""}. ${kind === "taf" ? "TAF" : "METAR"} winds are referenced to true north.`];
  }
  if (tok === "AO2") return ["Station", "Automated station with a precipitation discriminator. It can distinguish liquid from frozen precipitation."];
  if ((m = tok.match(/^(\d{3})V(\d{3})$/))) return ["Wind", `Direction varies between ${m[1]}° and ${m[2]}°.`];
  if (tok === "P6SM") return ["Visibility", "More than 6 statute miles"];
  if ((m = tok.match(/^(\d+(?: \d\/\d)?|\d\/\d)SM$/))) return ["Visibility", `${m[1]} statute mile${m[1] === "1" ? "" : "s"} prevailing visibility`];
  if ((m = tok.match(/^R(\d{2}[LRC]?)\/(\d{4})FT$/))) return ["RVR", `Runway visual range on runway ${m[1]}: ${(+m[2]).toLocaleString("en-US")} ft`];
  if ((m = tok.match(/^(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?$/))) {
    const sky=SKY[m[1]], group=sky[0].toUpperCase()+sky.slice(1);
    const clouds=m[3]==="CB"?", cumulonimbus":m[3]==="TCU"?", towering cumulus":"";
    let start=i;
    while(start>0&&!/^(FM|TEMPO|PROB)/.test(all[start-1]))start--;
    const lower=all.slice(start,i).find(x=>/^(BKN|OVC|VV)/.test(x));
    const extra=!/^(BKN|OVC|VV)/.test(tok)?" This amount of cover does not set a ceiling.":lower?
      ` The ceiling is lower at ${ft(lower.slice(3,6))}.`:" This sets the ceiling for this group of conditions.";
    return ["Sky",`${group} at ${ft(m[2])}${clouds}.${extra}`];
  }
  if (SKY[tok]) return ["Sky", SKY[tok]];
  if ((m = tok.match(/^(M?\d{2})\/(M?\d{2})$/))) { const c = (x) => (x[0] === "M" ? "−" + +x.slice(1) : +x) + " °C"; return ["Temp / dew point", `Temperature ${c(m[1])}, dew point ${c(m[2])}. M means minus. A small spread means the air is close to saturation. Watch for fog or low cloud if it cools further.`]; }
  if ((m = tok.match(/^A(\d{2})(\d{2})$/))) return ["Altimeter", `${m[1]}.${m[2]} inches of mercury`];
  if (tok === "RMK") return ["Remarks", "Everything after RMK is remarks."];
  if (tok === "PRESFR") return ["Remark", "Pressure falling rapidly (PRESRR = rising rapidly)."];
  if ((m = tok.match(/^FM(\d{2})(\d{2})(\d{2})$/))) return ["Change · FROM", `New prevailing conditions start on day ${m[1]} at ${m[2]}:${m[3]} UTC. Read the wind, visibility and sky after this point together.`];
  if (tok === "TEMPO") return ["Change · TEMPO", "Allow up to an hour per event in this NWS forecast. Together the events take less than half the period. Carry forward the conditions that didn’t change."];
  if (tok === "PROB30") return ["PROB30", "A 30% probability of the conditions that follow (typically thunderstorms and precipitation)."];
  if ((m = tok.match(/^([+-]|VC)?([A-Z]{2,8})$/))) { const parts = m[2].match(/.{2}/g) || []; if (parts.length && parts.every((p) => WX[p]) && m[2].length % 2 === 0) {
    const pr = parts.some((p) => ["DZ", "RA", "SN", "SG", "IC", "PL", "GR", "GS"].includes(p));
    const inten = m[1] === "+" ? "Heavy " : m[1] === "-" ? "Light " : m[1] === "VC" ? "In the vicinity (5–10 SM): " : pr ? "Moderate " : "";
    const words = parts.map((p) => WX[p]); const desc = ["MI", "BC", "DR", "BL", "SH", "TS", "FZ", "PR"].includes(parts[0]);
    const txt = desc && words.length > 1 ? words[0] + " with " + inten.toLowerCase() + words.slice(1).join(" and ") : inten + words.join(" and ");
    return ["Weather", `${tok === "+FC" ? "Tornado or waterspout" : txt.replace(/^./,c=>c.toUpperCase())}.${parts.includes("TS") ? " Keep well clear of thunderstorms." : ""}`]; } }
  return ["Group", "Not decoded here. Look it up in the PHAK Ch 13 or the AWH."];
}
function tokenize(t) { if (/^[A-Z]{3} UU?A /.test(t)) { const [st, ty, ...r] = t.split(" "); return [st, ty, ...tokenizePirep(r.join(" "))]; }
  const a = t.split(/\s+/), out = []; for (let i = 0; i < a.length; i++) { if (/^\d$/.test(a[i]) && /^\d\/\dSM$/.test(a[i + 1] || "")) { out.push(a[i] + " " + a[i + 1]); i++; } else out.push(a[i]); } return out; }

const firstHint={
  metar:"Read from left to right. Compare the lowest broken layer with the overcast above it. The eight sections illustrate how much sky is covered.",
  metar2:"Which matters for the ceiling, the lower scattered layer or the higher broken one? The eight sections illustrate how much sky is covered.",
  taf:"Follow the 13Z marker. Read period 1, then check TEMPO for changes during your arrival.",
  fb:"This legacy code is for test practice. Each row shows one station and level. Compare DEN and AMA. Why is one missing a temperature? The dot marks where the wind comes from.",
  pirep:"Compare the airplane’s altitude with the clouds and the reported turbulence. All heights in this example refer to mean sea level."
};
// Every prompt points at a unique piece of evidence in its report. The
// searches are ungraded. Nothing leaves this lesson or enters the review queue.
export const searches={
  metar:[
    ["BKN012","Which layer sets the ceiling?","Start at the lowest broken or overcast layer."],
    ["14012G20KT","Where would you check the peak gust before choosing a runway?","Find G followed by the gust in knots."],
    ["17/16","Which pair tells you how close the air is to saturation?","Look for temperature and dew point together."],
    ["3SM","Which group gives prevailing visibility?","U.S. visibility uses statute miles."],
    ["A2978","Which group would you use to set the altimeter?","Find a pressure in hundredths of an inch of mercury."],
    ["121653Z","What tells you when the observation was taken?","Look for a day, time and the Zulu suffix."]
  ],
  metar2:[
    ["BKN080","Which layer sets the ceiling at this station?","A scattered layer can lie beneath the ceiling."],
    ["190V270","Which group shows the range of wind directions?","Find two directions separated by V."],
    ["SCT035","Which is the lowest reported cloud layer?","Find the smallest cloud height, even if it does not count as a ceiling."],
    ["24/12","Where would you check the dew point?","Look for a pair of temperatures in Celsius."],
    ["A3002","What tells you to set 30.02 inHg?","An A precedes the altimeter setting."],
    ["AO2","What tells you the station can distinguish types of precipitation?","Look in the remarks after RMK."]
  ],
  taf:[
    ["1112/1212","Which group gives the full forecast period?","Find the start and end day-hour pairs before the first wind group."],
    ["BKN008","Which group warns of a temporary 800 ft ceiling?","Look between TEMPO and the next FM group."],
    ["FM111500","Where do new prevailing conditions start at 15Z on the 11th?","Look for FROM, then the day, hour and minutes."],
    ["16012G22KT","Which wind group applies at 18Z on the 11th?","Find the most recent FROM group before arrival, then read its wind."],
    ["PROB30","Which group gives the chance of the thunderstorms?","A probability group starts the last forecast window."],
    ["1202/1205","Which group gives the time window for possible thunderstorms?","Read the period after the probability code."]
  ],
  fb:[
    ["2321-04","Which forecast gives a headwind of 21 kt on a true course of 230°?","The first pair gives the direction the wind comes from, in tens of degrees."],
    ["9900","Which group means light and variable?","Look for the special code used for speeds under 5 kt."],
    ["731960","Which group has a wind of 119 kt?","Both St. Louis winds exceed 100 kt. Compare the middle pair of digits."],
    ["2714","Which group shows wind from the west at 14 kt?","The first two digits represent 270° true."],
    ["730649","Which group forecasts −49 °C?","Above 24,000 ft you supply the minus sign. Compare the last two digits."],
    ["9000","Which altitude is paired with −4 °C?","Find the altitude before the group ending in −04."]
  ],
  pirep:[
    ["/TB","Which group gives the layer where the pilot felt bumps?","Look for an intensity and a layer of turbulence."],
    ["/FL065","Which group gives the altitude where the weather was first met?","Look for a three-digit height in hundreds of feet."],
    ["/TP","What tells you whether this pilot was in a similar airplane?","The aircraft type helps you compare turbulence reports."],
    ["/OV","Which group places the observation on a map?","Look for the navigation aid, radial and distance."],
    ["/SK","Which group gives both cloud bases and tops?","Find a layer followed by TOP."],
    ["/TM","Which group lets you judge how old the report is?","Find the time in UTC, expressed as four digits."]
  ]
};

// Compare reports from one field without changing either cloud base.
// In the third hour the ceiling recovers, but visibility deteriorates.
const ceilingSeries={
  "metar-12":["1253","10SM","SCT012","18/16","Which layer sets the ceiling even though another is lower?"],
  "metar-13":["1353","10SM","BKN012","18/16","At 1253Z the ceiling was 4,000 ft. Which group sets a lower ceiling at 1353Z?"],
  "metar-14":["1453","2SM","SCT012","17/16","At 1353Z the ceiling was 1,200 ft. Which group sets the ceiling at 1453Z?"]
};
for(const [kind,[time,vis,low,temp,question]] of Object.entries(ceilingSeries)){
  const mist=vis==="2SM"?" BR":"";
  EX[kind]={...EX.metar,text:`METAR KDSM 12${time}Z 14008KT ${vis}${mist} ${low} BKN040 ${temp} A2988 RMK AO2`};
  firstHint[kind]="Compare sky cover at 1,200 ft at 1253Z, 1353Z and 1453Z. Each band shows cover through that height in eighths. Check visibility too.";
  searches[kind]=[
    [low==="BKN012"?low:"BKN040",question,"Read upward to the first broken or overcast layer."],
    [vis,"Which group gives the prevailing visibility?","Find the distance in statute miles."],
    [low==="BKN012"?"BKN040":low,low==="BKN012"?"Which broken layer is above the ceiling?":"Which clouds are below the ceiling?","Compare the coverage code and height of each layer."],
    ["12"+time+"Z","Which group tells you when this observation was made?","Look for the day and time in UTC."],
    [temp,"Where can you compare temperature with dew point?","Find the pair of Celsius readings."],
    ["14008KT","Which group would you use to check surface wind direction?","Look for the wind speed in knots with its direction first."]
  ];
}

export function groupsFor(kind,initial){
  const tokens=tokenize(EX[kind].text);
  // Keep a question’s own example distinct from Figure 17 station data.
  if(kind==="fb" && initial?.level && initial.group && !tokens.includes(initial.group)){
    tokens.splice(1,0,"Quiz",String(initial.level),initial.group);
  }
  return tokens;
}
export const groupInfo=(kind,i,tokens=groupsFor(kind))=>{
  return decode(tokens[i],i,tokens,kind.startsWith("metar")?"metar":kind);
};
export function mount(host,opts={}){
  const F=frame(host,{cls:"metar capin ctrl-top"});
  F.root.insertBefore(F.ctrl,F.stage);
  const series=opts.initial?.series==="ceiling";
  // Keep the later practice reports from the reading available after
  // the same-airport comparison. Each report keeps its own decoding state.
  const keys=series?[...Object.keys(ceilingSeries),...opts.kinds||[]]:opts.kinds||["metar","metar2","taf","fb"];
  const names={metar:series?"1653Z":"METAR 1",metar2:series?"KMCI":"METAR 2",taf:"TAF",fb:"Legacy FB",pirep:"PIREP"};
  if(series)for(const k of Object.keys(ceilingSeries))names[k]=ceilingSeries[k][0]+"Z";
  const draft=opts.draft || {};
  let kind=draft.kind||(series?keys[0]:opts.kind)||keys[0],finding=draft.finding || false;
  const wrap=h("div",{class:"mt-wrap"});
  const tag=h("div",{class:"mt-tag"},"Training sample · For practice only");
  const line=h("div",{class:"mt-line",role:"group","aria-label":"Weather report groups"});
  const message=h("p"), detail=h("div",{class:"mt-det","aria-live":"polite"});
  const prog=h("div",{class:"mt-prog"});
  const prompt=h("div",{class:"mt-prompt","aria-live":"polite"},prog,message);
  const illustration=h("div",{class:"mt-art"});
  const notes=h("div",{class:"mt-response"},illustration,detail);
  wrap.append(tag,prompt,line,notes);
  F.stage.prepend(wrap);
  // A review can open on a particular code. Look it up by its text so
  // a change to an earlier group cannot select the wrong weather element.
  const state=draft.state ||= new Map(keys.map(k=>{
    const token=opts.initial?.group;
    const selected=token?groupsFor(k,opts.initial).findIndex(t=>t===token||t.startsWith(token+" ")):-1;
    return [k,{seen:new Set(selected<0?[]:[selected]),selected,offset:0,step:0,guess:-1}];
  }));
  const mode=chips(F.ctrl,[["read","Read it"],["find","Find it"]],finding?"find":"read",v=>{finding=v==="find";render()}, {label:"Practice mode"});
  if(keys.length>1)chips(F.ctrl,keys.map(k=>[k,names[k]]),kind,v=>{kind=v;render()},{label:"Weather report"});
  const art=weatherStrip(illustration);
  let buttons=[];
  function render(focusFirst=false){
    Object.assign(draft,{kind,finding});
    const st=state.get(kind);
    const tokens=groupsFor(kind,opts.initial), deck=searches[kind], steps=3;
    const [key,question,hint]=deck[(st.offset+st.step)%deck.length];
    const target=tokens.findIndex(t=>t===key||t.startsWith(key+" "));
    const complete=target>=0&&st.guess===target, selected=finding?st.guess:st.selected;
    const active=selected>=0;
    const [label,explanation]=active?groupInfo(kind,selected,tokens):[];
    const periods=kind==="taf"?tafPeriods(tokens):[];
    const period=periods.find(p=>selected>=p.start&&selected<p.end);
    const finish=complete&&st.step===steps-1;
    prog.textContent=finding?`Find it · ${st.step+1} / ${steps} · Unscored`:`${st.seen.size} / ${tokens.length} groups read`;
    message.textContent=finding?question:periods.length?"Select a code. Numbers mark prevailing conditions.":"Select any group to read it in plain language.";
    prompt.classList.toggle("finding",finding);
    if(line.dataset.kind!==kind){
      line.dataset.kind=kind;
      tag.textContent=kind==="fb"?"Legacy FB code · For test practice":"Training sample · For practice only";
      line.setAttribute("aria-label",kind==="fb"?"Station, level in feet, forecast group":"Weather report groups");
      buttons=tokens.map((t,i)=>h("button",{type:"button",class:"mt-tok",onclick:event=>{
        if(finding){
          if(event.currentTarget.getAttribute("aria-disabled")==="true")return;
          state.get(kind).guess=i;
        }else{
          state.get(kind).selected=i;
          state.get(kind).seen.add(i);
        }
        render();
        // On a phone the TAF alone can fill the screen. Keep the answer
        // visible without moving keyboard focus away from the chosen code.
        if(!detail.contains(document.activeElement))
          revealInPlace(detail,{focus:null,preview:!event.currentTarget.classList.contains("complete")});
      }},t));
      if(periods.length){
        const header=h("div",{class:"mt-period mt-header"},
          h("span",{"aria-hidden":"true"},"Full forecast"),
          h("div",{class:"mt-line"},buttons.slice(0,periods[0].start)));
        line.replaceChildren(header,...periods.map(p=>h("div",{class:"mt-period"},
          h("span",{"aria-hidden":"true"},h("b",{},p.change?"↳":p.n),h("span",{},p.time)),
          h("div",{class:"mt-line",role:"group"},buttons.slice(p.start,p.end)))));
      }else line.replaceChildren(...buttons);
    }
    line.classList.toggle("finding",finding);
    periods.forEach((p,i)=>{
      const row=line.children[i+1];
      row.classList.toggle("current",!finding&&p===period);
      const group=p.change?p.code:"Prevailing period "+p.n;
      row.lastElementChild.setAttribute("aria-label",finding?"Forecast line "+(i+1):group+", "+p.time);
    });
    buttons.forEach((b,i)=>{
      const right=i===selected;
      b.setAttribute("aria-pressed",String(right));
      b.classList.toggle("on",right);
      b.classList.toggle("seen",!finding&&st.seen.has(i));
      b.classList.toggle("incorrect",right&&finding&&!complete);
      b.classList.toggle("complete",right&&finding&&complete);
      if(finding&&complete)b.setAttribute("aria-disabled","true");
      else b.removeAttribute("aria-disabled");
    });
    const token=tokens[selected]||"";
    art.show(kind,tokens,selected,finding&&!complete);
    notes.classList.toggle("finding",finding);
    detail.replaceChildren();
    if(finding&&!active){
      detail.append(h("p",{class:"dim"},"Pick the group that answers the question. You can try as often as you like."));
    }else if(!finding&&!active){
      detail.append(h("span",{class:"label"},"Start here"),h("p",{},firstHint[kind]));
    }else{
      const heading=h("span",{class:"label"},finding?complete?"Found it · "+label:"Try again":period?label+" · "+period.time:label);
      const text=h("p",{},finding&&!complete?hint:explanation);
      if(finding&&!complete)heading.textContent="Try again · "+label;
      detail.append(heading,h("h4",{},token),text);
      if(finding&&complete){
        const next=h("button",{type:"button",class:"chip on","data-action":"next",onclick:()=>{
          if(finish){st.offset=(st.offset+steps)%deck.length;st.step=0}
          else st.step++;
          st.guess=-1;
          render(true);
        }},finish?"Try three more":"Next group →");
        detail.append(next);
        if(finish)detail.append(h("button",{type:"button",class:"chip",onclick:()=>{
          st.offset=(st.offset+steps)%deck.length;st.guess=-1;st.step=0;
          mode.set("read");finding=false;render(true);
        }},"Back to reading"));
        // One tab reaches the feedback action. Touch and pointer retain scroll.
        for(const b of buttons)b.tabIndex=-1;
        if(line.contains(document.activeElement)&&document.activeElement.matches(":focus-visible"))revealInPlace(next);
      }
    }
    if(!(finding&&complete))for(const b of buttons)b.tabIndex=0;
    if(focusFirst){
      revealInPlace(prompt, {focus:buttons[0]});
    }
    F.explain(`<span class="src">${esc(EX[kind].src)}</span>`);
  }
  render();
  F.on(()=>art.destroy());
  return F;
}
