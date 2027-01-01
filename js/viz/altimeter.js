// Compare two snapshots. Setting the altimeter changes the reference.
// Only the "Follow dial" pilot changes the path to regain the target.
// PHAK 8 (29.94 / 29.69 example), AIM 7-2 and TBL 7-3-1.
import { chips, slider } from "./base.js?v=026efb1c50";
import { h } from "../core/util.js?v=026efb1c50";
import { weatherWindow } from "./weather-window.js?v=026efb1c50";
import { alt } from "./round-gauges.js?v=026efb1c50";
import { path, line, many, box, label, dot, num, ink, gold, red, blue, bg, dim } from "./plot.js?v=026efb1c50";
import { aircraft, pine, hangar, halo, edge, steel, shadow } from "./drafting.js?v=026efb1c50";

const modes=[["fly","Follow dial"],["fixed","Freeze plane"],["cold","Cold air"]];
const field=1000;
// Published, rounded error magnitudes at the indicated heights above the
// airport. Do not extrapolate the table or combine it with a setting error.
const heights=[1000,2000,3000];
const coldErrors={0:[60,120,170],"-10":[100,200,290],"-20":[140,280,420],"-30":[190,380,570]};
const feet=n=>num(n)+" ft", mercury=n=>n.toFixed(2)+" inHg";

export function profile(mode,local,setting,temp,above){
  if(mode==="cold"){
    const shown=field+above;
    const error=coldErrors[temp][heights.indexOf(above)];
    return {shown,actual:shown-error,error};
  }
  const error=Math.round((setting-local)*1000)||0;
  const shown=mode==="fixed"?3000+error:3000;
  return {shown,actual:shown-error,error};
}
const y=ft=>239-(ft-field)*.054;
const hills=path("M160 224L191 211L203 213L232 201L241 209L247 206L282 213L308 210L321 213L360 200V239H160Z",edge,.8,"#14283e")+
  path("M170 235L207 219L222 222L235 215L258 220L285 214L326 224L360 213V239H170Z",steel,.6,"#183141")+
  path("M215 212L232 201L226 216M344 214L360 200M246 219L258 220L266 225M272 221L285 214L310 226",edge,.9)+
  path("M160 228L189 221L210 230L251 226L278 231L318 226L360 219V239H160Z",edge,.8,"#153035")+
  many(10,i=>pine(165+i*5,235,.34+(i*5%7)*.088))+
  many(7,i=>pine(213+i*4,237,.35+(i*3%7)*.095))+
  hangar(252,239,.9)+hangar(279,239,.62)+
  line(303,239,303,216,steel,1.6)+line(300,223,306,223,ink)+halo(303,216,7,red)+
  many(9,i=>pine(315+i*5,237,.41+(i*5%9)*.1))+
  line(157,239,360,239,steel,1.5)+many(9,i=>dot(252+i*8,239,1,i%2?ink:gold));

