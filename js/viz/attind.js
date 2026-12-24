// Compare the reference on the case with the moving horizon. In the
// FL11 exercise the same instrument has to agree with independent cues.
// PHAK 8, Instrument Flying Handbook 7, ACS PA.VIII.E.
import {slider,chips} from "./base.js?v=0307e35d86";
import {h} from "../core/util.js?v=0307e35d86";
import {ai,tc} from "./round-gauges.js?v=0307e35d86";
import {weatherWindow} from "./weather-window.js?v=0307e35d86";
import {aircraft,tailView,edge,steel,shadow,pine} from "./drafting.js?v=0307e35d86";
import {box,line,dot,path,label,group,grid,many,dim,ink,gold,blue} from "./plot.js?v=0307e35d86";
export {drawAI} from "./round-gauges.js?v=0307e35d86";

const roll=b=>b?Math.abs(b)+"° "+(b<0?"left":"right"):"Level";
const nose=p=>p?Math.abs(p)+"° "+(p<0?"down":"up"):"Level";
function insert(svg,face,x,y,size){
  for(const [k,v] of Object.entries({x,y,width:size,height:size,"aria-hidden":"true"}))face.setAttribute(k,v);
  svg.append(face);
}
function compare(pitch,bank){
  const rear=box(-70,-71,140,142,"#152941",edge,5)+
    path("M-69 5H69V68H-69Z",edge,.7,"#162b33")+
    path("M-69 60L-38 21 20 28 67 23M-30 66L-12 15M24 63L20 28M-69 14H68",edge,.85)+
    many(6,i=>pine(19+i*9,39+i*2,.35+i%4*.08))+
    line(-69,5,69,5,steel,1.3,"5 4")+
    group(line(-61,0,61,0,gold,1.5),0,0,bank)+tailView(0,4,bank,.374);
  const profile=box(-70,-39,140,79,"#13243a",edge,5)+
    line(-69,0,69,0,steel,1.2,"4 4")+
    group(line(-64,0,64,0,gold,1.6),0,0,-pitch)+aircraft(0,0,106,pitch)+dot(0,0,2.2,gold);
  return grid(0,0,200,238,8,9)+group(rear,284,76)+group(profile,284,195)+
    label(101,229,"ATTITUDE",dim,"middle",14)+
    line(0,243,360,243,edge)+label(10,267,"BANK",dim,"start",14)+label(165,268,roll(bank),ink,"end",18)+
    line(180,250,180,272,edge)+label(194,267,"PITCH",dim,"start",14)+label(348,268,nose(pitch),ink,"end",18);
}
function attitude(host,draft,initial){
  const {F,draw,svg}=weatherWindow(host,"attitude-lab","Attitude indicator",282,"PHAK 8");
  const b=slider(F.ctrl,{label:"Bank",min:-60,max:60,step:5,value:draft.bank??initial?.bank??0,fmt:roll,oninput:render});
  const p=slider(F.ctrl,{label:"Pitch",min:-15,max:15,step:5,value:draft.pitch??0,fmt:nose,oninput:render});
  const level=h("button",{class:"chip level",type:"button",onclick(){b.set(0,false);p.set(0,false);render();}},"Reset to level");
  F.ctrl.append(level);
  function render(){
    const pitch=p.value,bank=b.value;
    Object.assign(draft,{pitch,bank});
    const side=bank>0?"right":"left";
    const what=bank?`The ${side} wing is lower. The horizon tilts the opposite way. This dial’s white pointer moves with the horizon.`:
      "The gold wings sit parallel to the horizon when the real wings are level.";
    const how=pitch?` With the nose ${pitch>0?"up":"down"}, the horizon lies ${pitch>0?"below":"above"} the gold center dot.`:
      " The horizon passes through the center dot at zero pitch.";
    draw(compare(pitch,bank),`Bank ${roll(bank)}. Pitch ${nose(pitch)}.`+how,bank?`${bank>0?"Right":"Left"} wing low`:
      pitch?`Nose ${pitch>0?"above":"below"} the horizon`:"Start with one change",what+how,
      "The rear view isolates bank. The side view isolates pitch. Each short pitch mark is 5°. Use airspeed and altitude trends to check what the airplane is doing.");
    insert(svg,ai(pitch,bank),4,18,194);
  }
  render();
  return F;
}

