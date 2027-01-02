// Temperature against altitude, after AWH 20.3 and 25.4. All profiles are examples.
import { choice, range, trial, label, line, path, box, dot, many, poly, num, ink, dim, gold, blue, bg } from "./plot.js?v=026efb1c50";
import { drop } from "./weather-art.js?v=026efb1c50";

const L=62, R=250, TOP=30, BOT=222, MAX=14000;
const X=t=>+(L+(t+26)*4.7).toFixed(1), Y=a=>+(BOT-a/MAX*(BOT-TOP)).toFixed(1);
const C=t=>(t>0?"+":t<0?"−":"")+Math.abs(Math.round(t*10)/10)+" °C";
const ft=a=>num(a)+" ft";

function temp(p,a){
  for(let i=1;i<p.length;i++) if(a<=p[i][0]){
    const [a0,t0]=p[i-1],[a1,t1]=p[i];
    return t0+(t1-t0)*(a-a0)/(a1-a0);
  }
  return p.at(-1)[1];
}
function crossings(p){
  const out=[];
  for(let i=1;i<p.length;i++){
    const [a0,t0]=p[i-1],[a1,t1]=p[i];
    if((t0>0)!==(t1>0)) out.push(Math.round((a0+(a1-a0)*t0/(t0-t1))/100)*100);
  }
  return out;
}
const steady=s=>[[0,s],[MAX,s-28]];
const inverted=d=>[[0,d-4],[1000,d-6],[3000,d+4],[MAX,d-18]];

function frame(p,{cloud,rain,alt,marks=[],tag}){
  const z=X(0);
  let g=box(L,TOP,z-L,BOT-TOP,"#122a42","none",0)+box(z,TOP,R-z,BOT-TOP,"#33271f","none",0);
  for(let a=0;a<=12000;a+=4000) g+=line(L,Y(a),R,Y(a),"#ffffff22",1)+label(L-6,Y(a)+5,a?num(a):"0",dim,"end",13);
  g+=label(8,18,"ft MSL",dim,"start",13)+label(306,BOT+18,"°C",dim,"middle",13);
  for(const t of [-20,-10,0,10]) g+=label(X(t),BOT+18,t<0?"−"+(-t):t?`+${t}`:"0°",t?dim:ink,"middle",13);
  g+=line(z,TOP,z,BOT,ink,1.3,"4 3");
  if(cloud){
    const [b,t]=cloud;
    g+=box(L,Y(t),R-L,Y(b)-Y(t),"#c9d8e833","none",0)+line(L,Y(b),R,Y(b),"#c9d8e8",1.2)+line(L,Y(t),R,Y(t),"#c9d8e8",1,"2 3");
    g+=box(258,Y(t),96,Y(b)-Y(t),"#3a4f66","#c9d8e8",3);

  }
  if(rain){
    const [b,t]=rain;
    g+=many(Math.floor((Y(b)-Y(t))/14),i=>drop(264+(i%2)*8,Y(t)+9+i*14,1.3)+drop(340+(i%2)*8,Y(t)+9+i*14,1.3));

  }
  if(!cloud&&!rain) g+=label(306,130,"Clear air",dim,"middle",13);
  g+=path(poly(p.map(([a,t])=>[X(t),Y(a)])),ink,2.6);
  for(const a of marks) g+=line(L,Y(a),R,Y(a),blue,1.4,"6 3")+dot(z,Y(a),4.5,bg,blue,2);
  if(alt!=null){
    const t=temp(p,alt), y=Y(alt), x=X(t);
    g+=line(L,y,R,y,gold,1.4)+dot(x,y,6,gold,bg,2)+line(256,y,356,y,gold,2);
  }
  const name=(a,b,t,c)=>{const m=(Y(a)+Y(b))/2;return box(280,m-10,52,20,"#0b131fd0","none",4)+label(306,m+5,t,c,"middle",13);};
  if(cloud) g+=name(cloud[0],cloud[1],"Cloud",ink);
  if(rain) g+=name(rain[0],rain[1],"Rain",blue);
  g+=label(R,18,tag||"",gold,"end",14);
  return g;
}

const kind=t=>t>-10?"clear ice":t>=-15?"mixed ice":"rime ice";
const CLOUD=[4000,9000];