function flight({shown,actual,error},setting,local,cold){
  const iy=y(shown), ay=y(actual), tint=error>0?red:gold;
  // The pilot sees the dial on the left. The dotted reference and
  // airplane at right share the same vertical scale (feet MSL).
  return box(0,0,360,269,bg,"none",0)+
    many(7,k=>line(206+24*k,55,206+24*k,239,"#223344",.8))+hills+
    box(6,5,149,47,"#15283e",edge,6)+label(80,20,"INDICATED",blue,"middle",12.5)+label(80,46,feet(shown),ink,"middle",19.5)+
    box(161,5,193,47,"#15283e",edge,6)+label(257,20,"TRUE · ESTIMATE",gold,"middle",12.5)+label(257,46,feet(actual),ink,"middle",19.5)+
    many(5,i=>{
      const ft=2000+500*i;
      return line(205,y(ft),354,y(ft),edge,.85)+label(201,y(ft)+4.8,num(ft),dim,"end",12.4);
    })+
    line(205,iy,354,iy,blue,1.55,"4 3")+
    (error?box(214,Math.min(iy,ay),8,Math.abs(ay-iy),tint+"47","none",0)+
      line(219,iy,219,ay,tint,1.6)+line(213,iy,225,iy,blue,2):"")+
    line(213,ay,349,ay,gold,1.7)+aircraft(287,ay-1,87)+dot(288,ay,3.2,gold,shadow,1)+
    label(258,260,cold?"Field 1,000 ft MSL":"Local "+mercury(local),ink,"middle",14)+
    box(9,211,142,48,"#132339",edge,5)+label(80,228,"DIAL SETTING",dim,"middle",12.8)+label(80,249,mercury(setting),blue,"middle",16);
}
export function mount(host,{draft={},initial}={}){
  const {F,draw,svg}=weatherWindow(host,"alt-lab","Which one moves?",269,"PHAK 8");
  let mode=draft.mode??initial?.mode??"fly", temp=draft.temp??-10, above=draft.above??2000;
  chips(F.ctrl,modes,mode,k=>{mode=k;render();},{label:"Altimeter experiment"});
  const local=slider(F.ctrl,{label:"Local report",min:29.4,max:30.4,value:draft.local??29.69,step:.01,fmt:mercury,oninput:render});
  const setting=slider(F.ctrl,{label:"Dial setting",min:29.4,max:30.4,value:draft.setting??29.94,step:.01,fmt:mercury,oninput:render});
  const quick=h("div",{class:"alt-quick"},
    h("button",{type:"button",class:"chip",onclick:()=>setting.set(local.value)},"Set local"),
    h("button",{type:"button",class:"chip",onclick:()=>{local.set(29.69,false);setting.set(29.94);}},"Restore example"));
  F.ctrl.append(quick);
  // Use the headers as the two controls, so students can follow the
  // lookup in AIM Table 7-3-1 without leaving the altitude picture.
  const temps=[0,-10,-20,-30];
  const pick=(value,text,name,select)=>h("button",{class:"chip",type:"button","data-v":value,
    "aria-label":name,onclick(){select(value);render();}},text);
  const heightButtons=heights.map(v=>pick(v,num(v),feet(v)+" above airport",n=>above=n));
  const tempButtons=temps.map(v=>pick(v,v+"°C","Airport temperature "+v+"°C",n=>temp=n));
  const cells=temps.map(v=>coldErrors[v].map(error=>h("td",{},error)));
  const table=h("table",{class:"alt-cold"},
    h("caption",{},"Choose the airport temperature and height above the airport. The table shows the estimated error in feet."),
    h("thead",{},h("tr",{},h("th",{scope:"col"},"°C / ft"),heightButtons.map(b=>h("th",{scope:"col"},b)))),
    h("tbody",{},temps.map((_,i)=>h("tr",{},h("th",{scope:"row"},tempButtons[i]),cells[i]))));
  F.ctrl.append(table);

  function render(){
    const cold=mode==="cold", fixed=mode==="fixed";
    for(const el of [local.el,setting.el,quick])el.hidden=cold;
    table.hidden=!cold;
    if(cold){
      const r=temps.indexOf(temp),c=heights.indexOf(above);
      for(const [buttons,index] of [[tempButtons,r],[heightButtons,c]])buttons.forEach((b,i)=>{
        b.setAttribute("aria-pressed",String(i===index));
        b.classList.toggle("on",i===index);
      });
      cells.forEach((row,i)=>row.forEach((cell,j)=>{
        cell.classList.toggle("along",i===r||j===c);
        cell.classList.toggle("intersection",i===r&&j===c);
      }));
    }
    const reported=cold?29.92:local.value, dial=cold?reported:setting.value;
    const state=profile(mode,reported,dial,temp,above), {error,shown,actual}=state;
    const delta=feet(Math.abs(error));
    const difference=error?delta+(error>0?" below indicated":" above indicated"):"Setting matches";
    const detail=cold?
      `The airport is at 1,000 ft. Subtract that from ${feet(shown)} indicated to find the ${feet(above)} column. Read across from ${temp} °C. You could be ${delta} lower than the dial shows, even with the correct setting.`:
      fixed?`The airplane stays at 3,000 ft above sea level. ${!error?"The dial now agrees with the airplane’s altitude.":"The dial setting is too "+(error>0?"high":"low")+", so the altimeter reads "+delta+" too "+(error>0?"high":"low")+". Choose Set local and watch the hands."}`:
      !error?"With the local setting and standard temperatures, the dial agrees with your height above sea level in this example. Try cold air.":
      `The dial setting is ${Math.abs(dial-reported).toFixed(2)} inHg too ${error>0?"high":"low"}. To hold 3,000 ft on the dial, you would ${error>0?"descend and lose clearance":"climb"}. Freeze the plane to see the error before you respond.`;
    const note=cold?"Cold air brings pressure levels closer together. Keep the local altimeter setting. This excerpt from AIM Table 7‑3‑1 illustrates the error.":
      "The dashed line follows the dial. The airplane shows estimated true altitude. Assume standard temperatures and about 1,000 ft per inHg.";
    draw(flight(state,dial,reported,cold),`Dial ${mercury(dial)}, local ${mercury(reported)}. ${feet(shown)} indicated. Approximately ${feet(actual)} true. ${difference}.`,
      difference,detail,note);
    const gauge=alt(shown,dial.toFixed(2));
    for(const [k,v] of Object.entries({x:6,y:56,width:149,height:149,"aria-hidden":"true"}))gauge.setAttribute(k,v);
    svg.append(gauge);
    Object.assign(draft,{mode,temp,above,local:local.value,setting:setting.value});
  }
  render();
  return F;
}
