// Compare the ability to perform the specific task with the authority
// to approve that work for return to service. Illustrations aren't procedures.
import {chips} from "./base.js?v=9607af86fd";
import {weatherWindow} from "./weather-window.js?v=9607af86fd";
import {path,box,group,dot,grid,label,line,many,dim,ink,gold,green,blue} from "./plot.js?v=9607af86fd";
import {shadow,edge,metal,steel,halo,bracket} from "./drafting.js?v=9607af86fd";

const projects=[
  ["Lamp","Replace a landing-light bulb",lamp,"A straightforward bulb change, with no complex assembly, is listed in Part 43 Appendix A(c)(17)."],
  ["Plug","Clean a spark plug",spark,"Cleaning a spark plug without complex assembly is listed in Part 43 Appendix A(c)(20)."],
  ["GPS","Install a new GPS and wiring",gps,"This is a new installation with new wiring. A TSO authorization covers the article. The installation still needs its own approval basis, authorized work and records."]
];
const ring=(x,y,r,c=steel,w=1)=>dot(x,y,r,"none",c,w);
function lamp(){
  return group(
    // A sealed beam. The section shows the reflector and filament behind the lens.
    ring(0,0,51,metal,1.5)+dot(0,0,47,"#192e42",steel)+ring(0,0,37,edge)+
    many(11,i=>{
      const x=(i-5)*7,y=Math.sqrt(43*43-x*x);
      return path(`M${x} ${-y}Q${x*.6} 0 ${x} ${y}`,steel,.85);
    })+
    many(3,i=>line(-39,-16+i*16,39,-16+i*16,edge))+
    halo(0,0,36)+path("M-14 5v-10h28V5 M-8 -5V7 M8 -5V7",gold,2)+
    group(path("M0 -45Q42 -41 61 -12V12Q42 41 0 45",metal,1.5,"#1b2e41")+
      path("M0 -39Q35 -36 52 -8V8Q35 36 0 39 M54 -11L49 0 54 11",steel,1.5)+
      path("M0 -45Q-10 0 0 45L3 45V-45Z",blue,1.6,"#245580")+
      box(61,-15,9,30,edge,steel,2)+box(70,-10,14,4,gold)+box(70,6,14,4,gold)+
      path("M61 -7H33L28 -4V4L33 7H61",gold,1.8)+
      path("M27 -2L13 -35H-31M27 2L13 35H-31M27 0H-48",gold,1.2),122,0),
    73,87);
}

function spark(){
  return group(
    // Shield barrel, hex, gasket, threaded shell and firing end.
    box(-124,-16,82,32,"#1b3449",metal,2)+
    many(8,i=>line(-122+i*4,-17,-120+i*4,17,steel,2))+
    path("M-87 -16V16M-80 -16V16M-76 -11H-47M-76 10H-47",steel)+
    box(-46,-21,83,42,"#152234",steel)+
    path("M-43 -29H-8V29H-43L-47 19V-19Z",metal,1.3,"#3a536d")+
    path("M-47 -15H-8 M-47 15H-8 M-1 -20V20 M5 -21V21 M9 -18H25 M9 18H25",metal,1.2)+
    box(27,-26,8,52,"#624a35",gold,1)+box(35,-23,6,46,edge,metal,1)+
    box(41,-17,53,34,"#203349",metal,1)+many(10,i=>line(42+i*5,-18,45+i*5,18,steel,2))+
    path("M94 -12L106 -7V7L94 12Z",ink,1,"#d7e0e9")+
    path("M104 -3H115V3H104Z M93 11H119V7H124V17H93Z M93 -11H119V-7H124V-17H93Z",gold,1.4,"#6c4e29")+
    bracket(87,-25,45,50,8,gold),
    177,85,-9);
}

function gps(){
  return group(
    box(0,0,195,93,"#17283a",steel,7)+box(24,8,145,77,shadow,edge,3)+grid(28,12,137,69,5,3)+
    path("M25 65Q51 32 70 63Q112 94 143 14",edge,3)+
    path("M40 54L99 25 155 42","#c997f4",2)+
    dot(40,54,3,shadow,ink)+dot(99,25,3,shadow,ink)+dot(155,42,3,shadow,ink)+
    path("M85 29L96 31 89 38 89 33Z",ink,1.4,ink)+
    many(2,n=>group(many(4,i=>box(7,12+i*10,9,4,steel))+dot(12,69,9,edge,metal)+ring(12,69,5),n*170,0))+
    many(4,i=>path(`M195 ${30+i*9}C241 ${30+i*9} 221 ${9+i*24} 267 ${9+i*24}`,i%2?blue:gold,1.5))+
    box(263,3,15,84,"#182d3e",steel)+many(7,i=>dot(270,11+i*11,2,metal)),
    41,41);
}

export function authority(job,student){
  const allowed=job!==2;
  return {
    allowed,approve:allowed&&!student,
    why:projects[job][3],
    next:!allowed?"A pilot certificate alone doesn’t authorize this alteration. Arrange it with appropriately qualified maintenance personnel.":
      student?"A student certificate alone won’t cover the sign-off. Arrange for a qualified person to inspect and approve the work and complete the records before flight.":
        "As a private pilot you can approve your own eligible work. Enter it in the maintenance record with your signature, certificate number and kind. Approval covers only that work."
  };
}

export function mount(host,{draft={}}={}){
  const {F,draw}=weatherWindow(host,"mx-pilot","Your own trainer",213,"Part 91");
  let job=draft.job??0,student=draft.student??true;
  chips(F.ctrl,projects.map(([item],i)=>[i,item]),job,v=>{job=v;render();},{label:"Maintenance task"});
  chips(F.ctrl,[[1,"Student pilot"],[0,"Private pilot"]],+student,v=>{student=!!v;render();},{label:"Certificate held"});
  function render(){
    Object.assign(draft,{job,student});
    const [,task,art]=projects[job];
    const {allowed,approve,why,next}=authority(job,student);
    F.corner("tl",student?"Student pilot":"Private pilot");
    const card=(x,t,v)=>box(x,150,165,56,shadow,edge,6)+label(x+82,171,t,dim,"middle",15)+
      label(x+82,195,v?"Yes":"No",v?green:gold,"middle",18);
    draw(grid(0,31,360,111,12,4)+label(180,22,task,ink,"middle",16)+art()+
      card(11,"Do the work?",allowed)+card(184,"Sign it off?",approve),
      task+". Do the work? "+(allowed?"Yes.":"No.")+" Sign it off? "+(approve?"Yes.":"No."),
      !allowed?"Neither certificate covers this job":student?"Arrange the sign-off first":"Record your own work",
      why+" "+next,"Assume a privately operated, standard-category trainer, only the selected certificate and a pilot competent for the task. 14 CFR 43.3, 43.7, 43.9, 91.407.");
  }
  render();
  return F;
}
