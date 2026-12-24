import {crewChoice} from "./crew-choice.js?v=0307e35d86";
import {profile} from "./pilot-profile.js?v=0307e35d86";
import {box,path,dot,group,line,label,many,ink,blue,gold} from "./plot.js?v=0307e35d86";
import {ridges,pine,hangar,aircraft,steel,edge,metal,shadow} from "./drafting.js?v=0307e35d86";
import {snow,drop} from "./weather-art.js?v=0307e35d86";
import {sunshine} from "./weather-window.js?v=0307e35d86";

const cases={
  ramp:{label:"Loading",alt:"At a sunlit ramp the airplane is still being loaded after a long delay. Your water bottle is untouched and you aren’t thirsty yet.",
    ask:"You expect another 40 minutes in the sun. When should you plan a water and shade break?",choices:[["now","Before thirst"],["later","At first thirst"]],answer:"now",
    title:"The work starts before engine start.",
    why:"Heat and loading can cost you fluids before you notice thirst. Waiting for a headache or fatigue means you’re already behind.",
    action:"Bring water, take breaks in the shade and plan for delays. If you feel unwell, stop, cool down and reassess before flying."},
  hot:{label:"Hot delay",alt:"On the same hot ramp a passenger is sweating heavily, seems confused and cannot answer a simple question.",
    ask:"They’re sweating but can’t say where they are. What does the change in awareness mean?",choices:[["rest","A longer break"],["help","Emergency help"]],answer:"help",
    title:"Suspect heatstroke.",
    why:"Confusion after heat exposure is an emergency. A person with heatstroke can still sweat heavily.",
    action:"Call 911 now. Move them to a cooler place, start rapid cooling and stay with them. Don’t give fluids to someone with altered awareness."},
  cold:{label:"Cold wait",alt:"After landing at a cold field, a wet passenger shivers and fumbles with a zipper while waiting for a ride.",
    ask:"The passenger insists they feel fine. Which clue raises concern for hypothermia?",choices:[["wet","Clumsy hands"],["talk","Speaking clearly"]],answer:"wet",
    title:"Cold can impair coordination and judgment.",
    why:"Shivering and trouble with simple tasks after cold exposure can warn of hypothermia. The person may be unable to judge their condition.",
    action:"Get emergency medical help for suspected hypothermia. Move to shelter, replace wet clothing and warm the body’s core. Pack layers for a wait outdoors."},
};
const flask=group(
  path("M-14 -54V-45Q-25 -39 -25 -27V41Q-25 49 -16 49H16Q25 49 25 41V-27Q25 -39 14 -45V-54Z",metal,1.5,"#122335")+
  path("M-21 -24Q-13 -21 0 -24T21 -24V41Q21 45 13 45H-13Q-21 45 -21 41Z",blue,1.1,"#2d5b7d")+
  box(-18,-63,36,14,"#253855",metal,3)+
  many(6,i=>line(-14+i*5,-60,-14+i*5,-51,steel,1))+
  many(6,i=>line(8-i%2*5,-17+i*10,17,-17+i*10,metal,1.3))+
  path("M-14 -34Q-18 -30 -18 -20V29M-14 42H11",blue,1.7),54,122);
const carry=group(path("M-15 -28V-40H15V-28M-40 -25C-32 -33 30 -33 40 -25L46 20Q42 30 28 30H-32Q-48 27 -46 17Z",metal,1.6,"#172636")+
  path("M-40 -14H41M-27 -28V28M-19 -30V28M21 -30V28M28 -28V28",steel,1.2)+
  box(-14,-6,29,26,"#243e52",edge,3)+line(-11,1,11,1,gold),126,141,0,.82);

function waiting(cold){
  const head=profile(72,105,1,{tied:true});
  if(!cold)return head+drop(106,100,1.15)+drop(99,111,.92)+drop(92,94,1.08)+
    many(3,i=>path(`M${128+i*12} 64q-7 -5 0 -13t0 -13`,gold,1.25));
  return head+
    path("M32 91Q35 22 84 29Q120 30 120 72L80 84L42 102Z",metal,1.3,"#294967")+
    path("M22 86Q59 60 118 59L123 75Q64 81 26 104Z",metal,1.3,"#395979")+
    many(12,i=>line(27+i*8,86-i*3.7+i*i*.14,30+i*8,97-i*3.7+i*i*.14,steel,1))+
    path("M50 129Q65 144 106 145L113 167L109 192H30L38 152Z",steel,1.3,"#273f55")+
    path("M44 138Q56 154 107 153M44 145Q62 163 110 163M58 171L43 192M76 177V192M103 171L109 192",metal,1)+
    path("M134 97l5 -8 -1 15 6 -10M125 126l3 -7 2 10 4 -7",blue,1.8);
}
function art(k){
  const cold=k==="cold",early=k==="ramp";
  const [subject,line1,line2,detail]=early?["Hot ramp","Loading bags","No shade","No thirst yet"]:
    cold?["Cold wait","Wet clothes","Shivering","Clumsy hands"]:["Hot ramp","Very hot","Sweating","Confused"];
  const exterior=box(0,0,360,192,cold?"#1e364e":"#24354c","none",0)+
    (cold?many(15,i=>snow(12+i*37%170,8+i*29%68,.6+i%2*.2)):sunshine(early?37:34,31))+
    ridges(91,35)+box(0,91,360,102,cold?"#34526c":"#192839","none",0)+
    (cold?many(11,i=>pine(11+i*16,93+(i%3)*2,1+(i%3)*.39)):hangar(early?3:99,89,1.8)+hangar(early?60:156,89,1.15))+
    path("M86 92L-14 165M164 93L174 187M0 104H182M0 134H182M0 175H182",edge,1)+
    path(early?"M83 91Q104 124 199 143":"M109 91Q150 123 197 152",cold?steel:"#a78652",1.4);
  const scene=early?exterior+box(77,108,96,4,"#0b1223","none",3)+aircraft(122,94,125)+carry+flask:exterior+waiting(cold);
  return scene+box(184,0,176,192,shadow,edge,0)+label(272,32,subject,cold?blue:gold,"middle",17)+
    line(200,47,344,47,edge)+label(272,78,line1,ink,"middle",16)+label(272,107,line2,ink,"middle",16)+
    box(194,129,156,44,"#1b293a",steel,5)+label(272,156,detail,ink,"middle",16);
}
export function mount(host,{draft={},initial}={}){
  if(initial?.case)draft.case??=initial.case;
  return crewChoice(host,draft,{topic:"Exposure",source:"PHAK 17 · CDC",cases,paint:art});
}
