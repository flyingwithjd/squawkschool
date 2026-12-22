import {chips} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {path,many,label,dot,group,box,ink,gold,dim,red,green} from "./plot.js?v=c7741bf882";
import {edge,steel,shadow} from "./drafting.js?v=c7741bf882";
import {oxygenStage} from "./oxygen-route.js?v=c7741bf882";

const cases=[
  ["Normal","Air to tissue","Oxygen moves from the lungs into the blood. Hemoglobin carries it, circulating blood delivers it and the tissues use it. Select a cause to change one link.","Normal transfer","Oxygen reaches the tissues."],
  ["Climb","Hypoxic hypoxia","At altitude, lower oxygen pressure means less oxygen moves from your lungs into the blood. The blood could carry more if more were available.","Lower pressure","Less oxygen enters the blood."],
  ["CO","Hypemic hypoxia","Carbon monoxide from exhaust binds to hemoglobin. It takes up places that would carry oxygen. Anemia and blood loss also reduce carrying capacity.","Fewer sites free","CO occupies hemoglobin."],
  ["High G","Stagnant hypoxia","With sustained high positive G, blood can pool away from the brain. Even blood rich in oxygen can’t supply a tissue well if too little flows through it.","Reduced circulation","Less blood reaches the brain."],
  ["Toxin","Histotoxic hypoxia","Blood can deliver oxygen and still leave tissues short. Some toxins interfere with a cell’s ability to use it. The PHAK gives alcohol and certain drugs as examples.","Use impaired","The cells can’t use oxygen."]
];
const steps=["Lungs","Blood","Flow","Cells"];
function route(failed){
  const row=many(4,i=>{
    const x=47+i*89;
    return label(x,23,steps[i],i===failed?red:ink,"middle",15)+
      group(oxygenStage(i,failed),x,71)+
      (i<3?path(`M${x+41} 67l4 4 -4 4`,steel,1.85):"");
  });
  const [, , , label1,label2]=cases[failed+1];
  const x=47+89*failed, tint=failed<0?green:red;
  const indicator=failed<0?path("M47 112V119H314V112M180 119V127",green,1.4):
    path(`M${x} 112V119H180V127`,tint,1.5)+dot(x,112,2.6,tint);
  return row+indicator+
    box(12,127,336,52,shadow,edge,7)+
    label(180,147,label1,tint,"middle",15)+label(180,168,label2,ink,"middle",15)+
    group(dot(-2,0,3,gold)+dot(2,0,3,"#ffaf39"),77,198,19)+label(90,203,"Oxygen",dim,"start",14)+
    dot(201,198,6,shadow,red,1.3)+path("M198 195L204 201M204 195L198 201",ink,1.3)+label(213,203,"Blocked",dim,"start",14);
}
export function mount(host,{draft={},initial}={}){
  const {F,draw}=weatherWindow(host,"oxygen-types","Follow the oxygen",217,"PHAK 17");
  const mode=chips(F.ctrl,cases.map(([title],i)=>[i,title]),draft.mode??initial?.mode??0,update,{label:"Change the cause"});
  function update(){
    const index=mode.value, [name,title,detail,what,effect]=cases[index];
    draw(route(index-1),name+". From the lungs, through blood and circulation to cells. "+what+". "+effect,title,detail,
      "Each circle magnifies a different step. The gold pairs illustrate oxygen delivery. Actual impairment varies.");
  }
  F.on(()=>{draft.mode=mode.value;});
  update();
  return F;
}
