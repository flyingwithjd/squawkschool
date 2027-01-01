// GL18. Keep the airplane moving while the pilot considers a return.
// A seven-minute step takes five minutes to retrace in this wind. The
// turn and arrival allowance is the same in all six comparisons.
import {frame, row, chips} from "./base.js?v=9342e66129";
import {h, s} from "../core/util.js?v=9342e66129";
import {box, path, dot, arrow, line, group, label, many, digits, ink, dim, gold, blue, red} from "./plot.js?v=9342e66129";
import {shadow, edge, overhead, halo} from "./drafting.js?v=9342e66129";
import {hills, road, river, town, lake, runwayIcon} from "./map-ink.js?v=9342e66129";

const start=19*60+27, night=20*60, home=35, birch=45, allowance=8;
const airspeed=90, wind=15, outbound=airspeed-wind, inbound=airspeed+wind;
const usable=15, flow=9, goal=60;
const time=m=>digits(Math.floor(m/60))+":"+digits(m%60);
const gallons=m=>(m*flow/60).toFixed(2).replace(/0$/,"");

export function returnPlan(pastA,traffic){
  const extra=pastA*outbound/60;
  const nm=home+extra, back=60*nm/inbound, retrace=60*extra/inbound;
  const trip=pastA+back+allowance+traffic;
  const left=usable*60/flow-trip;
  return {pastA,traffic,nm,back,retrace,trip,left,margin:left-goal,
    landing:time(start+trip),fuel:gallons(left),later:pastA+retrace};
}

const west=36, east=324, scale=(east-west)/(home+birch), fix=west+home*scale;
const tag=(x,y,w,t,c=ink)=>box(x-w/2,y-17,w,23,shadow,edge)+label(x,y,t,c,"middle",16);
const ground=box(0,0,360,170,"#142730","none",0)+
  hills(93,5,.78,-22)+hills(318,145,.85,12)+hills(5,155,.59,80)+
  road("M-5 111L41 81 84 85 127 55 180 59 222 87 263 87 309 60 370 44")+
  road("M84 -8L119 20 127 55 119 95 146 152")+
  river("M235 -8Q222 15 248 44T251 87Q218 108 248 158",5)+
  river("M248 44Q223 30 198 46T118 60L55 8",1.9)+lake(269,50,.53,10)+
  town(51,77,.69,-24)+town(192,62,.51,8)+town(308,56,.48,-13)+
  box(7,7,142,24,shadow,edge)+arrow(39,19,16,19,blue,2.1,7)+label(94,24,"Wind 15 kt",blue,"middle",16)+
  runwayIcon(339,20,90,dim,11)+tag(238,25,166,"Cedar · MIRL U/S",red)+
  line(west,87,east,87,shadow,5)+line(west,87,east,87,dim,1.6,"5 5")+
  arrow(254,87,309,87,dim,1.8,8)+box(247,75,55,24,shadow)+label(274,92,outbound+" kt",ink,"middle",16)+
  runwayIcon(east,87,75,dim,11)+tag(284,55,137,"Birch · unlit",red)+
  tag(62,55,110,"Home · lit",blue)+tag(fix,55,29,"A")+
  line(fix,61,fix,87,ink,1.3);

function route({pastA,traffic,nm,back,retrace}){
  const x=west+nm*scale;
  // Separate the tracks vertically to show the two passes over the same
  // ground. Only the along-track distances use the map scale.
  const turn="M"+x+" 87a16 16 0 0 1 0 32H68Q36 119 36 87";
  return ground+
    path(turn,shadow,5)+path(turn,blue,2.6)+arrow(109,119,91,119,blue,2.6,9)+
    (pastA?line(fix,87,x,87,gold,3)+dot(fix,87,4,ink,shadow)+
      line(fix,92,fix,116,dim,1,"3 3")+arrow(x,119,fix,119,gold,3,8)+
      line(x,119,244,119,gold,1.3,"3 3")+tag(299,124,112,retrace+" min to A",gold):"")+
    dot(x,87,18,shadow,gold,1.6)+overhead(x,87,38,90)+
    halo(west,87,32,blue)+runwayIcon(west,87,90,blue,12)+
    (traffic?line(50,87,60,87,gold,1.4)+tag(96,92,73,"+7 min",gold):"")+
    tag(180,155,322,nm+" NM home · "+back+" min at "+inbound+" kt",blue);
}

