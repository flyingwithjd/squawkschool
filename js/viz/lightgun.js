// Aircraft column of 14 CFR 91.125. AIM 4-2-13 distinguishes arrivals
// from departures when acknowledging the tower in daylight.
import { frame, chips, svg } from "./base.js?v=c7741bf882";
import { h, s, shuffle } from "../core/util.js?v=c7741bf882";
import { aircraft, halo } from "./drafting.js?v=c7741bf882";
import { path, line, box, dot, many, dim, ink } from "./plot.js?v=c7741bf882";
import { responsive } from "./phone.js?v=c7741bf882";

const red="#ff656b",green="#66f5a3",white="#fff6da";
const signals = {
  sg: ["Steady green",green,"Cleared for takeoff","Cleared to land"],
  fg: ["Flashing green",green,"Cleared to taxi","Return for landing"],
  sr: ["Steady red",red,"Stop","Give way and continue circling"],
  fr: ["Flashing red",red,"Taxi clear of the runway in use","Airport unsafe. Do not land."],
  fw: ["Flashing white",white,"Return to your starting point","No airborne meaning"],
  rg: ["Alternating red and green",red,"Exercise extreme caution","Exercise extreme caution"]
};
const keys=Object.keys(signals);
const positions=[["ground","On the ground"],["air","In flight"]];
const meaning=(where,k)=>signals[k][where==="ground"?2:3];
const column=(where,k)=>where==="ground"?["At the hold line","On the taxiway","On the ground","On the runway","On the taxiway","On the ground"][keys.indexOf(k)]:"In flight";
const caution={
  sg:["Steady green clears a ground aircraft for takeoff. Flashing green would only allow taxi.","A steady green is your landing clearance. Continue only if it’s safe."],
  fg:["Stay clear of runways without specific authorization. Resolve any uncertainty about your route.","Return for landing and keep watching the tower. Look for a steady green landing clearance."],
  sr:["Stop. Flashing red would tell you to clear the runway in use.","Keep circling and give way to other traffic. Flashing red would mean the airport is unsafe."],
  fr:["Taxi clear of the runway in use. Steady red would mean stop.","The airport is unsafe. Do not land. Steady red would tell you to give way and keep circling."],
  fw:["Go back to your starting point on the airport.","This is a ground signal. Check whether the signal is meant for you. You have no landing clearance from it."],
  rg:["Look for a hazard. This warning grants no movement clearance.","Look for a hazard. The warning does not clear you to land."]
};
const tower=path("M284 167L290 77H310L318 167Z",dim,1,"#162739")+
  path("M288 108H313M286 135H315M293 166L296 81M305 81L309 166","#48647e",.8)+
  path("M274 72H326L311 83H289Z M273 48H327L323 53H277Z",dim,.9,"#33465e")+
  path("M276 54H324L319 71H281Z","#84add0",1,"#0c1a27")+
  path("M289 54L291 70 M301 54V70M313 54L311 70M271 72H329M298 48V27M307 48V39M292 33H305",dim,.9)+
  dot(298,27,1.3,red);
const field=path("M0 151L18 140 45 151 95 128 136 151 187 134 202 138 236 122 282 140 296 132 337 141 360 126V169H0Z","#2d415a",.9,"#122338")+
  path("M0 161L45 155 81 157 124 151 162 143 217 158 252 146 304 158 360 146V169H0Z","#374d68",.8,"#172737")+
  path("M212 163V149L228 142 244 149V163M246 163V154H278V163","#556982",1,"#12202f")+
  box(216,151,24,11,"#182335","#435e7b",0)+
  many(5,i=>line(220+i*4,152,220+i*4,161,"#506884",.7))+
  box(0,163,360,29,"#192738","none",0)+line(0,163,360,163,"#7f98b3",1)+
  many(10,i=>halo(14+i*36,163,6,white))+line(0,180,360,180,"#778fac",1.5,"30 22")+
  line(0,190,360,190,"#57718d",1);
const indicator=(color)=>dot(282,62,23,color+"12")+dot(282,62,16,color+"24")+
  dot(282,62,10,color+"4a")+dot(282,62,7,color)+dot(282,62,3.5,white);

