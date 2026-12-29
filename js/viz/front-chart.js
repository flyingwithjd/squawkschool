// Synthetic observations over one field. Positions can be compared
// between the two analyses for a front, not across the four examples.
import {chips} from "./base.js?v=f818a7bc6f";
import {weatherWindow} from "./weather-window.js?v=f818a7bc6f";
import {path,line,label,box,dot,many,group,gold,blue,ink,dim} from "./plot.js?v=f818a7bc6f";
import {metal,edge,shadow,steel} from "./drafting.js?v=f818a7bc6f";

const cold="#65afff",warm="#ff727b",purple="#d19afb";
const cases={
  cold:{
    name:"Cold", side:"Blue triangles point to the east.",
    data:[
      [85,"190° 12 kt","7 SM","BKN045","23 °C","Still in the warm air","The front is west of the field. Can you count on the wind still favoring the same runway three hours from now?"],
      [270,"300° 16G26 kt","10 SM","SCT035","14 °C","The field is behind the front","The temperature has fallen 9 °C and the wind has swung to the northwest. Visibility improved, but gusts now reach 26 kt. Recheck the runway, crosswind and your limits."]
    ]},
  warm:{
    name:"Warm", side:"Red semicircles face east.",
    data:[
      [49,"130° 8 kt","6 SM","OVC025","9 °C","The surface front is well west","An overcast layer is already present at 2,500 ft. Can the ceiling come down before the red line crosses the field?"],
      [119,"150° 8 kt","2 SM","OVC006","10 °C","The ceiling fell first","The surface front is still west of the field, but the ceiling is down to 600 ft. Moist air rising along the shallow slope can spread low cloud and rain far ahead."]
    ]},
  stationary:{
    name:"Stationary", side:"Alternating triangles and semicircles point to opposite sides.",
    data:[
      [121,"080° 7 kt","3 SM","BKN009","12 °C","A boundary close by","The ceiling is 900 ft and visibility is 3 miles. Predict what the chart might show at 18Z before you count on the weather moving out."],
      [124,"070° 6 kt","2 SM","OVC007","12 °C","Time passed, the front barely moved","Clouds and rain can persist along a stationary boundary. Waiting three hours didn’t improve this trip. Check trends and be ready to postpone."]
    ]},
  occluded:{
    name:"Occluded", side:"Purple semicircles and triangles share the same side.",
    data:[
      [95,"150° 10 kt","4 SM","BKN016","11 °C","The warm air is lifted","A cold front has caught up with a warm front. Layered cloud covers the field. Will the passage guarantee a clear route?"],
      [244,"280° 14 kt","3 SM","OVC008","9 °C","Low cloud lingers after passage","The occlusion is east of the field, yet the ceiling has fallen to 800 ft. Look for precipitation and possible storms hidden in the layers on both sides."]
    ]}
};

function landscape(){
  const river="M-8 124C28 158 65 101 92 113S146 120 153 101S208 122 228 72S276 48 288 13L304 -4";
  return box(0,0,360,159,"#111f30","none",0)+
    many(12,j=>line(22+29*j,0,22+29*j,159,"#203347",.6))+
    many(6,j=>line(0,8+29*j,360,8+29*j,"#203347",.6))+
    many(6,j=>group(path("M-32 91Q3 96 12 75T52 59Q65 60 73 41Q84 18 113 24T170 -7 M211 192Q224 138 273 149T320 122Q326 103 341 103T383 89",j%3?"#22384c":"#2e475a",.92),-j*4,-j*6))+
    path(river,"#295674",4)+path(river,"#65abd5",.95)+
    path("M155 102Q144 91 160 77T139 53Q115 53 114 33T98 -5 M228 72Q242 94 268 91T291 115Q283 135 320 151","#387394",1.25)+
    path("M0 49L37 43 60 71H103L124 65 140 77 212 77 264 132H364 M194 0V44L201 58V88L163 133V167",edge,1.2)+
    many(9,i=>dot([43,83,107,134,231,246,191,146,312][i],[49,70,73,84,97,111,38,31,129][i],2.3,shadow,steel))+
    label(338,21,"N",metal)+path("M338 27L333 43L338 40L343 43Z",metal,1,edge);
}
function boundary(key,x){
  return group(many(10,j=>{
    const round=key==="warm" || (key!=="cold"&&j%2), reverse=key==="stationary"&&round;
    const color=key==="occluded"?purple:round?warm:cold;
    return group(line(0,-13,0,13,color,3)+
      path(round?"M0 -8A8 8 0 0 1 0 8Z":"M0 -8L12 0L0 8Z",color,.75,color),0,(j-4.5)*26,reverse?180:0);
  }),x,78,12);
}
function station(time,wind,vis,sky,temp){
  return dot(180,77,13,shadow,gold,1.6)+line(172,81,188,73,gold,3)+
    box(149,98,62,23,shadow,edge,5)+label(180,114,"FIELD",gold,"middle",13.5)+
    box(0,158,360,74,shadow,"none",0)+line(0,158,360,158,steel)+
    box(9,170,53,47,"#192c40",edge,4)+label(35,199,time,gold,"middle",16)+
    [[72,"Wind",wind],[204,"Vis",vis],[273,"Sky",sky]].map(([x,t,v])=>
      label(x,184,t,dim,"start",13.5)+label(x,207,v,ink,"start",15)).join("")+
    box(139,13,82,25,shadow,edge,5)+label(180,31,temp,ink);
}
export function mount(host,{initial}={}){
  const {F,draw}=weatherWindow(host,"front-chart","Practice analysis",230,"AWH 11, 25");
  let key=initial?.boundary??"cold", time=initial?.time==="18Z"?"18Z":"15Z";
  function show(){
    const {name,side,data}=cases[key], [x,wind,vis,sky,temp,title,why]=data[time==="15Z"?0:1];
    const position=x<180?"west":"east";
    const desc=`${time}. ${name} front ${position} of the field. ${side} Temperature ${temp}. Wind ${wind}, visibility ${vis}, sky ${sky}.`;
    draw(landscape()+boundary(key,x)+station(time,wind,vis,sky,temp),desc,title,why,side+" Times are UTC. Heights are hundreds of feet above the station.");
  }
  chips(F.ctrl,Object.entries(cases).map(([k,obj])=>[k,obj.name]),key,k=>{key=k;show();},{label:"Boundary on the surface chart"});
  chips(F.ctrl,[["15Z","15Z"],["18Z","18Z"]],time,t=>{time=t;show();},{label:"Observation time"});
  show();
  return F;
}
