// Original U.S. practice reports. Keep weather, visibility and sky groups
// together so the randomizer cannot combine a clear sky with an obscuration
// or assign the wrong weather code to a visibility. FAA AIM 7-1.
import {frame, chips} from "./base.js?v=c2f8d58401";
import {h, shuffle} from "../core/util.js?v=c2f8d58401";
import {revealInPlace} from "./reveal-in-place.js?v=c2f8d58401";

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
  ["25010KT","6SM","HZ SCT025 OVC045","22/17"],
  ["02004KT","10SM","BKN030","19/13"],
  ["17008KT","5SM","HZ SCT020","25/13"],
  ["08010KT","3SM","-RA BR BKN015 OVC035","16/15"],
  ["11009KT","10SM","SCT006 OVC010","18/15"],
  ["09006KT","4SM","BR BKN025","13/12"],
  ["08004KT","1SM","BR OVC012","11/10"],
  ["26007KT","2SM","-RA BR SCT004 BKN022","20/19"],
  ["11006KT","1 1/2SM","BR BKN008","16/15"],
  ["01003KT","5SM","BR OVC005","12/11"],
  ["15005KT","6SM","BR BKN009","09/08"],
  ["00000KT","1/4SM","FG VV001","06/06"],
  ["03003KT","1/2SM","FG VV002","08/08"],
  ["19004KT","3/4SM","BR OVC006","08/07"],
  ["15003KT","3SM","BR OVC004","10/09"],
  ["25007KT","6SM","-SN SCT015 BKN030","M02/M05"],
  ["32012KT","1 1/2SM","-SN OVC010","M04/M05"],
  ["34010KT","3/4SM","-SN OVC008","M03/M04"],
  ["04008KT","2SM","FU SKC","24/07"],
  ["10005KT","4SM","HZ SCT012","24/11"],
  ["20006KT","10SM","SCT008 SCT020","18/15"]
];

// Three successive prevailing groups spanning a day. Let the same report
// appear at different points in the trend. Avoid three unrelated climates.
const trends=[
  [14,16,8,2], [15,17,7,4], [14,11,8,23], [15,16,12,7],
  [9,13,8,7], [11,13,4,2], [12,8,4,2], [15,9,8,7],
  [6,10,3,0], [9,6,8,7], [9,8,10,0],
  [20,19,18,3], [21,22,5,1], [4,3,0,1], [17,12,4,23]
];
function trendAt(index) {
  const series=pick(trends.filter(t=>t.includes(index)));
  const start=series.indexOf(index);
  const offset=pick([0,1].filter(n=>start>=n&&start<n+3));
  const next=series.slice(offset,offset+3);
  if(Math.random()<.5) next.reverse();
  return next;
}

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
  const period=trendAt(index);
  const active=period.indexOf(index);
  const when=times[active]+pick([0,1,2]);
  const prevailing=Number((state[0]==="00000KT"?conditions[period[1]][0]:state[0]).slice(0,3))||40;
  const lines=times.map((time,i)=>{
    const groups=forecastGroups(conditions[period[i]]);
    if(i!==active && groups[0]!=="00000KT"){
      const dir=(prevailing+(i-active)*pick([10,20])+359)%360+1;
      groups[0]=String(dir).padStart(3,"0")+groups[0].slice(3);
    }
    return {start:i?"FM"+stamp(time)+"00":"",groups,rest:[]};
  });
  const at="day "+stamp(when).slice(0,2)+" at "+pad(when%24)+"00Z";
  return {heading:"TAF "+id+" "+day+"1130Z "+day+"12/"+(day+1)+"12",lines,active,question:"Which category is forecast for "+at+"?"};
}

// The same scale serves as a reference before a choice and a worked
// comparison afterward. Labels and a marker carry the meaning without color.
const limits=[["Over 3,000","Over 5"],["1,000–3,000","3–5"],["500 to <1,000","1 to <3"],["Below 500","Below 1"]];
function categoryTable(result){
  const metric=(key,value)=>h("th",{scope:"col"},key,value?h("b",{},value):null);
  const table=h("table",{class:"wg-band","aria-label":"Flight category ranges"},
    h("thead",{},h("tr",{},
      h("th",{scope:"col"},"Category"),
      metric(result?"Ceiling":"Ceiling (ft)",result?.ceilText),metric(result?"Visibility":"Visibility (SM)",result?.visText))));
  function cell(text,on){
    return h("td",on?{class:"sets"}:{},on?h("span",{"aria-hidden":"true"},"✓ "):null,text,
      on?h("span",{class:"sr-only"}," (matches)"):null);
  }
  table.append(h("tbody",{},limits.map(([ceiling,vis],i)=>h("tr",{"data-cat":names[i]},
    h("th",{scope:"row"},h("span",{class:"wg-dot","aria-hidden":"true"}),names[i]),
    cell(ceiling,result?.layer && result.cc===i),cell(vis,result?.vc===i)))));
  return table;
}

