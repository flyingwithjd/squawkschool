// Schematic flow paths, PHAK 7-9/10, FAA-H-8083-32B ch 2 and
// 172SPHAUS §7. Put the throttle and ports in the same place in all
// three views so a student can follow what changes at the nozzle.
import {chips} from "./base.js?v=d1044e3f4b";
import {weatherWindow} from "./weather-window.js?v=d1044e3f4b";
import {blue,gold,ink,bg,line,path,group,label,box,dot,arrow,many,grid} from "./plot.js?v=d1044e3f4b";
import {steel,metal,edge,shadow} from "./drafting.js?v=d1044e3f4b";

const alloy="#30455d", air="#12293f", brass="#775328";
const casting=d=>path(d,steel,1.35,alloy);
const bolt=(x,y,r=2.3)=>dot(x,y,r,shadow,metal,.9)+line(x-r*.6,y+.6,x+r*.6,y-.6,steel,.85);
const tube=d=>path(d,shadow,6.7)+path(d,brass,4.9)+path(d,gold,2);
const pin=(x,y,tx,ty,t,c=ink,a="middle")=>
  path(`M${x} ${y}V${ty+(ty<y?13:-16)}L${tx} ${ty+(ty<y?6:-12)}`,shadow,3)+
  path(`M${x} ${y}V${ty+(ty<y?13:-16)}L${tx} ${ty+(ty<y?6:-12)}`,c,1.1)+
  dot(x,y,2.6,c,bg,1)+label(tx,ty,t,c,a,14.5);
const jet=(x,y)=>group(box(-3,0,6,18,brass,gold,1)+box(-5,11,10,6,brass,metal,.6)+
  line(0,2,0,10,gold,1.45)+line(-3,13,3,13,ink,.9),x,y);

function shell(injected) {
  let body=casting("M22 56H226Q245 56 257 45Q269 34 292 34H341V84H298Q285 84 270 99Q285 114 298 114H341V164H292Q269 164 257 153Q245 142 226 142H22Z")+
    path("M25 65H227Q245 65 261 52Q273 42 292 42H341V76H298Q279 76 256 99Q279 122 298 122H341V156H292Q273 156 261 146Q245 133 227 133H25Z",metal,1.15,air)+
    line(41,60,209,60,steel,.9)+line(41,138,209,138,steel,.9)+
    box(14,54,20,90,alloy,metal,2)+box(17,59,14,80,shadow,steel,1)+
    many(8,i=>path(`M18 ${60+10*i}l12 4 -12 4`,steel,1.3))+
    [44,132,210].map(x=>bolt(x,60)+bolt(x,138)).join("");
  for(const y of [59,139]){
    body+=group(box(0,-27,16,54,alloy,metal,3)+
      many(4,i=>line(4*i+2,-24,4*i+2,24,steel,1))+
      box(-4,-17,23,34,air,metal,1)+bolt(8,-22)+bolt(8,22)+
      path("M10 -14V14M12 -13V13M12 -1H22V1H12",metal,1.6),332,y);
  }
  // Venturi profile for the two common-nozzle examples.
  if(!injected){
    for(const side of [1,-1]){
      body+=`<g transform="translate(0 99) scale(1 ${side})">`+
        path("M45 -34C67 -33 73 -16 94 -16Q113 -16 139 -34Z",metal,1.1,"#203852")+
        path("M61 -32Q91 -9 124 -30",steel,.87)+"</g>";
    }
  }
  return body;
}

