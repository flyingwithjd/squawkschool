// AWH 12–13. Idealized constant rates, no mixing. Compare both
// temperatures at one height and keep those readings still during motion.
import {slider, chips, sceneClock} from "./base.js?v=026efb1c50";
import {weatherWindow} from "./weather-window.js?v=026efb1c50";
import {reduced} from "../core/util.js?v=026efb1c50";
import {line,path,label,box,arrow,blue,gold,dim,ink,many,dot,green} from "./plot.js?v=026efb1c50";
import {hangar,pine,edge,halo} from "./drafting.js?v=026efb1c50";

const surface=20, lift=3; // °C, thousands of feet
const x=t=>130+(t+5)*5.85;
const y=k=>218-k*25;
const celsius=t=>t+" °C";
const rate=value=>value===0?"No change":(value<0?"Warms ":"Cools ")+celsius(Math.abs(value));

export function compare(env,sat) {
  const lapse=sat?1.5:3;
  const air=surface-lift*env, parcel=surface-lift*lapse;
  const difference=parcel-air;
  const change=difference>0?"keeps rising":difference<0?"sinks back":"stays level";
  const contrast=difference?celsius(Math.abs(difference))+(difference>0?" warmer":" colder"):"Same temperature";
  return {lapse,air,parcel,difference,change,contrast};
}

const ground=path("M0 186L15 166 31 182 40 179 72 207 95 200 118 209V218H0Z","#436280",1,"#1a3047")+
  path("M15 167L11 190 25 182 44 203 56 206M93 202L81 212",edge,1)+
  hangar(37,218,.76)+pine(10,218,1.3)+pine(25,218,.88)+pine(69,218,.63)+line(0,218,345,218,edge);
const readout=(left,title,t,c)=>box(left,9,164,43,c+"0a",c+"4f",6)+
  label(left+10,37,title,c,"start",15)+label(left+154,38,celsius(t),ink,"end",19);

function chart(env,state) {
  const {air,parcel,difference,lapse,contrast}=state;
  const gap=dot(x(air),y(3),4.4,blue,"#0a1422",1.6)+
    dot(x(parcel),y(3),6.2,difference?gold:"#0000",difference?"#0a1422":gold,2);
  const outcome=difference===0?line(70,y(3),110,y(3),green,3):
    arrow(93,y(3)+Math.sign(difference)*13,93,y(3)-Math.sign(difference)*49,gold,2.5,8);
  return readout(12,"Air",air,blue)+readout(184,"Parcel",parcel,gold)+
    ground+
    many(5,i=>line(119,y(1.5*i),345,y(1.5*i),edge,.75))+
    many(2,i=>label(9,y(3*(i+1))+5,(i+1)*3+",000 ft",i===0?ink:dim,"start",14))+
    label(9,237,"Surface",dim,"start",14)+
    many(4,i=>line(x(i*10),68,x(i*10),218,"#283f56")+
      label(x(i*10),237,celsius(i*10),dim,"middle",13.5))+
    line(65,y(3),345,y(3),ink,1.25,"3 4")+
    line(93,218,93,y(3),gold+"88",2,"4 4")+outcome+
    line(x(surface),218,x(surface-6*env),68,blue,2.3)+
    line(x(surface),218,x(surface-6*lapse),68,gold,2.4,"6 4")+gap+
    `<g data-parcel>${halo(0,0,19)+dot(0,0,8,gold+"30",gold,2.2)+dot(-2,-2,2,ink)}</g>`+
    line(7,249,353,249,edge,.75)+
    label(12,272,"At release",dim,"start",15)+label(348,272,contrast,gold,"end",16.5);
}

export function mount(host,{initial}={}) {
  const {F,svg,draw}=weatherWindow(host,"parcel","Lift to 3,000 ft",285,"AWH 13");
  // Rest with the parcel at its final height.
  const clock=sceneClock(F,{ambient:14000,canRest:t=>t%8>6.9&&t%8<7.4,onWake:c=>{c.seconds=0;}});
  const start=initial?.env;
  let env=Number.isFinite(start)&&start>=-1&&start<=4&&Number.isInteger(start*2)?start:2;
  let sat=initial?.mode==="sat";
  function show(){
    const state=compare(env,sat);
    const {lapse,air,parcel,difference,change}=state;
    const outcome=difference>0?"Unstable":difference<0?"Stable":"Neutral";
    const condition=env>1.5&&env<3;
    const why=`Both start at 20 °C. After 3,000 ft of lift, the ${sat?"saturated":"unsaturated"} parcel is ${celsius(parcel)} and the surrounding air is ${celsius(air)}. `+
      (difference>0?"The warmer parcel is less dense and tends to rise.":difference<0?"The cooler parcel is denser and tends to sink.":"The parcel has no temperature advantage either way.");
    const next=env<0?"You’ve made an inversion. The surrounding air warms with height. Check whether the other parcel can keep rising in that same layer.":
      condition?`Change just the parcel. Condensation slows its cooling when saturated. At this setting only the saturated parcel continues up.`:
      "Follow the solid blue line for the surrounding air and the dashed gold line for the parcel. The line farther right is warmer.";
    draw(chart(env,state),why+" After release it "+change+".",
      outcome+" · the parcel "+change,why,
      `Parcel cooling in this model is ${celsius(lapse)} per 1,000 ft. `+next);
    const bubble=svg.querySelector("[data-parcel]");
    const smooth=t=>t*t*(3-2*t);
    clock.seconds=0;
    clock.update=seconds=>{
      const at=seconds%8;
      const altitude=at<2?lift*smooth(at/2):lift+Math.sign(difference)*2.65*smooth(Math.max(0,Math.min((at-3.2)/3.5,1)));
      bubble.setAttribute("transform",`translate(93 ${y(altitude).toFixed(2)}) scale(${(.9+altitude*.06).toFixed(3)})`);
      bubble.setAttribute("opacity",Math.min(at*4,1,(8-at)*2).toFixed(2));
    };
    clock.update(reduced()?2.5:0);
  }
  chips(F.ctrl,[["dry","Unsaturated"],["sat","Saturated"]],sat?"sat":"dry",k=>{sat=k==="sat";show();},{label:"Air parcel"});
  slider(F.ctrl,{label:"Air per 1,000 ft",min:-1,max:4,step:.5,value:env,fmt:rate,oninput:n=>{env=n;show();}});
  show();
  return F;
}
