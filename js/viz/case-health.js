import {packageArt,boat,diver} from "./health-art.js?v=ca0d48736e";
import {profile} from "./pilot-profile.js?v=ca0d48736e";
import {box,path,group,line,dot,label,many,ink,dim,blue,gold,red} from "./plot.js?v=ca0d48736e";
import {halo,shadow,steel,metal,edge,ridges,aircraft} from "./drafting.js?v=ca0d48736e";
import {sea} from "./weather-art.js?v=ca0d48736e";

const note=(x,y,name,value)=>label(x,y,name,dim,"start",14)+label(x,y+22,value,gold,"start",17);

function medicine(next){
  if(!next)return packageArt("Diphenhydramine",true,"Taken","This morning")+
    box(0,119,360,37,shadow,edge,0)+label(15,143,"Noon flight",ink,"start",15)+label(344,143,"Nose blocked",gold,"end",15);
  return profile(70,76,.87,{tied:true})+halo(102,73,16,red)+
    path("M103 73L133 65V39H162",red,1.1)+dot(103,73,3,red)+
    note(173,27,"Nose","Still blocked")+line(170,69,338,69,edge,1)+
    note(173,99,"Medication wait","Complete");
}
function morning(next){
  if(next)return box(14,20,332,116,"#0c1a2a",steel,7)+
    box(14,20,332,31,"#1f3650",steel,6)+
    many(8,i=>box(29+i*43,12,4,16,steel,metal,2))+
    label(180,42,"Next weekend",ink,"middle",15)+line(176,51,176,136,edge,1)+
    note(28,80,"Friday","Dinner invite")+note(193,80,"Saturday","Early flight");
  return box(0,0,360,66,"#0c1628","none",0)+
    many(16,i=>dot(8+i*59%189,6+i*i*19%26,.8,metal))+
    dot(43,23,13,metal)+dot(49,19,12,"#0c1628")+
    halo(292,34,35)+dot(292,34,11,gold)+ridges(64,30)+aircraft(197,38,90)+
    box(0,64,360,92,shadow,"none",0)+
    line(35,78,325,78,steel,1.2)+many(11,i=>dot(35+i*29,78,i===0||i===10?4:1.7,i===10?gold:blue))+
    label(16,104,"10 p.m.",ink,"start",17)+label(346,104,"8 a.m.",gold,"end",17)+
    label(16,133,"Last drink",dim,"start",14)+label(346,133,"Headache, foggy",ink,"end",14);
}
function afterDive(next){
  if(!next)return ridges(75,16)+box(0,75,360,81,"#0f2a3b","none",0)+sea(0,75,360)+
    group(boat(),0,-47)+group(diver(),20,-60)+
    path("M135 144L177 78M166 83L177 78 176 89",blue,1.6)+
    aircraft(154,40,89)+note(222,24,"Plan","6,500 ft")+note(222,106,"Surfaced","8 a.m.");
  // Forearm and hand at rest, ache at the elbow and tingling at the fingertips.
  return path("M42 4L29 35 33 90Q32 116 51 120L102 106Q113 106 123 110L143 106Q148 104 146 101Q153 101 152 96Q158 94 154 90Q158 85 152 84L132 82 139 79Q141 75 137 74L115 78 101 85 65 91 67 52 75 12",metal,1.25,"#22364c")+
    path("M36 91Q40 101 51 98L63 91M55 104L97 94M108 86L114 89M105 102L114 104M146 101L130 103M152 96L130 97M154 90L131 90M132 82L123 85M117 96Q116 90 111 88",steel,1)+
    path("M24 36L28 9 40 0H81L79 35 67 57 23 60Z",metal,1.25,"#172d44")+
    path("M24 55L67 52M31 11L54 23 68 50M81 4L74 37",steel,1.2)+
    halo(46,106,22,red)+dot(46,106,9,"none",red,1.2)+
    path("M54 112L82 136H172L188 115H205",red,1.1)+
    path("M149 74L155 66M157 79L168 74M156 106L165 111M159 96L170 98",gold,1.4)+
    note(208,34,"Fingers","Tingling")+note(208,102,"Elbow","Joint pain");
}
export function fitnessCase(id,next){
  return {med:medicine,alc:morning,dive:afterDive}[id](next);
}
