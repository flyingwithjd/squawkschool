// Original U.S. practice reports. Keep weather, visibility and sky groups
// together so the randomizer cannot combine a clear sky with an obscuration
// or assign the wrong weather code to a visibility. FAA AIM 7-1.
import {frame, chips} from "./base.js?v=89951ae3a1";
import {h, shuffle} from "../core/util.js?v=89951ae3a1";
import {revealInPlace} from "./reveal-in-place.js?v=89951ae3a1";

const names = ["VFR", "MVFR", "IFR", "LIFR"];
const sites = ["KXQA", "KXRB", "KXTC", "KXVD", "KXWE"];
const pad = n => String(n).padStart(2,"0");
const pick = a => a[Math.floor(Math.random()*a.length)];

// Wind, visibility, weather / sky, temperature and dew point. A TAF uses
// just the first three fields. Include category boundaries and traps.
export const conditions = [
  ["22008KT","10SM","FEW015 SCT040","18/12"],
  ["03005KT","10SM","SKC","21/08"],
  ["12006KT","10SM","SCT020 BKN035","19/13"],
  ["25010KT","6SM","SCT025 OVC045","22/17"],
  ["02004KT","10SM","BKN030","19/13"],
  ["17008KT","5SM","HZ SCT020","25/13"],
  ["08010KT","3SM","-RA BR BKN015 OVC035","16/15"],
  ["11009KT","10SM","SCT006 OVC010","18/15"],
  ["09006KT","4SM","BR BKN025","13/12"],
  ["08004KT","1SM","BR OVC012","11/10"],
  ["26007KT","2SM","-RA BR SCT004 BKN022","20/19"],
  ["11006KT","1 1/2SM","BR BKN008","16/15"],
  ["01003KT","5SM","BR OVC005","12/11"],
  ["15005KT","6SM","BKN009","09/08"],
  ["00000KT","1/4SM","FG VV001","06/06"],
  ["03003KT","1/2SM","FG VV002","08/08"],
  ["19004KT","3/4SM","BR OVC006","08/07"],
  ["15003KT","3SM","BR OVC004","10/09"]
];

function forecastGroups([wind,vis,sky]){
  return [wind,vis==="10SM"?"P6SM":vis,sky];
}

// Score exactly the groups the student sees, including P6SM. Preserve
// the original token so an explanation can point back to the evidence.
export function classify([,visibility,sky]){
  const vis = visibility==="P6SM" ? Infinity : visibility.slice(0,-2).split(" ").reduce((sum,part)=>{
    const [n,d=1] = part.split("/");
    return sum+n/d;
  },0);
  const layer = sky.split(" ").find(g=>/^(BKN|OVC|VV)/.test(g));
  const ceiling = layer ? Number(layer.slice(-3))*100 : Infinity;
  const cc = ceiling<500?3:ceiling<1000?2:ceiling<=3000?1:0;
  const vc = vis<1?3:vis<3?2:vis<=5?1:0;
  const ceilText = layer ? ceiling.toLocaleString("en-US")+" ft" : "None";
  const visText = (visibility==="P6SM"?"Over 6":visibility.slice(0,-2))+" SM";
  return {cc,vc,category:Math.max(cc,vc),layer,ceilText,visText};
}

export function practiceReport(mode, index){
  const id=pick(sites), day=10+Math.floor(Math.random()*17);
  const stamp=h=>String(day+Math.floor(h/24))+pad(h%24);
  const state=conditions[index];
  if(mode==="metar"){
    const time=stamp(6+Math.floor(Math.random()*12))+"53Z";
    const groups=state.slice(0,3), rest=[state[3],"A"+pick(["2992","3001","2978","2965"])];
    return {heading:"METAR "+id+" "+time,lines:[{start:"",groups,rest}],active:0,question:"What’s the flight category?"};
  }
  // Each FM starts a new set of prevailing conditions. The question
  // includes the date so crossing midnight is unambiguous.
  const times=[12,pick([15,16,17]),pick([21,22,25])];
  const active=pick([0,1,2]);
  const when=times[active]+pick([0,1,2]);
  const others=shuffle(conditions.filter(c=>c!==state));
  const lines=times.map((time,i)=>({
    start:i?"FM"+stamp(time)+"00":"",
    groups:forecastGroups(i===active?state:others.pop()), rest:[]
  }));
  const at="day "+stamp(when).slice(0,2)+" at "+pad(when%24)+"00Z";
  return {heading:"TAF "+id+" "+day+"1130Z "+day+"12/"+(day+1)+"12",lines,active,question:"Which category is forecast for "+at+"?"};
}

