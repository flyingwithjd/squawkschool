// 172SPHAUS §7, PHAK 8. The pitot-static exercise and this panel share
// the same climb and pressure calculation. All faults are separate snapshots.
import {frame, chips, row} from "./base.js?v=c2f8d58401";
import {h,s} from "../core/util.js?v=c2f8d58401";
import {dialOverlay} from "./dial-zoom.js?v=c2f8d58401";
import {asi,ai,alt} from "./round-gauges.js?v=c2f8d58401";
import {readings} from "./pitotstatic.js?v=c2f8d58401";
import {ink,dim,green,blue,gold,red,bg,muted,fine,many,path,line,dot,box,label,group} from "./plot.js?v=c2f8d58401";

const cases=[
  ["normal","Normal","Three separate faces","Here each standby instrument agrees with the primary flight display. Which two use the same outside air pressures as the air data computer?"],
  ["screen","Screen dark","The standby cluster still works","Only the primary screen has failed. The three gauges below the audio panel still work. The other display can show flight information in reversionary mode. Check the procedure for your installation."],
  ["static","Static blocked","Both altitudes froze at 4,500 ft","The static pressure was trapped before the climb. Both altimeters read low, and both airspeeds also read low. A working attitude reference can help you spot a mismatch between pitch, power and indicated climb."],
  ["vac","Low vacuum","The center backup may drift","The round attitude gyro can spin down as suction falls. The electronic attitude reference has a different source. A loss of gyro speed can leave a plausible picture. Look for the warning flag and cross-check."],
  ["adc","Air data lost","A different kind of failure","The air data computer has failed here, with clear pressure lines. The round airspeed indicator and altimeter can still sense the right pressures. A second screen using that computer cannot restore its data."]
];
const screws=(w,h)=>[4,w-4].map(x=>[4,h-4].map(y=>dot(x,y,1.65,muted)+line(x-1,y-.9,x+1,y+.9,bg,.65)).join("")).join("");
const cross=(x,y)=>path(`M${x-10} ${y-14}l20 28m0 -28l-20 28`,red,3);
function display({kt,ft,mode}){
  const dark=mode==="screen", noData=mode==="adc";
  // Enlarged crop covers only the PFD attitude field and air-data tapes.
  let a=box(0,0,216,107,"#172636",muted,7)+screws(216,107)+box(9,6,198,95,"#04090e","#05080b",3);
  if(dark)return a+path("M10 7H127L17 100H10Z","none",0,"#090f17");
  a+=box(11,8,194,59,"#305e85","none",0)+box(11,67,194,32,"#704f35","none",0)+line(11,67,205,67,ink,1.3);
  for(let j=-1;j<=3;j++) if(j){
    const r=j%2?9:18, y=67-j*14;
    a+=line(108-r,y,108+r,y,ink,1);
  }
  a+=path("M72 53H94L98 59M144 53H122L118 59",bg,4.6)+path("M72 53H94L98 59M144 53H122L118 59",gold,2.5)+dot(108,53,2.3,gold,bg)+path("M103 16l5 -7l5 7Z",ink,1,ink);
  for(const i of [-1,1])a+=many(4,j=>group(line(0,-31,0,j===2?-39:-35,ink,1.4),108,48,i*(j+1)*10));
  a+=box(11,8,42,91,"#162b41","none",0)+box(159,8,46,91,"#162b41","none",0);
  for(const i of [-1,1]){
    a+=many(13,j=>line(108+55*i,11+7*j,108+(55+(j%3?3:7))*i,11+7*j,muted,.9));
    if(noData) a+=cross(108+75*i,53);
  }
  if(!noData){
    a+=path("M12 42H51L59 53L51 64H12Z",ink,1,bg)+path("M204 42H161L153 53L161 64H204Z",ink,1,bg);
    a+=label(32,59,kt,ink,"middle",17)+label(183,59,ft,ink,"middle",15);
    for(const i of [-1,1])a+=label(31,57+i*29,kt-10*i,dim,"middle",12)+label(182,57+i*29,ft-100*i,dim,"middle",12);
  }
  return a;
}
function source(x,y,color,text){
  return dot(x,y,4,color,bg,1.2)+label(x+10,y+5,text,color,"start",13);
}
function schematic(mode,kt,ft){
  const bad=mode==="static",lost=mode==="adc",dark=mode==="screen",vac=mode==="vac";
  const pressure=bad?gold:green;
  const a=box(0,0,360,31,"#183046",fine,0)+label(180,21,"Climb · expect 100 kt / 4,700 ft",ink,"middle",16);
  let b=box(5,39,350,138,"#0e1925",fine,8)+label(18,57,"Primary",ink,"start",15)+label(18,80,"display",ink,"start",15);
  b+=group(display({mode,kt,ft}),130,44);
  b+=label(17,105,"Air data",lost?red:dim,"start",14)+label(17,126,lost?"offline":"computer",lost?red:dim,"start",14);
  b+=line(100,111,127,111,lost?red:dark?muted:pressure,1.6,lost||dark?"3 4":"")+dot(100,111,2.7,lost?red:pressure);
  b+=line(60,133,60,184,pressure,1.9)+line(60,184,300,184,pressure,1.9)+line(300,184,300,202,pressure,1.9)+line(60,184,60,202,pressure,1.9);
  b+=dot(60,184,3.1,pressure)+dot(60,202,3.1,pressure)+dot(300,202,3.1,pressure);
  b+=source(91,168,pressure,bad?"Static trapped":"Pressure lines");
  b+=line(180,189,180,202,vac?red:blue,2)+dot(180,202,3.1,vac?red:blue);
  b+=label(190,201,vac?"Low suction":"Vacuum",vac?red:blue,"start",13);
  return a+b;
}
export function mount(host,{draft={}}={}){
  const f=frame(host,{cls:"px pitot-lesson standby capin",heading:true,corners:{tl:"Nav III · 172SPHAUS",tr:"POH 7"}});
  const picture=s("svg",{viewBox:"0 0 360 207","aria-hidden":"true"},f.stage);
  const panel=h("div",{class:"ps-gauges"});
  const output=h("output",{class:"sr-only"});
  f.stage.append(panel,output);
  const zoom=dialOverlay(f,draft);
  // Start with the readings from the question in both views. The source
  // of the discrepancy appears when the student selects a comparison.
  const options=cases.map(([key,name])=>[key,name]);
  options.unshift(["case","First look"]);
  let mode=draft.mode||"case";
  chips(row(f.ctrl,"Compare"),options,mode,v=>{mode=v;update();},{label:"Compare a single failure"});
  function update(){
    const initial=mode==="case",fault=initial?"static":mode;
    const [,name,title,body]=cases.find(row=>row[0]===fault),vac=mode==="vac";
    const {shown:[kt,ft]}=readings(fault==="static"?"static":"ok","climb");
    picture.innerHTML=schematic(mode,kt,ft);
    const values=[kt+" kt",vac?"Check flag":"4° up",ft.toLocaleString("en-US")+" ft"];
    const titles=["Airspeed","Attitude","Altitude"];
    const gauges=[asi(kt),ai(4),alt(ft,"29.92")];
    if(vac){
      const flag=s("g",{},gauges[1]);
      flag.innerHTML=box(-39,-66,78,29,"#8d3029",ink,2)+label(0,-45,"VAC",ink,"middle",23);
    }
    panel.replaceChildren(...gauges.map((dial,i)=>h("div",{class:"ps-gauge"+((i===1?vac:mode==="static")?" ps-error":"")},h("span",{},titles[i]),dial,h("strong",{},values[i]))));
    zoom.set(gauges.map((face,i)=>({key:["asi","ai","alt"][i],name:"Standby "+["airspeed","attitude","altimeter"][i],
      cell:panel.children[i],face,reading:values[i],warn:i===1?vac:mode==="static",
      note:i===1?(vac?"Low suction":""):"Expected "+["100 kt","","4,700 ft"][i]})));
    f.caption(initial?"Compare the readings":name,initial?"Both altimeters agree":title);
    f.explain(initial?"Compare the screen and the round gauges with the climb at the top. Look for a second reading that differs from what you expect, then try each failure.":body);
    const main=mode==="screen"?"Screen dark":mode==="adc"?"No air data":"Screen shows "+kt+" kt and "+values[2];
    output.textContent="Climbing through 4,700 ft. Expected airspeed 100 KIAS. "+main+
      ". Standby readings. "+values.join(", ")+". "+(initial?"":title+".");
  }
  update();
  f.on(()=>draft.mode=mode);
  return {destroy:()=>f.destroy()};
}
