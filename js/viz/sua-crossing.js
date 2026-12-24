// Training exercise only. All area names, limits, times and replies
// are invented. A schedule is a clue to investigate, never a live feed.
import {h} from "../core/util.js?v=0307e35d86";
import {chips, frame} from "./base.js?v=0307e35d86";
import {line,box,label,many,path,ink,gold,blue,red,dim} from "./plot.js?v=0307e35d86";
import {aircraft,edge,steel,ridges,pine,hangar} from "./drafting.js?v=0307e35d86";

const times={
  "1330":["Active until 1500Z. Unable transit through R-9901.","The crossing is inside the published hours and the agency confirms the restriction."],
  "1630":["Active until 1800Z by NOTAM. Unable transit through R-9901.","The printed hours ended at 1500Z. Today’s notice added another period."],
  "1930":["Inactive and released. No restrictions for your crossing.","The notice ended at 1800Z. The agency confirms the area is available for your crossing."]
};
function profile(ft,blocked){
  const y=n=>179-n*.015, floor=y(3000), top=y(8000), level=y(ft);
  const color=blocked?red:blue;
  return many(11,i=>line(0,y(i*1000),360,y(i*1000),edge+"57",1))+
    ridges(184,22)+path("M0 166L33 165 58 168 89 168 110 180 151 184 213 186 284 178 294 172 328 167 360 155V201H0Z",steel,1,"#172c42")+
    many(9,i=>pine(291+i*8,173-i*1.6,.43+.09*(i%4)))+hangar(36,165,.77)+
    box(122,top,162,floor-top,color+"18",color,0)+
    many(13,i=>line(125+i*12,top+8,131+i*12,top+1,color,1)+line(125+i*12,floor-1,131+i*12,floor-8,color,1))+
    label(203,top+29,"R-9901",color,"middle",17)+
    label(293,top+5,"8,000",ink,"start",16)+label(293,floor+5,"3,000",ink,"start",16)+
    line(108,level,352,level,gold,1.8,"6 4")+aircraft(57,level,94)+
    label(10,196,"SIDE VIEW",dim,"start",13)+label(350,196,"FT MSL",dim,"end",13);
}
export function mount(host,{draft={}}={}){
  let ft=draft.ft||5500,time=draft.time||"1630",checked=!!draft.checked;
  const F=frame(host,{cls:"sua-crossing wx-view",heading:true,corners:{tl:"Practice · R-9901",tr:"Fictional"}});
  const panel=h("div",{class:"sua-entry","aria-label":"Chart table excerpt"},
    h("span",{},"3,000–8,000 ft MSL"),h("span",{},"Cypress Center"),
    h("strong",{},"Daily 1300–1500Z and by NOTAM"));
  F.stage.before(panel);
  F.stage.style.aspectRatio="360 / 200";
  chips(F.ctrl,[[5500,"5,500 ft"],[9500,"9,500 ft"]],ft,k=>{ft=k;render();},{label:"Crossing altitude in feet MSL"});
  chips(F.ctrl,Object.keys(times).map(k=>[k,k+"Z"]),time,k=>{if(time!==k)checked=false;time=k;render();},{label:"Planned crossing time in UTC"});
  const ask=h("button",{class:"btn sua-check",type:"button",onclick:()=>{checked=!checked;render();}});
  F.ctrl.append(ask);
  F.explainEl.style.display="block";
  const head=h("h3"),reply=h("p"),ex=h("p",{class:"assumptions"});
  F.explainEl.append(h("div",{"aria-live":"polite","aria-atomic":"true"},head,reply,ex));
  function render(){
    const inside=ft===5500,active=time!=="1930",blocked=checked&&inside&&active;
    const alt=ft.toLocaleString("en-US");
    F.stage.innerHTML=`<svg class="full" viewBox="0 0 360 200" role="img" aria-label="At ${alt} ft MSL you would fly ${inside?"inside":"above"} the published limits.">${profile(ft,blocked)}</svg>`;
    ask.textContent=checked?"Hide status":"Check status with Center";
    ask.setAttribute("aria-expanded",String(checked));
    head.textContent=!checked?inside?"Inside the altitude band":"Above the printed top":
      blocked?"Stay clear":!inside?"Above R-9901":"Available for this crossing";
    reply.textContent=checked?"Center · “"+times[time][0]+"”":
      (inside?"Your track crosses the area. ":"You’re 1,500 ft above the printed top. ")+
      `At ${time}Z, can the chart alone tell you whether the area is active?`;
    ex.textContent=checked?times[time][1]+(inside?
      active?" Reroute or wait outside.":" Recheck if your timing changes.":
      " The stated restriction ends below you. Check other airspace, terrain, weather and airplane performance.") :
      "Compare your crossing with the schedule. Check current notices and verify actual status with the using or controlling agency.";
    Object.assign(draft,{ft,time,checked});
  }
  render();
  return F;
}