export function mount(host,{draft={}}={}){
  const F=frame(host,{cls:"metar wxg ctrl-top"});
  F.root.insertBefore(F.ctrl,F.stage);
  let {mode="metar",deck=[],current,choice=null,right=0,total=0}=draft;
  const wrap=h("div",{class:"mt-wrap"});
  const tag=h("span",{class:"mt-tag"},"Practice only · fictional weather");
  const score=h("span",{class:"mt-prog"});
  const rep=h("div",{class:"wg-rep",tabindex:-1});
  const q=h("p",{class:"wg-q",id:"wg-question"});
  const group=h("div",{class:"wg-choices",role:"group","aria-labelledby":"wg-question"});
  const out=h("div",{class:"wg-out",role:"status"});
  const next=h("button",{class:"btn",type:"button",onclick:()=>{
    deal();
    revealInPlace(rep);
  }},"Next report →");
  chips(F.ctrl,[["metar","METAR"],["taf","TAF"]],mode,v=>{
    if (v!==mode) { mode=v; deal(); }
  },{label:"Report"});
  F.ctrl.append(score);
  const buttons=names.map((name,i)=>h("button",{class:"btn",type:"button",onclick:()=>{
    if(choice!=null) return;
    choice=i;
    total++;
    if(classify(current.lines[current.active].groups).category===choice) right++;
    draw();
    revealInPlace(out,{focus:null,preview:true});
  }},name));
  group.append(...buttons);
  const help=h("details",{class:"wg-key"},h("summary",{},"Category guide"));
  const table=h("table",{},h("thead",{},h("tr",{},["Category","Ceiling (ft)","Visibility (SM)"].map(t=>h("th",{scope:"col"},t)))));
  const limits=[["Over 3,000","Over 5"],["1,000–3,000","3–5"],["500 to <1,000","1 to <3"],["Below 500","Below 1"]];
  table.append(h("tbody",{},limits.map(([a,b],i)=>h("tr",{},h("th",{scope:"row"},names[i]),h("td",{},a),h("td",{},b)))));
  help.append(table,h("p",{},"Use the more restrictive of the ceiling and visibility categories. If there’s no ceiling, use visibility."));
  wrap.append(tag,rep,q,group,out,h("div",{class:"wg-more"},next,help),
    h("p",{class:"wg-foot"},"A category alone can’t tell you whether a flight is legal or safe. ",h("span",{class:"src"},"AIM 7-1 · 14 CFR 91.155")));
  F.stage.prepend(wrap);
  function deal(){
    if(!deck.length) deck=shuffle(conditions.map((_,i)=>i));
    current=practiceReport(mode,deck.pop());
    choice=null;
    draw();
  }
  function draw(){
    const {heading,lines,question,active}=current;
    const {category,cc,vc,layer,visText,ceilText}=classify(lines[active].groups);
    const answered=choice!==null;
    score.textContent=total?right+" / "+total+" correct":"Practice";
    rep.replaceChildren(h("div",{},heading));
    lines.forEach(({start,groups:[wind,vis,sky],rest},i)=>{
      const line=h("div",{class:"wg-line"});
      const add=(word,hot=false)=>line.append(h("span",{class:answered&&i===active&&hot?"acc":""},word)," ");
      if(start) add(start,true);
      add(wind);
      add(vis,true);
      for(const word of sky.split(" ")) add(word,word===layer);
      for(const word of rest) add(word);
      rep.append(line);
    });
    q.textContent=question;
    buttons.forEach((button,i)=>{
      button.setAttribute("aria-disabled",String(answered));
      button.setAttribute("aria-pressed",String(i===choice));
      button.classList.toggle("correct",answered&&i===category);
    });
    next.textContent=answered?"Next report →":"Skip report →";
    if(!answered) {
      out.replaceChildren(h("p",{},mode==="taf"?"Find the forecast period first. Each FM group starts new conditions.":"Find the ceiling and visibility. Which one limits the category?"));
      return;
    }
    const detail=(key,value,cat)=>h("div",{},h("span",{class:"label"},key),h("b",{},value),
      h("span",{},cat));
    const cue=!layer?"With no ceiling reported, use visibility.":cc===vc?"Both point to "+names[category]+".":(cc>vc?"The ceiling":"Visibility")+" sets the more restrictive category.";
    const timing=mode==="taf"?(active?"Use the period starting "+lines[active].start+". ":"Use the opening forecast, before the first FM group. "):"";
    const explain=layer?.startsWith("VV")?" Vertical visibility gives the ceiling here.":
      /FEW|SCT/.test(lines[active].groups[2])?" Few and scattered layers don’t set the ceiling.":"";
    out.replaceChildren(h("strong",{},(choice===category?"Correct":"Not quite")+" · "+names[category]),
      h("div",{class:"wg-metrics"},detail("Ceiling",ceilText,layer?names[cc]:"No limit"),detail("Visibility",visText,names[vc])),
      h("p",{},timing+cue+explain));
  }
  if(current) draw(); else deal();
  F.on(()=>Object.assign(draft,{mode,deck,current,choice,right,total}));
  return F;
}
