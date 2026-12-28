// One setting relates a rate, a quantity and elapsed minutes.
// All values stay unrounded through the time, fuel and reserve calculations.
import {frame,slider,chips} from "./base.js?v=0e62e41bda";
import {s} from "../core/util.js?v=0e62e41bda";
import {line,dot,path,group,label,box,many,ink,dim,blue,gold,digits,grid} from "./plot.js?v=0e62e41bda";
import {edge,steel,shadow} from "./drafting.js?v=0e62e41bda";

export const dialAngle=v=>(Math.log10(v)-Math.floor(Math.log10(v)))*360;
const one=v=>Number(v.toFixed(1));
const gal=v=>Number(v.toFixed(3))+" gal";
const hm=m=>Math.round(m)<60?Math.round(m)+" min":Math.floor(Math.round(m)/60)+" h "+digits(Math.round(m)%60)+" min";
export function compute({mode,gs,dist,gph,night,observed,elapsed}){
  const fuel=mode==="fuel",speed=mode==="speed";
  const rate=speed?observed*60/elapsed:fuel?gph:gs;
  const mins=speed?elapsed:dist*60/gs;
  const outer=speed?observed:fuel?mins/60*rate:dist;
  const reserve=(night ? .75 : .5)*gph;
  return {rate,mins,outer,reserve,minimum:Math.ceil((outer+reserve)*10-1e-8)/10};
}
// Use tenths, fifths and halves as the ticks get closer together.
// Inner labels turn with the disk, as they do on a circular slide rule.
const fixedNumbers=[10,11,12,14,16,18,20,22,25,30,35,40,45,50,60,70,80,90];
const rotatingNumbers=[10,12,14,17,20,24,28,33,40,50,60,70,80];
function ring(inner){
  let ticks="";
  const r=125;
  for(let d=100;d<1000;d+=d<200?1:d<500?2:5){
    const major=d%10===0,mid=d%5===0;
    const n=major?(d%50?9:12):mid?6:3.5;
    ticks+=group(line(0,-r,0,-r+(inner?n:-n),major?ink:steel,major?1.25:.73),0,0,dialAngle(d/10));
  }
  return ticks+(inner?rotatingNumbers:fixedNumbers).map(n=>group(label(0,inner?-99:-141,n,inner?(n===60?gold:blue):ink,"middle",14),0,0,dialAngle(n))).join("")+
    (inner?group(path("M-6 -112L0 -125 6 -112Z",gold,1,gold),0,0,dialAngle(60)):"");
}
function instrument(){
  return grid(6,4,348,324,12,12)+group(
    dot(0,0,161,shadow,edge,1.5)+dot(0,0,157,"#18283b",steel,1)+
    dot(0,0,125,"#0d1929",ink,1)+ring(false)+dot(0,0,91,"#152b40",edge)+dot(0,0,85,shadow,steel,1)+
    many(4,i=>group(dot(0,-88,3.8,shadow,steel)+line(-2,-89,2,-87,steel,1),0,0,45+90*i)),180,166);
}
const readDigit=v=>{
  // The face repeats every factor of ten. A label of 10 can also stand
  // for 1, 100 or 1,000. Show the printed digits and the actual value.
  const d=10**(dialAngle(v)/360+1);
  return one(d)===100?10:one(d);
};
export function mount(host,{draft={},initial}={}){
  const F=frame(host,{cls:"wx-view e6b-face capin",heading:true,corners:{tl:"E6B · computer side",tr:"Practice dial"}});
  F.stage.style.aspectRatio="360 / 334";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 334",role:"img"},F.stage);
  svg.innerHTML=instrument();
  const inner=s("g",{},svg);inner.innerHTML=ring(true);
  const glass=s("g",{transform:"translate(180 166)"},svg);
  let {mode="time",night=false}={...initial,...draft};
  chips(F.ctrl,[["time","Time"],["speed","Groundspeed"],["fuel","Fuel needed"]],mode,v=>{mode=v;draw();},{label:"Solve for"});
  const knob=(key,label,min,max,step,fallback,unit)=>slider(F.ctrl,{label,min,max,step,value:draft[key]??initial?.[key]??fallback,fmt:n=>n+" "+unit,oninput:draw});
  // Keep the usual five-unit steps unless a short leg or a measured
  // groundspeed would snap to the wrong value in the range input.
  const stepFor=value=>value%5?1:5;
  const speedKnob=knob("gs","Groundspeed",60,160,stepFor(draft.gs??initial?.gs),100,"kt");
  const distStart=draft.dist??initial?.dist;
  const distance=knob("dist","Distance",distStart<20?10:20,200,stepFor(distStart),120,"NM");
  const observedKnob=knob("observed","Checkpoints",10,40,1,24,"NM"),elapsedKnob=knob("elapsed","Elapsed",10,30,1,16,"min");
  const flow=knob("gph","Fuel flow",6,12,.5,8.5,"gal/h");
  const reserveChoice=chips(F.ctrl,[["day","Day · 30 min"],["night","Night · 45 min"]],night?"night":"day",v=>{night=v==="night";draw();},{label:"VFR airplane reserve"});
  function draw(){
    const fuel=mode==="fuel",speed=mode==="speed";
    for(const k of [speedKnob,distance])k.el.hidden=speed;
    for(const k of [observedKnob,elapsedKnob])k.el.hidden=!speed;
    flow.el.hidden=reserveChoice.el.hidden=!fuel;
    const [gs,dist,observed,elapsed,gph]=[speedKnob,distance,observedKnob,elapsedKnob,flow].map(i=>i.value);
    Object.assign(draft,{gs,dist,observed,elapsed,gph,mode,night});
    const {rate,outer,mins,reserve,minimum}=compute(draft);
    const offset=dialAngle(rate)-dialAngle(60);
    inner.setAttribute("transform","translate(180 166) rotate("+offset+")");
    const ray=dialAngle(outer),a=dialAngle(rate);
    const title=fuel?"LEG FUEL":speed?"SPEED":"EN ROUTE";
    const answer=speed?one(rate)+" kt":fuel?gal(outer):hm(mins);
    const above=fuel?answer:outer+" NM",below=one(mins)+" min";
    // A thin hairline through both values. Keep the rate triangle distinct
    // when a one-hour leg puts the cursor at the same angle.
    glass.innerHTML=group(path("M-4 -155H4L2 -92H-2Z","none",0,blue+"29")+
      line(0,-139,0,-111,blue,1.9)+path("M-5 -160L0 -154 5 -160Z",blue,1,blue)+
      path("M-5 -86L0 -93 5 -86Z",blue,1,blue),0,0,ray)+
      group(path("M-6 -161L0 -154 6 -161Z",gold,1,gold),0,0,a)+
      label(0,-57,title,dim,"middle",13)+
      label(0,-27,answer,gold,"middle",answer.length>8?19:21)+line(-62,-13,62,-13,edge)+
      label(-68,10,"OUT",ink,"start",13)+label(68,10,above,ink,"end",15)+
      label(-68,32,"IN",blue,"start",13)+label(68,32,below,blue,"end",15)+
      label(0,58,"▲ "+one(rate)+(fuel?" gal/h":" kt"),gold,"middle",14);
    const eq=speed?observed+" NM in "+elapsed+" min":dist+" NM at "+gs+" kt";
    F.caption(eq,fuel?answer+" + "+gal(reserve)+" reserve":speed?answer:"ETE "+answer);
    const set=speed?"Match "+observed+" NM outside to "+elapsed+" minutes inside. Read speed above the gold 60 arrow.":
      "Set the gold 60 arrow under "+rate+(fuel?" gal/h":" kt")+" on the outside. "+
      (fuel?"Find "+below+" on the inside and read gallons outside.":"Find "+dist+" NM on the outside and read minutes inside.");
    const estimate=speed?"In one hour you’d travel about "+one(rate)+" NM. The dial shows "+readDigit(rate)+" at the arrow.":
      fuel?"Allow "+minimum.toFixed(1)+" gal for this leg and the "+(night?"night":"day")+" reserve at this flow, rounded up to a tenth from the unrounded time and flow. Plan separately for taxi, climb, delays and extra margin.":
      "The dial shows "+readDigit(outer)+" over "+readDigit(mins)+". Estimate first to place the decimal. Switch to Fuel needed to use this leg time.";
    F.explain("<p>"+set+"</p><p class='assumptions'>"+estimate+"</p>");
    svg.setAttribute("aria-label",eq+". "+title+" "+answer+". "+set);
  }
  draw();
  return F;
}
