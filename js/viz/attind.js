// Compare the reference on the case with the moving horizon. In the
// FL11 exercise the same instrument has to agree with independent cues.
// PHAK 8, Instrument Flying Handbook 7, ACS PA.VIII.E.
import {slider,chips} from "./base.js?v=026efb1c50";
import {h} from "../core/util.js?v=026efb1c50";
import {ai,tc} from "./round-gauges.js?v=026efb1c50";
import {weatherWindow} from "./weather-window.js?v=026efb1c50";
import {aircraft,tailView,edge,steel,shadow,pine} from "./drafting.js?v=026efb1c50";
import {box,line,dot,path,label,group,grid,many,dim,ink,gold,blue,rad} from "./plot.js?v=026efb1c50";
export {drawAI} from "./round-gauges.js?v=026efb1c50";

const roll=b=>b?Math.abs(b)+"° "+(b<0?"left":"right"):"Level";
const nose=p=>p?Math.abs(p)+"° "+(p<0?"down":"up"):"Level";
function insert(svg,face,x,y,size){
  for(const [k,v] of Object.entries({x,y,width:size,height:size,"aria-hidden":"true"}))face.setAttribute(k,v);
  svg.append(face);
}
function compare(pitch,bank){
  // The aircraft rolls relative to a fixed horizon in the rear view.
  // Rotate the whole model about the wing line so the cue meets the tip.
  const side=Math.sign(bank),r=63;
  const arc=bank?path(`M${side*r} 0A${r} ${r} 0 0 ${bank>0?1:0} ${side*r*Math.cos(rad(bank))} ${r*Math.abs(Math.sin(rad(bank)))}`,gold,1.7):"";
  const rear=box(-70,-70,140,140,"#152941",edge,5)+
    path("M-69 0H69V66H-69Z",edge,.7,"#162b33")+
    path("M-69 60L-38 21 20 28 67 23M-30 66L-12 15M24 63L20 28M-69 14H68",edge,.85)+
    many(6,i=>pine(19+i*9,39+i*2,.35+i%4*.08))+
    line(-69,0,69,0,ink,1.25,"5 4")+arc+
    group(tailView(0,5,0,.354)+(bank?dot(57*side,0,3,gold,shadow,1):""),0,0,bank)+
    label(0,-53,"Rear view",dim,"middle",13);
  const profile=box(-70,-45,140,90,"#13243a",edge,5)+
    label(0,-27,"Side view",dim,"middle",13)+
    line(-69,4,69,4,ink,1.2,"4 4")+
    group(line(-64,0,64,0,gold,1.6),0,4,-pitch)+aircraft(0,4,106,pitch)+dot(0,4,2.2,gold);
  return grid(0,0,200,238,8,9)+group(rear,284,73)+group(profile,284,193)+
    label(101,229,"Pilot view",dim,"middle",14)+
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
    const what=bank?`From behind, the ${side} wing is low. From the pilot’s seat, the ${side} end of the white horizon bar is high.`:
      "The gold wings are parallel to the white horizon bar. That’s how you know the wings are level.";
    const how=pitch?` The gold dot sits ${pitch>0?"above":"below"} the bar, so the nose is ${pitch>0?"up":"down"}.`:
      " The bar crosses the gold dot at zero pitch.";
    // The tips on this dial sit 62 face units from center. Pitch moves
    // the card 3.2 units per degree along its rotated vertical axis.
    const both=bank&&Math.abs(pitch)*3.2>62*Math.abs(Math.sin(rad(bank)));
    const clue=both?`Both gold tips are ${pitch>0?"above":"below"} the bar, but the bar still tilts. Hold the pitch and roll back to level to see the difference.`:
      "Change bank to see the bar tilt. Change pitch to move it past the dot. The short pitch marks are 5° apart.";
    draw(compare(pitch,bank),`Bank ${roll(bank)}. Pitch ${nose(pitch)}. `+what+how,
      bank?`${bank>0?"Right":"Left"} wing low`:pitch?`Wings level, nose ${pitch>0?"up":"down"}`:"Wings level, zero pitch",what+how,clue);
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
    title:"Nose low · accelerating",why:"Airspeed builds as altitude falls. The turn agrees with the left bank. Reduce power, release back pressure, roll the wings level with coordinated controls, then raise the nose smoothly. Pulling hard in the bank can tighten the spiral."}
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