function timeline({trip,landing,fuel,left,later,traffic}){
  // One local hour starting at A. Mark the end of evening civil twilight,
  // independent of when the pilot turns or how much fuel is left.
  const at=m=>18+m*5.4, dusk=at(night-start), x=at(trip);
  // Keep the immediate, no-delay return visible as the baseline.
  const extra=later+traffic, baseline=at(trip-extra);
  const difference=extra?line(baseline,39,x,39,gold,2.2)+dot(baseline,39,3.5,ink,shadow):"";
  const marker=group(line(0,32,0,52,shadow,5)+line(0,32,0,52,gold,2.6)+
    path("M0 49l-6 8h12Z",gold,1,gold),x,0);
  return group(box(0,0,360,115,shadow,"none",0)+line(0,0,360,0,edge)+
    label(16,23,"A · "+time(start),ink,"start",16)+label(dusk,23,"Night · "+time(night),ink,"middle",16)+
    label(344,23,time(start+60),dim,"end",16)+
    box(18,33,dusk-18,13,"#795032","none",2)+box(dusk,33,342-dusk,13,"#293e65","none",2)+
    many(13,i=>line(at(5*i),36,at(5*i),44,dim,1))+
    line(dusk,28,dusk,51,ink,2)+difference+'<g class="landing-time">'+marker+'</g>'+
    label(16,76,extra?"Home · +"+extra+" min":"Land at home",dim,"start",16)+label(344,76,"Usable fuel left",dim,"end",16)+
    label(16,105,landing,gold,"start",22)+label(344,105,fuel+" gal · "+left+" min",ink,"end",20),0,170);
}

export function mount(host,{teaching=false}={}){
  const f=frame(host,{cls:"wx-view diversion-budget capin",heading:true,
    corners:{tl:"Return to a lit field",tr:"PHAK 16"}});
  f.stage.style.aspectRatio="360 / 285";
  const chart=s("svg",{class:"full",role:"img",viewBox:"0 0 360 285"},f.stage);
  const turn=chips(row(f.ctrl,"Turn back"),[[0,"At A"],[7,"+7 min"],[14,"+14 min"]],0,draw,
    {label:"Turn back after flying past A toward Birch"});
  const delay=chips(row(f.ctrl,"Traffic at home"),[[0,"No delay"],[7,"7 min delay"]],0,draw,
    {label:"Extra time in the pattern at home"});
  // The teaching view hides the debrief until the student asks for it.
  // Keep the inputs to the calculation available before that reveal.
  const setup="Assume 15 usable gal at A (100 min at 9 gal/h), 90 kt true airspeed and steady wind. Add 8 min for the turn and arrival, plus any traffic delay.";
  if(teaching)f.ctrl.append(h("div",{class:"assumptions"},setup));
  const status=h("span",{class:"sr-only",role:"status","aria-atomic":"true"});
  f.ctrl.append(status);
  function draw(){
    const plan=returnPlan(turn.value,delay.value);
    const {pastA,traffic,nm,back,retrace,landing,fuel,left,later,margin}=plan;
    const result=margin>0?margin+" min above your goal":margin<0?-margin+" min below your goal":"Exactly at your goal";
    const why=pastA?
      "You fly "+(nm-home)+" NM past A. The gold arrow shows the "+retrace+" minutes to retrace those miles with a tailwind. "+
      (traffic?"With traffic, you lose "+pastA+" + "+retrace+" + "+traffic+" = "+(later+traffic)+" minutes.":
        "That costs "+pastA+" + "+retrace+" = "+later+" minutes, or "+gallons(later)+" gal."):
      traffic?"Seven minutes of traffic cost 1.05 gal. Remove the delay and try flying seven minutes farther toward Birch instead.":
        "The wind that slows you to 75 kt toward Birch gives you 105 kt going home. You need 20 minutes to get back, plus 8 to turn and land.";
    chart.innerHTML=route(plan)+timeline(plan);
    const comparison=later+traffic?" This is "+(later+traffic)+" minutes later than turning at A with no delay.":"";
    const summary="Estimated landing at "+landing+" with "+fuel+" usable gallons or "+left+" minutes left."+comparison+" "+result+".";
    chart.setAttribute("aria-label","Birch has no runway lights and Cedar’s are out. You reach A at 19:27. A 15-knot headwind gives you 75 knots toward Birch. "+
      (pastA?"Turn after "+pastA+" more minutes toward Birch. ":"Turn back at A. ")+
      "The "+nm+" nautical miles to a lighted home field at 105 knots take "+back+" minutes. Allow 8 minutes for the turn and arrival, plus "+
      traffic+" minutes of traffic delay. Civil twilight ends at 20:00 local. Your personal goal is 60 minutes left. "+summary);
    status.textContent=summary;
    f.caption("Personal goal · 60 min at landing",result);
    f.explain("<p>"+why+(margin<0?" Ask ATC early about closer lighted fields.":"")+
      (later+traffic?" The white dot marks the arrival if you turn at A with no delay.":"")+
      "</p>"+(teaching?"":"<p class='assumptions'>"+setup+"</p>"));
  }
  draw();
  return f;
}