function scene({prof,alt}){
  const inv=prof===2, p=[steady(8),steady(2),inverted(0)][prof], t=temp(p,alt), marks=crossings(p);
  const cloud=inv?[5000,9000]:CLOUD, rain=inv?[0,cloud[0]]:null;
  const inCloud=alt>=cloud[0]&&alt<=cloud[1], inRain=!!rain&&alt<rain[1];
  const art=frame(p,{cloud,rain,alt,marks,tag:C(t)+" at "+ft(alt)});
  const levels=marks.map(ft).join(" and ");
  const desc=`Temperature profile with 0 °C at ${levels}. Cloud from ${ft(cloud[0])} to ${ft(cloud[1])}${rain?" with rain falling below":""}. At ${ft(alt)} the air is ${C(t)}.`;
  const where=p[0][1]<=0?`The air is already freezing at the surface${marks.length?`, and crosses 0 °C again at ${levels}`:""}.`:`The freezing level is ${ft(marks[0])}.`;
  let title,why;
  if(inRain&&t<=0){
    title="Freezing rain below the cloud";
    why=`Rain from the warmer layer falls into ${C(t)} air and freezes on contact. Descending won’t help here, because the air stays below freezing to the ground. ${where}`;
  }else if(inCloud&&t<=0){
    title=t<-20?"Mostly ice crystals":"Icing likely: "+kind(t);
    why=t<-20?`Below −20 °C most cloud water is already ice crystals, though some liquid can remain. ${where}`:
      `Visible moisture at ${C(t)}. This temperature generally favors ${kind(t)}. ${where}`;
  }else if(inCloud||inRain){
    title="Moisture, but above freezing";
    why=`At ${C(t)} the water stays liquid on the airframe. ${where}`;
  }else{
    title=t<=0?"Cold and clear":"Warm and clear";
    why=t<=0?`The air is ${C(t)}, but without visible moisture structural ice doesn’t form. ${where}`:`No moisture and no freezing air at this altitude. ${where}`;
  }
  return {art,desc,title,why};
}

const cases=[
  ()=>{const p=steady(12),c=[3000,8000];return trial(frame(p,{cloud:c,tag:"Profile"}),"Air cools steadily from +12 °C at sea level, crossing 0 °C at 6,000 ft. Cloud from 3,000 to 8,000 ft.",
    "In which part of this cloud would you expect icing?","6,000 to 8,000 ft","The temperature line crosses 0 °C at 6,000 ft. Only the cloud above that holds supercooled water.",
    ["3,000 to 6,000 ft","That part of the cloud is warmer than 0 °C."],["8,000 to 12,000 ft","The air there is cold but clear of cloud."]);},
  ()=>{const p=inverted(0);return trial(frame(p,{cloud:[5000,9000],rain:[0,5000],alt:1000,tag:"You are here"}),"Air is −6 °C at 1,000 ft, +4 °C at 3,000 ft. Rain falls from cloud above.",
    "Ice is building in rain at 1,000 ft. Where is the nearest above-freezing air?","Above you, near 3,000 ft","An inversion puts warmer air overhead. Climbing to it works only if you can still climb, so turning back is often the safer exit in a trainer.",
    ["Below you, near the ground","The air below is also colder than 0 °C."],["Far above, near 10,000 ft","Above the warm layer the air is below freezing again."]);},
  ()=>{const p=steady(6);return trial(frame(p,{cloud:[5000,9000],alt:7000,tag:C(-8)}),"In cloud at 7,000 ft and −8 °C. Cloud base 5,000 ft, 0 °C at 3,000 ft.",
    "You pick up ice here. What does descending to 4,000 ft accomplish?","It takes you out of the cloud","Leaving visible moisture stops further accumulation, even though 4,000 ft is still slightly below freezing.",
    ["It reaches air well above freezing","4,000 ft is still above the 3,000 ft freezing level."],["It keeps you inside the cloud","The cloud base is at 5,000 ft."]);},
  ()=>{const p=steady(14);return trial(frame(p,{alt:10000,tag:C(-6)}),"Clear air at 10,000 ft and −6 °C.",
    "What structural icing do you expect cruising here?","None while the air stays clear","Structural icing needs supercooled liquid water. Cold, clear air supplies none.",
    ["Clear ice","−6 °C favors clear ice only when visible moisture is present."],["Rime ice","Rime ice also needs moisture, and it favors colder air."]);},
  ()=>{const p=steady(4);return trial(frame(p,{cloud:[9000,12000],alt:10500,tag:C(-17)}),"In cloud at 10,500 ft and −17 °C.",
    "Which type of ice does this temperature generally favor?","Rime ice","Colder than about −15 °C, small droplets freeze on impact into rough, white rime.",
    ["Clear ice","Clear ice generally forms warmer than −10 °C."],["No ice of any kind","Icing occurs down to about −20 °C and sometimes colder."]);},
  ()=>{const p=inverted(2);return trial(frame(p,{tag:"Profile"}),"Air is −3 °C at the surface, warms to +5 °C at 3,000 ft, then cools again.",
    "What does this profile tell you about the freezing level?","Freezing air lies at the surface and again aloft","With subfreezing air under a warm layer there is more than one crossing of 0 °C.",
    ["The only freezing air is above 5,500 ft","The lowest 2,000 ft or so is also below freezing."],["There is one freezing level near 2,000 ft","That crossing leads up into warmer air. The air freezes again higher up."]);},
];

export default {
  name:"Temperature profile and icing",
  source:"AWH 20, 25.4 · Example profiles. Ice types are general tendencies.",
  height:250,
  controls:[
    choice("prof","Profile",["Mild day","Cold day","Inversion"]),
    range("alt","Your altitude",1000,13000,500,6000,ft),
  ],
  scene,
  check:n=>cases[n%cases.length](),
};