export const mount=responsive(build);
function build(host,opts,_phone,saved){
  const F=frame(host,{cls:"capin light-gun",heading:true,corners:{tl:"Tower signals",tr:"AIM 4-3-13"}});
  F.stage.style.aspectRatio="360/192";
  const el=svg(F.stage,"0 0 360 192");
  s("g",{},el).innerHTML=field+tower;
  const rays=s("g",{},el),plane=s("g",{class:"gun-aircraft"},el);
  plane.innerHTML=aircraft(0,0,172);
  const result=h("span",{role:"status",class:"gun-result"});
  const place=s("text",{"font-size":14,"text-anchor":"middle",x:94,fill:ink},el);
  const strip=h("div",{class:"viz-key gun-key","aria-live":"polite"});
  F.stage.after(strip);
  const settings=h("div",{class:"gun-options"}),choices=h("div",{class:"gun-choices"});
  const mode=h("button",{type:"button",class:"chip gun-test"});
  const next=h("button",{type:"button",class:"chip gun-next"},"Next signal →");
  F.ctrl.append(settings,choices,result,h("div",{class:"gun-round"},mode,next));
  let where=saved.where??opts.where??"ground",k=saved.k??"fg",round=saved.round??null;
  const position=chips(settings,positions,where,v=>{where=v;show()},{label:"Where you are"});
  const pattern=chips(settings,keys.map(key=>[key,signals[key][0]]),k,v=>{k=v;show()},{label:"Signal"});
  const card=()=>round?.cards[round.i]??[where,k];
  function show(){
    const [location,key]=card(),[name,color]=signals[key],ground=location==="ground";
    const flash=key.startsWith("f"),alt=key==="rg",context=column(location,key);
    el.setAttribute("aria-label",context+". "+name);
    el.dataset.signal=key;
    el.dataset.location=location;
    const y=ground?142:69;
    plane.setAttribute("transform",`translate(96 ${y}) rotate(${ground?0:-2})`);
    place.textContent=context;
    place.setAttribute("y",ground?97:114);
    const beam=c=>path(`M282 62L109 ${y-26}V${y+16}Z`,"none",0,c+"17")+indicator(c);
    rays.innerHTML=`<g class="gun-primary">${beam(color)}</g>`+(alt?`<g class="gun-second">${beam(green)}</g>`:"");
    const samples=h("span",{class:"gun-samples","aria-hidden":"true"});
    for(let i=0;i<6;i++)samples.append(h("i",{style:"background:"+(i%2?(flash?"transparent":alt?green:color):color)}));
    strip.replaceChildren(h("b",{},name),samples);
    settings.hidden=!!round;choices.hidden=!round;
    mode.textContent=round?"Explore signals":"Test yourself";
    next.hidden=!round?.answer;
    if(round)ask(key,location);
    const solution=meaning(location,key);
    result.textContent=round?.answer?(round.answer===key?"Correct. ":"Check again. ")+solution:"";
    if(round&&!round.answer){
      F.caption("","");
      F.explain("");
      return;
    }
    if(round)F.caption("","");
    else F.caption(context,solution);
    const ack=key==="fw"&&!ground?"":(ground?
      " In daylight, move the ailerons or rudder to acknowledge on the ground.":
      " In daylight in flight, rock the wings to acknowledge when safe.")+
      " At night, blink the landing or navigation lights.";
    F.explain(caution[key][ground?0:1]+ack+' <span class="src">AIM 4-2-13, 4-3-13 · 14 CFR 91.125</span>');
  }
  function ask(key,location){
    choices.replaceChildren(h("span",{class:"label"},`${round.i+1} / ${round.cards.length} · What does it mean?`));
    // Each distractor belongs to this same column. Seeing an airborne
    // clearance among two ground actions must not give away the answer.
    round.order??=shuffle([key,...shuffle(keys.filter(x=>x!==key)).slice(0,2)]);
    for(const id of round.order){
      const button=h("button",{type:"button",class:"chip","data-key":id},meaning(location,id));
      if(round.answer){
        button.disabled=true;
        if(id===key||id===round.answer){
          const correct=id===key;
          button.classList.add(correct?"right":"missed");
          button.prepend(correct?"✓ ":"× ");
        }
      }else button.onclick=()=>{
        round.answer=id;
        show();
        next.focus({preventScroll:true});
      };
      choices.append(button);
    }
    next.textContent=round.i+1===round.cards.length?"Finish set":"Next signal →";
  }
  function advance(start){
    if(start){
      round={i:0,cards:shuffle(positions.flatMap(([loc])=>keys.map(id=>[loc,id])))};
    }else if(round.i+1<round.cards.length){
      round.i++;round.order=null;round.answer=null;
    }else round=null;
    show();
    (round?choices.querySelector("button"):mode).focus({preventScroll:true});
  }
  mode.onclick=()=>{if(round){round=null;show()}else advance(true)};
  next.onclick=()=>advance(false);
  // The exploratory selections are untouched during the mixed practice.
  show();
  return {snapshot:()=>({where:position.value,k:pattern.value,round}),destroy:()=>F.destroy()};
}
