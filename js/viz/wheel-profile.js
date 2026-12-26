// Wheel-level view for the flight profiles. Looking from the same side as
// the full airplane. Follow the main axle and move the field below it.
// The contact patch belongs to the tire, never to a generic airframe box.
import {s} from "../core/util.js?v=ca0d48736e";
import {path,line,dot,box,group,many,gold,green,dim,ink,blue} from "./plot.js?v=ca0d48736e";
import {edge,metal,steel,shadow} from "./drafting.js?v=ca0d48736e";

const wheel=(x,y,z)=>group(
  dot(0,0,8.55,"#050c15",metal,.95)+dot(0,0,6.4,"#0e1a2a",edge,.86)+
  path("M-5 -5Q0 -9 5 -5",steel,.8)+dot(0,0,4,"#374e68",metal,1)+
  dot(0,0,1.6,shadow,metal,.85),x,y,0,z);

function gear(){
  const body=path("M-51 -51H64L84 -40V-29Q81 -24 65 -23L14 -17Q0 -16 -26 -20L-51 -25Z",metal,1.1,"#1e334a")+
    path("M-42 -33L12 -39H81V-34H44L-46 -28Z",steel,.75,"#33516c")+
    path("M-9 -48V-25Q-9 -22 -5 -22H35L39 -25V-51M45 -26V-49M46 -30L81 -34",steel,.9)+
    line(8,-23,28,-24,metal,1.05)+many(5,i=>line(50+i*3,-36,49+i*3,-32,metal,.65))+
    path("M84 -42L91 -37 84 -33Z",metal,1.2,"#213852")+
    path("M85 -68V-9M84 -13H86",steel,1.2)+line(85,-12,85,-9,gold,2.25);
  const main=path("M2 -21L9 -20 1 -1H-2Z",metal,1.1,"#66819d")+
    path("M-1 -21L-4 -13 -2 -4",steel,1.05)+wheel(0,0,1)+
    path("M-5 -8Q-2 -10 5 -8L9 -5H-10Z",metal,.9,"#2a425b");
  const nose=path("M58 -24H63V-14H58Z",metal,1,"#314b66")+
    line(60.5,-13,60.5,-7,ink,2.5)+path("M58 -15H63L65 -9 61 -6",steel,1)+
    wheel(60,1.35,.85)+path("M58 -9H62V1Q60 5 58 1Z",metal,1,"#415d78")+
    dot(60,1.35,1.3,shadow,metal,.6);
  return body+main+nose;
}
// Wheel-to-ground gaps in the magnified drawing, not feet of clearance.
// Rotate the wheelbase about the main axle. Positive pitch raises the nose.
export function gearGaps(height,pitch){
  const angle=pitch*Math.PI/180;
  const main=height*95,nose=main+60*Math.sin(angle)+1.35*(1-Math.cos(angle));
  return {main,nose,cue:main>.01?"Airborne":nose>.01?"Mains only":"All wheels"};
}
export function wheelProfile(svg){
  const frame=s("g",{"aria-hidden":"true"},svg);
  // The inset only occupies the clear part above the roll. Its position
  // mirrors when the runway moves to the other end for a landing.
  const panel=s("svg",{x:-66,y:0,width:132,height:64,viewBox:"0 0 132 64",overflow:"hidden"},frame);
  panel.innerHTML=box(0,0,132,64,"#091420","none",6)+
    many(7,n=>line(6+n*20,1,6+n*20,64,"#132335",.85))+
    many(3,n=>line(1,10+n*17,131,10+n*17,"#132335",.85));
  const ground=s("g",{},panel),plane=s("g",{},panel);
  plane.innerHTML=gear();
  const patches=s("g",{},panel);
  const mark=x=>s("path",{d:`M${x-7} 54h14`,stroke:gold,"stroke-linecap":"round","stroke-width":2.25},patches);
  const back=mark(30),front=mark(90);
  const outline=s("rect",{x:-66,y:0,width:132,height:64,rx:6,stroke:edge,fill:"none"},frame);
  const status=s("text",{x:0,y:82,"text-anchor":"middle","font-size":14,fill:dim,"font-family":"var(--mono)"},frame);
  function layout(W,H,landing,soft){
    const z=Math.min(W*.00328,H*.0047,1.32);
    frame.setAttribute("transform",`translate(${W*(landing?.755:.245)} 12) scale(${z})`);
    const c=soft?green:blue;
    outline.setAttribute("stroke",c+"99");
    ground.innerHTML=box(0,0,132,18,soft?"#18332f":"#1b2b3c","none",0)+
      (soft?many(26,i=>path(`M${i*5+3} 8l1 -4m-1 4l-2 -5`,"#548980",1)):
        line(2,7,130,7,steel,1.5,"10 7"))+line(0,0,132,0,c,1.3);
  }
  function update(height,pitch){
    const {main,nose,cue}=gearGaps(height,pitch);
    ground.setAttribute("transform",`translate(0 ${54+Math.min(13,main)})`);
    plane.setAttribute("transform",`translate(30 45) rotate(${-pitch})`);
    if(status.textContent!==cue){
      back.setAttribute("visibility",main>.01?"hidden":"visible");
      front.setAttribute("visibility",nose>.01?"hidden":"visible");
      status.textContent=cue;
      status.setAttribute("fill",main>.01?dim:nose>.01?gold:ink);
    }
    return cue;
  }
  return {layout,update};
}