// Snapshots at unchanged power, with an independent turn instrument.
// Labels show the earlier reading and the current one. A contradicting
// indication is deliberately paired with stable heading and performance.
const cases=[
  {pitch:15,bank:25,turn:5,kt:[95,76],alt:[3000,3120],vsi:1050,heading:"Right turn",answer:"high",
    title:"Nose high · slowing",why:"The airspeed falls as altitude rises. The turn agrees with the right bank. Increase power as needed, lower the nose to prevent a stall and correct the bank. These changes can be nearly simultaneous."},
  {pitch:0,bank:35,turn:0,kt:[95,95],alt:[3000,3000],vsi:0,heading:"Steady",answer:"conflict",
    title:"One indication disagrees",why:"The attitude indicator shows a bank. Heading, the independent turn instrument and the performance trends all suggest straight, level flight. Suspect a faulty indication. Maintain control with reliable references and follow the failure procedure."},
  {pitch:-15,bank:-40,turn:-5.4,kt:[95,119],alt:[3000,2810],vsi:-1700,heading:"Left turn",answer:"low",
    title:"Nose low · accelerating",why:"Airspeed builds as altitude falls. The turn agrees with the left bank. Reduce power as appropriate, roll the wings level with coordinated controls, then ease the nose up. Pulling hard in the bank can tighten the spiral."}
];
const number=v=>v.toLocaleString("en-US");
const changes=([a,b])=>number(a)+" → "+number(b);
function trends({kt,alt,vsi,heading}){
  const text=vsi>0?"+"+number(vsi):number(vsi);
  const values=[["KIAS",changes(kt)],["Altitude · ft",changes(alt)],["VSI · fpm",text],["Heading",heading]];
  return line(180,8,180,164,edge)+values.map(([name,value],i)=>{
    const x=i%2?183:6,y=i<2?175:232;
    return box(x,y,171,51,shadow,edge,5)+label(x+85,y+17,name,dim,"middle",13)+label(x+85,y+40,value,i<2?gold:blue,"middle",17);
  }).join("");
}
function unusual(host,draft,initial){
  const {F,draw,svg}=weatherWindow(host,"unusual-lab","Read the panel",290,"IFH 7");
  let index=draft.panel??initial?.panel??0,guess=draft.guess??"";
  chips(F.ctrl,["1","2","3"].map(n=>[n,"Panel "+n]),String(index+1),v=>{
    if(index===+v-1)return;
    index=+v-1;
    guess="";
    render();
  },{label:"Panel"});
  const controls=h("div",{class:"pick-attitude",role:"group","aria-label":"Which picture fits the indications?"});
  const choices=[["high","Nose high"],["low","Nose low"],["conflict","Conflict"]];
  for(const [k,t] of choices)controls.append(h("button",{class:"chip",type:"button",onclick(){guess=k;render();}},t));
  F.ctrl.append(controls);
  function render(){
    Object.assign(draft,{panel:index,guess});
    const c=cases[index],match=guess===c.answer;
    [...controls.children].forEach((btn,i)=>{
      const on=choices[i][0]===guess;
      btn.classList.toggle("on",on);
      btn.setAttribute("aria-pressed",String(on));
    });
    const alt=`Attitude indicator reads ${roll(c.bank)} bank, pitch ${nose(c.pitch)}. Turn coordinator indicates ${c.turn?c.heading.toLowerCase():"no turn"}, ball centered. Airspeed from ${c.kt.join(" to ")} knots, altitude from ${c.alt.join(" to ")} feet. Vertical speed ${c.vsi} feet per minute. Heading ${c.heading.toLowerCase()}.`;
    const clue=c.turn?"Look at the speed and altitude changes together. Does the direction of turn fit the low wing?":"Does the bank indication fit a steady heading? Cross-check it against the independent turn instrument.";
    draw(trends(c),alt,match?c.title:guess?"Trace the evidence":"Which picture fits?",
      match?c.why:guess?clue:"Power is unchanged. The arrows show earlier and current readings. Choose Conflict if the instruments disagree.",
      match?"Verify recovery against airspeed, altitude and turn trends. Practice only with an instructor using the aircraft’s procedures.":"Study example with a separate turn instrument. Use the airplane’s recovery procedure and train with an instructor.");
    insert(svg,ai(c.pitch,c.bank),8,5,162);
    insert(svg,tc(c.turn),190,5,162);
  }
  render();
  return F;
}
export function mount(host,{mode,draft={},initial}={}){
  return mode==="unusual"?unusual(host,draft,initial):attitude(host,draft,initial);
}
