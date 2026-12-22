// Two completed VFR events. The symbols show the reported geometry at
// closest approach, never a recommended clearance or avoidance path.
// AIM 7-7-3, 49 CFR 830.5(a)(5), 14 CFR 91.25, AC 00-46F.
import {chips} from "./base.js?v=c7741bf882";
import {weatherWindow} from "./weather-window.js?v=c7741bf882";
import {box,label,path,dot,line,group,many,arrow,dim,gold,ink,red,blue} from "./plot.js?v=c7741bf882";
import {overhead,metal,edge,steel,bracket,shadow,halo} from "./drafting.js?v=c7741bf882";

export function reportFor(contact,agency){
  if(agency==="ntsb")return contact?
    ["Notify now","The wings touched in flight","An in-flight collision triggers immediate NTSB notification by the operator. Injury and the cost of repairs do not change that duty."]:
    ["Check §830.5","A close pass alone doesn’t trigger the call","These two VFR trainers never touched. There was no injury, damage or other listed event. A different fact, such as a flight control failure, could trigger immediate notification."];
  if(agency==="nasa")return contact?
    ["Separate","A NASA report can’t make the call for you","The operator still needs to notify the NTSB immediately. Check separately for an accident based on injuries or damage. The ASRS sanction waiver excludes accidents."]:
    ["Voluntary","What made the other airplane hard to see?","NASA’s Aviation Safety Reporting System can collect that lesson. A report to NASA leaves the FAA near midair report and any required notifications to you."];
  return contact?
    ["Tell ATC","Tell ATC about the collision","Fly the airplane first. Advise ATC of the collision and assistance needed as soon as you can. The operator also has an immediate NTSB notification duty."]:
    ["Report now","Say what you’re reporting","Once safe, tell ATC or Flight Service, “I wish to report a near midair collision.” A pilot can report the hazard without knowing the exact distance."];
}

const dark="#13253a",mid="#293f56";
const field=box(5,5,211,236,"#0d1d28",edge,4)+
  path("M6 71L52 47L103 60L65 143L6 136Z M216 185L163 153L190 64L216 50Z M6 240V187L90 160L113 240Z","#244048",.9,"#142c35")+
  many(9,i=>line(11+i*7,192-2*i,21+i*7,235,"#23404b",.8))+
  path("M6 158L102 159L137 119L190 86L215 87M68 239L140 119L137 5M15 25L215 196","#253f4d",2)+
  path("M6 158L102 159L137 119L190 86L215 87M68 239L140 119L137 5","#456071",.72)+
  path("M170 238C199 207 104 190 122 164S172 163 174 122S117 90 132 65S180 45 151 8","#235172",8)+
  path("M170 238C199 207 104 190 122 164S172 163 174 122S117 90 132 65S180 45 151 8","#16344b",6)+
  many(6,i=>line(7,42+33*i,214,42+33*i,"#39566e6e",.9,"2 5"))+
  bracket(5,5,211,236,10,steel);
function scene(contact){
  // The wings in the overhead drawing span 80% of its width. Align
  // their leading edges across the two reciprocal headings.
  const half=contact?39.6:55,x=110.5;
  const plane=flip=>{
    const a=flip?x+half:x-half,y=flip?112:134,c=flip?blue:gold;
    return line(a,45,a,200,c,1.5,"3 5")+
      arrow(a,flip?169:79,a,flip?196:52,c,2,7)+
      halo(a,y,31,c)+overhead(a,y,100,flip?180:0).repeat(2);
  };
  return field+plane(false)+plane(true)+
    (contact?halo(x,123,21,red)+dot(x,123,7,shadow,red,1.6)+path("M108 120L113 126M113 120L108 126",red,1.8):
      path("M95 119V127M95 123H126M126 119V127",gold,1.6))+
    box(12,12,197,25,shadow,"none",3)+label(x,30,"Closest approach",ink,"middle",15)+
    box(12,207,197,27,shadow,"none",3)+label(x,226,contact?"Wingtips touched":"No contact",contact?red:gold,"middle",16);
}
function radio(){
  return path("M-15 37L0 -18L15 37M-15 37L8 15H-9L15 37M-6 3H6",metal,1.6,"#233751")+
    line(-20,37,20,37,edge,2)+halo(0,-18,19,gold)+dot(0,-18,3,gold)+
    many(3,i=>{
      const r=12+i*9;
      return path(`M${-r*.72} ${-18-r*.7}Q${-r*1.37} -18 ${-r*.72} ${-18+r*.7}M${r*.72} ${-18-r*.7}Q${r*1.37} -18 ${r*.72} ${-18+r*.7}`,i===0?gold:blue,1.9);
    });
}
function report(){
  return box(-25,-31,50,68,dark,edge,3)+
    path("M-19 -38H16L30 -24V29H-19Z",metal,1.5,"#233751")+
    path("M16 -38V-24H30",steel,1.4)+
    many(5,i=>line(-10,-14+i*7,20-(i===2?8:0),-14+i*7,steel,1.3))+
    path("M-11 23L-7 19L-6 22L1 18L8 23L18 19",gold,1.75);
}
function phone(){
  return box(-22,-38,44,76,mid,metal,7)+box(-19,-30,38,57,shadow,edge,3)+
    line(-6,-34,6,-34,steel,2)+dot(0,32,2,steel)+
    path("M-9 -12Q-15 -8 -8 2Q2 15 10 9L12 6L5 1L1 4Q-5 1 -5 -5L-2 -8L-6 -14Z",gold,1,gold)+
    path("M1 -11Q9 -11 9 -4M1 -16Q14 -16 14 -4",blue,1.4);
}
function service(agency,summary){
  const [title,subtitle,symbol]={faa:["FAA","ATC or FSS",radio],nasa:["NASA","ASRS",report],ntsb:["NTSB","Operator",phone]}[agency];
  return box(222,5,133,236,"#0c1826",edge,5)+
    label(288,34,title,ink,"middle",18)+label(288,57,subtitle,dim,"middle",15)+
    group(symbol(),288,130)+line(232,194,345,194,edge,1)+
    label(288,224,summary,gold,"middle",15);
}

export function mount(host,{draft={}}={}){
  const {F,draw}=weatherWindow(host,"near-pass","Two VFR trainers",246,"AIM 7-7");
  const event=chips(F.ctrl,[["miss","Near miss"],["touch","Contact"]],draft.event||"miss",render,{label:"What happened in flight?"});
  const channel=chips(F.ctrl,[["faa","FAA"],["nasa","NASA"],["ntsb","NTSB"]],draft.agency||"faa",render,{label:"Compare reports"});
  function render(){
    const contact=event.value==="touch",agency=channel.value;
    const [summary,heading,reason]=reportFor(contact,agency);
    draft.event=event.value;
    draft.agency=agency;
    draw(scene(contact)+service(agency,summary),
      "Overhead view of opposite traffic at the same altitude. "+(contact?"The wingtips touch.":"A pilot reports a collision hazard. No contact or other NTSB trigger.")+" "+agency.toUpperCase()+". "+summary+".",
      heading,reason,contact?"Compare the NTSB rule with the near miss. Nobody has estimated the cost of repairs yet.":
        "Both pilots are safe. Nobody was hurt and nothing was damaged. Compare the agencies, then try Contact.");
  }
  render();
  return F;
}
