// Aircraft column of 14 CFR 91.125. AIM 4-2-13 distinguishes arrivals
// from departures when acknowledging the tower in daylight.
import { frame, chips, svg } from "./base.js?v=c7741bf882";
import { h, s, shuffle } from "../core/util.js?v=c7741bf882";
import { aircraft, halo, shadow, steel, edge, pine, hangar } from "./drafting.js?v=c7741bf882";
import { path, line, box, dot, many, dim, ink, group } from "./plot.js?v=c7741bf882";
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
// In this side view the tower is on grass beyond the lights. The gear
// touches the illuminated pavement, with the cab and signal clear above it.
const tower=path("M284 145L290 77H310L318 145Z",dim,1,"#162739")+
  path("M285 144L290 82H295L293 144Z",edge,.55,"#284261")+
  path("M288 108H313M286 135H315M293 143L296 81M305 81L309 143",edge,.8)+
  many(4,i=>box(299,91+i*12,4,7,shadow,steel,.6))+
  path("M274 72H326L311 83H289Z M273 48H327L323 53H277Z",dim,.9,"#33465e")+
  path("M276 54H324L319 71H281Z","#84add0",1,"#0c1a27")+
  path("M294 54H324L319 66Z","none",0,"#1f3a57")+
  path("M289 54L291 70 M301 54V70M313 54L311 70M271 72H329M298 48V27M307 48V39M292 33H305",dim,.9)+
  dot(298,27,1.3,"#728daa");
const field=path("M0 133L18 122 45 133 95 113 136 133 187 116 202 120 236 102 282 122 296 114 337 123 360 108V150H0Z","#2d415a",.9,"#122338")+
  path("M0 140L45 135 81 137 124 131 162 123 217 138 252 126 304 138 360 126V150H0Z","#374d68",.8,"#172737")+
  many(42,j=>pine(8.8*j,141,.33+(j*5%7)*.08,edge,"#122538"))+
  hangar(213,140,1.18)+hangar(254,140,.87)+
  box(0,140,360,52,"#0e202b","none",0)+line(0,140,360,140,edge,.9)+tower;

// The image is a 1260 × 420 orthographic profile. Both tire contact
// patches land on row 400. Place the shadows at their two axle stations.
const span=172,center=96,pad=173;
function pavement(kind,ground){
  const taxi=kind!=="runway",hold=kind==="hold";
  const yellow="#ebc757",lamp=taxi?"#80bcff":white;
  const stripes=hold?
    path("M182 155H205L226 191H183Z",shadow,.9,shadow)+
    many(4,j=>line(185+j*5,155,188+j*11,191,yellow,2.9,j<2?"":"5 4")):"";
  const turn=taxi?path("M0 172H182M221 172H360",yellow,1.7)+
    (hold?"":line(182,172,221,172,yellow,1.7)):
    line(0,172,360,172,dim,2.3,"32 21");
  const contact=ground?[455,227].map((px,i)=>{
    const tx=center+(630-px)*span/1260;
    return group(`<ellipse cx="0" cy="0" rx="${i?8:9}" ry="1.8" fill="#070e18"/>`+
      dot(0,i?-3.6:-4.4,i?3.45:4.25,shadow),tx,pad);
  }).join(""):"";
  return box(0,154,360,38,taxi?"#192a3f":"#273749","none",0)+
    line(0,154,360,154,steel,.85)+line(0,191,360,191,steel,.85)+
    many(7,j=>line(160+(j-3)*46,155,160+(j-3)*79,192,"#31455a",.75))+
    turn+stripes+many(8,j=>{
      const x=12+46*j;
      return line(x,150,x,154,steel,1)+halo(x,150,6,lamp)+dot(x,150,1.1,lamp);
    })+contact;
}
const indicator=(color)=>dot(282,62,23,color+"12")+dot(282,62,16,color+"24")+
  dot(282,62,10,color+"4a")+dot(282,62,7,color)+dot(282,62,3.5,white);

export const mount=responsive(build);
function build(host,opts,_phone,saved){
  const F=frame(host,{cls:"capin light-gun",heading:true,corners:{tl:"Tower signals",tr:"AIM 4-3-13"}});
  F.stage.style.aspectRatio="360/192";
  const el=svg(F.stage,"0 0 360 192");
  s("g",{},el).innerHTML=field;
  const groundView=s("g",{class:"gun-surface"},el);
  const rays=s("g",{},el),plane=s("g",{class:"gun-aircraft"},el);
  plane.innerHTML=path("M-77 -1L-76 -23H-65L-44 0L-11 -4L15 -14H29L42 -5L71 -2L75 7L63 12L40 14L4 13Z","none",0,"#101d30")+
    aircraft(0,0,span).repeat(2);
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
    const y=ground?pad-190*span/1260:64;
    const surface=!ground||key==="fr"?"runway":key==="sg"?"hold":"taxiway";
    groundView.dataset.surface=surface;
    groundView.innerHTML=pavement(surface,ground);
    plane.setAttribute("transform",`translate(${center} ${y}) rotate(${ground?0:-2})`);
    place.textContent=context;
    place.setAttribute("y",ground?92:109);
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