// Swap only the coverage code in a single fictional observation. This is
// a comparison of two possible reports for the same time, not a forecast.
function cloudExample(broken){
  return {
    heading:"METAR KXQA 141853Z", active:0,
    lines:[{start:"",groups:["20006KT","10SM",broken?"BKN008":"SCT008"],rest:["18/15","A2992"]}],
    question:broken?"With 10SM visibility and BKN008 instead of SCT008, what’s the flight category?":"With 10SM visibility and SCT008 as the only clouds, what’s the flight category?",
    cloud:broken?"broken":"scattered"
  };
}

export function mount(host,{draft={},teaching=false,initial}={}){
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
    if (current.cloud==="scattered") {
      current=cloudExample(true);
      choice=null;
      draw();
    } else deal();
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
  function showGuide(answered,groups) {
    help.firstChild.textContent=answered?"Read the groups":"Category guide";
    if(!answered){
      help.replaceChildren(help.firstChild,categoryTable(),h("p",{},"Use the more restrictive category. With no ceiling, use visibility. Heights are feet above the ground."));
      return;
    }
    const [,vis,sky]=groups;
    const codes={HZ:"haze",BR:"mist",FG:"fog",FU:"smoke","-RA":"light rain","-SN":"light snow",SKC:"sky clear"};
    const words={FEW:"few",SCT:"scattered",BKN:"broken",OVC:"overcast",VV:"vertical visibility"};
    const decode=code=>{
      if(codes[code]) return codes[code];
      const group=code.slice(0,-3);
      return words[group]+" at "+(+code.slice(-3)*100).toLocaleString("en-US")+" ft AGL";
    };
    help.replaceChildren(help.firstChild, h("p",{},h("code",{},vis)," means ",vis==="P6SM"?"more than 6":vis.slice(0,-2)," statute mile"+(vis==="1SM"?"":"s")+"."),
      ...sky.split(" ").map(code=>h("p",{},h("code",{},code)," means "+decode(code)+".")));
  }
  wrap.append(tag,rep,q,group,out,h("div",{class:"wg-more"},next,help),
    h("p",{class:"wg-foot"},"A category alone can’t tell you whether a flight is legal or safe. ",h("span",{class:"src"},"AWH 3.4 · 14 CFR 91.155")));
  F.stage.prepend(wrap);
  function deal(){
    if(!deck.length) deck=shuffle(conditions.map((_,i)=>i));
    current=practiceReport(mode,deck.pop());
    choice=null;
    draw();
  }
  function draw(){
    const {heading,lines,question,active}=current;
    const result=classify(lines[active].groups),{category,cc,vc,layer}=result;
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
    showGuide(answered,lines[active].groups);
    next.textContent=current.cloud==="scattered"?"Change to BKN →":answered?"Next report →":"Skip report →";
    if(!answered) {
      out.replaceChildren(h("p",{},mode==="taf"?"Find the forecast period first. Each FM group starts new conditions.":"Find the ceiling and visibility. Which one limits the category?"));
      return;
    }
    const cue=!layer?"With no ceiling reported, use visibility.":cc===vc?"Both point to "+names[category]+".":(cc>vc?"The ceiling":"Visibility")+" sets the more restrictive category.";
    const timing=mode==="taf"?(active?"Use the period starting "+lines[active].start+". ":"Use the opening forecast, before the first FM group. "):"";
    const explain=layer?.startsWith("VV")?" Vertical visibility gives the ceiling here.":
      /FEW|SCT/.test(lines[active].groups[2])?" Few and scattered layers don’t set the ceiling.":"";
    out.replaceChildren(h("strong",{},(choice===category?"Correct":"Not quite")+" · "+names[category]),
      categoryTable(result),
      h("p",{},timing+cue+explain));
  }
  // Match a practice report by its sky groups so reordering the deck
  // won't change the example. Leave the rest available for the next deal.
  if(!current && !deck.length && initial?.sky){
    const first=conditions.findIndex(c=>c[2]===initial.sky);
    if(first>=0){
      current=practiceReport(mode,first);
      deck=shuffle(conditions.map((_,i)=>i).filter(i=>i!==first));
    }
  }
  if((teaching || initial?.cloudPair) && !current && mode==="metar") current=cloudExample(false);
  if(current) draw(); else deal();
  F.on(()=>Object.assign(draft,{mode,deck,current,choice,right,total}));
  return F;
}
