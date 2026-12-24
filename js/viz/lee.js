// Section across the runway, looking north. Keep the airport fixed and
// reflect only the airflow about the roof / ridge line.
import {frame,svg,chips,sceneClock} from "./base.js?v=1b8537ec57";
import {path,box,group,many,line,arrow,poly,label,blue,dim,gold,ink,red,bg} from "./plot.js?v=1b8537ec57";
import {steel,edge,halo,hangar,ridges,pine,flip,tailView} from "./drafting.js?v=1b8537ec57";

const sea="#66c4d9",warm="#ffab73";
function terrain(ridge){
  const land=ridge ?
    path("M94 210L121 195 133 157 148 143 155 121 171 113 180 105 189 113 205 121 212 143 227 157 239 195 266 210Z",steel,1,"#203e55")+
    path("M180 105L176 134 161 148 162 178 144 208H111L133 175 135 158 148 143 155 121 171 113Z",edge,1,"#365672")+
    path("M187 128L200 154 199 172 216 193 242 208H151L176 171 172 151Z",edge,.8,"#122a43")+
    path("M180 105L171 113 167 125 157 128 155 121 171 113 M168 147L156 157 151 185 143 204 M192 119L205 130 208 146 219 163 M177 190L197 163 196 175",steel,.7)+
    many(9,i=>pine(88+i*6,210-Math.max(0,i*3-2),.46+(i%3)*.12,steel)):
    hangar(143,210,2.44)+
    many(6,i=>line(190+4*i,187,190+4*i,210,edge,.78))+
    path("M141 186L165 170H195L218 186",ink,1.5)+
    halo(190,170,6,red);
  return ridges(210,55)+
    many(45,i=>pine(8*i,210,.42+.19*Math.cos(i*6.9)+.16*Math.sin(i*2.5)))+
    land+box(0,210,360,36,"#0c1a29","none",0)+line(0,210,360,210,edge,1.6)+
    box(240,210,106,9,"#37516b",steel,0)+line(292,210,292,214,ink,3)+
    many(2,i=>halo(243+100*i,209,8,"#fff0b9"))+
    label(293,237,"Runway",gold)+label(180,237,ridge?"Ridge":"Hangar",dim);
}
const pulse=(d,c=sea)=>path(d,c+"60",1.1)+`<g class="current" stroke-dasharray="11 28">${path(d,c,1.9)}</g>`;
function flow(ridge){
  const lift=ridge?65:0;
  return many(3,i=>group(
      pulse("M-15 101C76 101 84 101 133 90 Q181 78 221 91 T375 101")+
      path("M65 97L72 100 65 104M308 95L315 99 307 102",blue,1.45),0,21*i-lift*.72))+
    pulse(`M-5 171Q68 171 111 ${163-lift*.67} C137 ${158-lift} 160 ${141-lift} 191 ${151-lift}`)+
    pulse(`M191 ${151-lift}C220 ${155-lift} 223 ${164-lift} 236 ${168-lift*.63} S278 ${177-lift*.7} 286 ${182-lift*.6}T364 163`,warm)+
    pulse(`M214 ${157-lift*.83}C239 ${156-lift} 256 ${169-lift} 269 ${159-lift*.76} S318 ${149-lift*.5} 362 ${154-lift*.69}`,warm)+
    (ridge?arrow(207,96,235,129,red,2.6,7)+arrow(233,100,260,126,warm,2.6,7)+
       pulse("M225 102C247 121 244 157 275 161C309 165 351 130 375 125",red):
       arrow(206,159,229,171,red,2,6))+
    group(pulse("M0 1C35 -4 45 34 21 32C0 30 8 8 19 15Q27 21 19 24",warm)+
      path("M35 20L33 26 27 23",warm,1.6),ridge?234:217,ridge?145:170)+
    group(pulse("M0 18C11 0 33 1 33 16C33 29 12 34 15 20Q17 14 22 17C25 24 5 25 -6 29",warm),ridge?299:309,ridge?144:171);
}

export function mount(host,{draft={},initial}={}){
  const state=draft.lee??={kind:initial?.kind??"hangar",from:"west"};
  const F=frame(host,{cls:"lee",heading:true,corners:{tl:"Across the runway",tr:"Facing north"}});
  const art=svg(F.stage,"0 0 360 246");
  art.setAttribute("role","img");
  F.stage.style.aspectRatio="360/246";
  chips(F.ctrl,[["hangar","Hangar"],["ridge","Ridge"]],state.kind,v=>{state.kind=v;draw()},{label:"Obstacle"});
  chips(F.ctrl,[["west","From west"],["east","From east"]],state.from,v=>{state.from=v;draw()},{label:"Wind direction"});
  const clock=sceneClock(F);
  let stream;
  clock.update=t=>stream?.setAttribute("stroke-dashoffset",-((t*34)%39));
  function draw(){
    const west=state.from==="west",ridge=state.kind==="ridge";
    const windward=west?56:304,lee=360-windward;
    const mood=west?"Runway downwind":"Runway upwind";
    const name=ridge?"ridge":"hangar";
    const explain=west?
      (ridge?"From the crest to the runway, the flow bends downward. The sinking air can exceed your climb rate. Stay where you have room to turn clear.":
        "The air separates at the roof. Eddies can reach a low airplane over the runway, even after a smooth approach."):
      `Air reaches the runway before crossing this ${name}. The disturbed air is now west of it. Check for other obstacles farther east, where this wind comes from.`;
    F.root.dataset.side=west?"lee":"upwind";
    art.innerHTML=terrain(ridge)+
      `<g class="stream">${west?flow(ridge):group(flip(flow(ridge)),360,0)}</g>`+
      label(16,23,"W",dim)+label(344,23,"E",dim)+arrow(west?40:320,18,west?320:40,18,blue,2.2,7)+
      group(box(-52,-16,104,26,bg,"none",7)+label(0,2,"Windward",blue),windward,ridge?40:69)+
      group(box(-44,-16,88,26,bg,"none",7)+label(0,2,"Lee side",warm),lee,ridge?40:69)+
      path("M231 168H347M280 173H298M289 154V182M273 185H305","#08131edb",13)+
      `<g class="lee-trainer">${tailView(289,173,0,.385)}</g>`;
    art.setAttribute("aria-label",`Wind from the ${state.from}. ${mood} of the ${name}. ${explain}`);
    stream=art.querySelector(".stream");
    clock.update(clock.seconds);
    F.explain(`<div aria-live="polite"><b>${mood}</b><p>${explain}</p></div><p class="assumptions">Schematic airflow. The reach and intensity vary with wind, stability and terrain.</p>`);
  }
  draw();
  return F;
}
