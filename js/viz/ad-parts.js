// Fictional actuator. This is a comparison exercise, never a live AD lookup.
import {chips} from "./base.js?v=9342e66129";
import {weatherWindow} from "./weather-window.js?v=9342e66129";
import {path,box,group,dot,label,line,many,gold,blue,dim,red,grid} from "./plot.js?v=9342e66129";
import {edge,steel,metal,shadow} from "./drafting.js?v=9342e66129";

const model="FM-4A",lo=541,hi=600;
export function applies(part,serial){
  if(part!==model)return ["Different model","The suffix matters. A serial number inside this range can’t make a different model subject to this directive."];
  if(serial<lo||serial>hi)return ["Outside the serial range","This model matches, but the serial number is "+(serial<lo?"below the first":"above the last")+" affected unit. Check other applicable directives."];
  return ["This unit is covered","Both identifiers match. The range includes "+lo+" and "+hi+". Check the required action and the records to see whether it’s due, recurring or already satisfied."];
}
function actuator(){
  const pivot=x=>dot(x,0,9,edge,metal,1.5)+dot(x,0,4,shadow,steel);
  return group(
    path("M0 -7H41V7H0Z M189 -5H300V5H189Z",steel,1.5,"#263b54")+
    box(23,-18,109,36,edge,metal,6)+box(33,-20,8,40,edge,steel,2)+
    many(7,i=>line(48+4*i,-15,48+4*i,16,shadow,.96))+
    box(122,-24,62,48,"#172d44",steel,6)+box(177,-15,56,30,"#304b63",metal,3)+
    box(229,-17,9,34,edge,steel,2)+line(242,-2,287,-2,metal,2.4)+
    dot(151,0,17,edge,metal)+many(6,i=>group(dot(0,-13,1.8,shadow),151,0,60*i))+
    dot(151,0,7,"#102639",steel)+pivot(0)+pivot(300)+
    box(80,-10,31,20,"#40311d",gold,2)+many(3,i=>line(86,-5+5*i,104,-5+5*i,gold)),
    29,99);
}
function partTag(part,serial){
  const pin=x=>dot(x,178,3,shadow,steel)+line(x-2,177,x+2,179,steel);
  const match=part===model,inside=serial>=lo&&serial<=hi;
  return box(28,5,304,56,shadow,edge,5)+line(180,9,180,57,edge)+
    label(106,25,"AD model",dim)+label(251,25,"AD serials",dim)+
    label(106,50,model,blue,"middle",18)+label(251,50,lo+" – "+hi,blue,"middle",18)+
    grid(0,67,360,65,12,2)+actuator()+
    path("M108 109L45 146M140 109L315 146",gold,1.2)+
    box(28,146,304,64,"#25374a",metal,6)+pin(39)+pin(321)+line(180,150,180,206,steel)+
    label(106,168,match?"Model matches":"Model differs",match?gold:red)+label(106,195,part,match?gold:red,"middle",21)+
    label(251,168,inside?"In range":serial<lo?"Below range":"Above range",inside?gold:red)+label(251,195,serial,inside?gold:red,"middle",21);
}

export function mount(host,{draft={}}={}){
  const {F,draw}=weatherWindow(host,"ad-part","Flap actuator",218,"Fictional AD");
  let part=draft.part||model, serial=draft.serial??600;
  chips(F.ctrl,[model,"FM-4B"],part,v=>{part=v;render();},{label:"Installed model"});
  const range=[lo-1,lo,hi,hi+1];
  chips(F.ctrl,range.map(n=>[n,String(n)]),serial,v=>{serial=v;render();},{label:"Installed serial number"});
  function render(){
    Object.assign(draft,{part,serial});
    const [title,detail]=applies(part,serial);
    draw(partTag(part,serial),
      "Example directive covers "+model+" serials "+lo+" through "+hi+". Installed "+part+" serial "+serial+". "+
      (part===model?"Model matches. ":"Model differs. ")+(serial<lo?"Below range.":serial>hi?"Above range.":"In range."),
      title,detail,"Practice only. For a real aircraft, read the entire current directive, including exceptions and the effect of modifications. 14 CFR 39.7, 39.15, 39.17, 91.417.");
  }
  render();
  return F;
}
