// Different contexts, the same warning signs. Avoid treating fast
// breathing, tingling or oxygen equipment as a diagnosis.
import {chips} from "./base.js?v=1b8537ec57";
import {weatherWindow} from "./weather-window.js?v=1b8537ec57";
import {profile} from "./pilot-profile.js?v=1b8537ec57";
import {box,group,arrow,line,path,dot,label,many,ink,blue,dim,gold} from "./plot.js?v=1b8537ec57";
import {edge,metal,shadow,steel,hangar} from "./drafting.js?v=1b8537ec57";
const situations={
  calm:["Nervous flier","3,000 ft","Breathing fast","Check for other causes",
    "Stress can lead to overbreathing. It removes more carbon dioxide than the body produces. Maintain control, reassure the passenger and encourage calm speech. Check for other hazards such as exhaust in the cabin."],
  high:["High cabin","13,000 ft","No added O₂","Suspect hypoxia",
    "You’ve spent an hour at this cabin altitude without added oxygen. Maintain control, use oxygen, descend safely and get help. The required crew needed oxygen for the time beyond 30 minutes."],
  oxy:["On oxygen","15,500 ft","Mask on","Is oxygen getting through?",
    "Keep control. Select 100% oxygen if equipped. Check supply, flow and mask fit. Descend to a safe lower altitude, ask for help and bring breathing back under control. A mask can hide a delivery problem."]
};
function view(mode){
  const [,alt,state]=situations[mode];
  const near=mode==="calm",mask=mode==="oxy";
  const window=box(0,0,163,200,"#162d43","none",0)+
    (near?path("M0 100L31 78L71 99L126 91L163 102V194H0Z",steel,.9,"#233f43")+
      path("M1 151L80 114L162 111M110 99L136 132L162 137M0 112L60 139M117 128L148 123L162 103",edge,.9)+
      hangar(118,132,.57)+hangar(136,132,.48):
      path("M0 123Q13 107 30 115Q38 93 58 103Q63 88 97 113Q124 100 128 113Q151 99 163 118V192H0Z",steel,1.15,"#344d68")+
      path("M0 135Q24 122 52 134M108 125Q133 116 143 127Q153 124 163 128",steel,.9))+
    path("M6 182V52Q6 10 44 10H120Q156 10 156 52V182",edge,2)+
    path("M24 90Q5 78 3 109V182H43Z",dim,1.2,"#142334");
  const stream=mask?"":many(3,j=>path(`M119 ${109+j*3}q13 ${j*3-3} 21 ${6*j-4}`,blue,1.5));
  const pilot=profile(61,97,1,{headset:!mask,oxygen:mask})+stream+
    box(95,13,57,24,shadow,edge,5)+label(123.5,30,"Cabin",dim,"middle",14)+
    box(0,182,163,52,shadow,"none",0)+line(0,182,163,182,steel)+
    label(81,202,alt,ink,"middle",16)+label(81,222,state,gold,"middle",15);
  const gas=group(dot(-5,0,5,gold)+dot(3,0,5,"#ffad39")+dot(-6,-1,1.5,ink),187,42,25)+
    group(dot(0,0,5,steel)+dot(-8,0,4,blue)+dot(8,0,4,blue),187,89,-19);
  const overlap=label(262,19,"Possible causes",dim,"middle",15)+
    box(171,27,180,31,"#182534",edge,5)+box(171,73,180,31,"#182534",edge,5)+gas+
    label(206,48,"Too little O₂",ink,"start",15)+label(206,94,"Extra CO₂ loss",ink,"start",15)+
    path("M227 59V65H167V126H225V133M285 105V133",metal,1.4)+
    arrow(225,128,225,140,metal,1.4,5)+arrow(285,123,285,140,metal,1.4,5)+
    box(171,143,180,78,"#31291e",gold,6)+label(261,163,"Shared clues",gold,"middle",14)+
    label(261,187,"Lightheaded",ink,"middle",16)+label(261,208,"Tingling hands",ink,"middle",16);
  return window+pilot+line(163,0,163,234,edge)+overlap;
}
export function mount(host,{draft={},initial}={}){
  const {F,draw}=weatherWindow(host,"hvx","Symptoms overlap",234,"AIM 8-1-3");
  const scenario=chips(F.ctrl,Object.entries(situations).map(([k,[n]])=>[k,n]),draft.scenario??initial?.scenario??"calm",render,{label:"Situation"});
  function render(){
    const k=scenario.value,[name,alt,state,title,details]=situations[k];
    draw(view(k),name+" at "+alt+". "+state+". Lightheadedness and tingling can accompany both low oxygen and excess carbon dioxide loss.",title,details,
      "Both problems can occur together. Address possible hypoxia immediately. Seek prompt help if symptoms persist or worsen.");
  }
  F.on(()=>{draft.scenario=scenario.value;});
  render();
  return F;
}