function throttle(low){
  const blade=box(-33,-2.7,66,5.4,"#9aafc2",ink,1.6)+line(-29,-1,29,-1,ink,1.1)+
    dot(0,0,7,alloy,ink,1.4)+bolt(0,0,3.7);
  return group(blade,165,99,low?-60:-4);
}
function airstream(low,inject){
  // The two lines skirt opposite edges of the plate, even at low power.
  const throat=inject?19:8,tip=low?31:19,stroke=low?1.3:1.8;
  const trace=above=>{
    const d=`M35 80C62 80 69 ${99-throat} 95 ${99-throat}S132 ${99-tip} 164 ${99-tip}S201 ${99-tip} 228 80C262 80 262 56 298 56H337`;
    return (above?"<g>":'<g transform="translate(0 198) scale(1 -1)">')+
      path(d,blue,stroke)+[group(path("M-5 -3L1 0 -5 3Z",blue,1,blue),58,inject?80:82,inject?0:10),
        group(path("M-5 -3L1 0 -5 3Z",blue,1,blue),163,99-tip),
        group(path("M-5 -3L1 0 -5 3Z",blue,1,blue),329,56)].join("")+"</g>";
  };
  return trace(true)+trace(false)+arrow(2,99,13,99,blue,1.6,5);
}
function bowl() {
  return box(32,153,79,51,alloy,metal,3)+box(37,158,69,41,bg,steel,2)+
    box(38,179,67,19,"#614627","none",1)+path("M38 177l10 1 12 -2 11 3 18 -3 15 2",gold,1)+
    tube("M7 171H43")+path("M43 168H50V175H43Z",steel,1,alloy)+
    path("M45 170L54 167V173Z",metal,.8,ink)+line(52,170,62,163,steel,2)+line(62,163,74,176,steel,2)+
    box(65,170,28,14,brass,gold,5)+line(70,173,88,173,ink,1.1)+bolt(62,163)+
    tube("M85 193H99V119")+jet(99,104)+
    label(72,223,"Float bowl",gold,"middle",14.5);
}
function pressure() {
  return tube("M17 179H213V121")+dot(58,179,15,alloy,metal,1.3)+
    path("M55 172L65 179 55 186Z",gold,1.2,gold)+
    box(96,163,71,32,alloy,metal,4)+label(131,184,"Meter",ink,"middle",14)+
    jet(213,105)+label(58,216,"Pump",gold,"middle",14.5);
}
function divider() {
  return tube("M16 187H227")+box(47,171,72,32,alloy,metal,4)+label(83,192,"Meter",ink,"middle",14)+
    tube("M227 187H290V159")+tube("M227 187L273 171V162M273 111V99H290V79")+
    // The line to the upper port runs behind the lower intake tube.
    line(273,162,273,111,"#805d30",3,"4 4")+line(273,162,273,111,gold,1.2,"4 4")+
    dot(227,187,13,alloy,metal,1.2)+dot(227,187,7,brass,gold,1.1)+
    [79,159].map(y=>jet(290,y-16)).join("")+
    label(227,220,"Flow divider",gold,"middle",14.5);
}

function spray(x,y,small){
  return many(small?6:10,i=>dot(x+2+(small?3:3.6)*i,y-2-(i%3)*1.8,i<5?1.9:1.4,gold))+
    many(small?4:7,i=>dot(x+4+4.4*i,y+1+i*.88,1.35,"#efab50"));
}
function diagram(mode,low){
  const fi=mode==="ports",floating=mode==="bowl";
  const parts=fi?divider()+spray(290,63,true)+spray(290,143,true):
    floating?bowl()+spray(99,104):pressure()+spray(213,105);
  const fuelTag=fi?pin(290,66,298,21,"Injectors",gold)+dot(290,145,2.4,gold,bg,.9):
    floating?pin(99,104,96,21,"Nozzle",gold):pin(213,105,244,21,"Nozzle",gold);
  return grid(0,0,360,235,15,10)+shell(fi)+airstream(low,fi)+parts+throttle(low)+
    pin(24,58,23,33,"Air",blue)+fuelTag+pin(165,98,165,35,"Throttle")+
    (!fi?label(291,208,"To cylinders",metal,"middle",14.5)+
      path("M291 190V178H333V170",steel,1.2):label(84,222,"Fuel",gold));
}

const captions={
  bowl:["Fuel enters before the plate","Air speeds up in the narrow throat. Lower pressure there lets the higher pressure in the bowl push fuel through the nozzle. Evaporation cools the mixture as it reaches the throttle."],
  pressure:["Fuel enters after the plate","A pump supplies enough pressure to spray fuel on the engine side of the throttle. Fuel evaporates beyond the plate, reducing one source of icing there. The mixture still uses a common passage."],
  ports:["One nozzle per cylinder","In the 172S, air passes the throttle. Metered fuel goes separately to a flow divider. Each nozzle sprays into its own intake port. Two of the four ports are shown."],
};
export function mount(host,{draft={}}={}){
  const {F,draw,svg}=weatherWindow(host,"fuel-entry","Where fuel enters",235,"PHAK 7");
  svg.setAttribute("aria-live","polite");
  const mode=chips(F.ctrl,[["bowl","Float carb"],["pressure","Pressure carb"],["ports","172S"]],draft.mode||"bowl",render,{label:"Fuel delivery"});
  const power=chips(F.ctrl,[["open","Throttle open"],["low","Low power"]],draft.power||"low",render,{label:"Throttle position"});
  function render(){
    const k=mode.value,low=power.value==="low",fi=k==="ports";
    Object.assign(draft,{mode:k,power:power.value});
    const [title,description]=captions[k];
    const where=fi?"each intake port. Two of the four injectors are shown":k==="bowl"?"the narrow throat before the throttle":"a shared nozzle past the throttle";
    const alt="Air flows right through a "+(low?"partly closed":"wide open")+" throttle. Fuel enters at "+where+".";
    draw(diagram(k,low),alt,title,description,
      fi?"The dashed fuel line runs behind the lower intake pipe. To see what happens when ice blocks the filter, try Induction ice.":
      low?"A little ice can take up much of the small opening at low power. Compare the same plate with the throttle open.":
        "An open throttle leaves more room for airflow. Ice can still form in the induction system.");
  }
  render();
  return F;
}
