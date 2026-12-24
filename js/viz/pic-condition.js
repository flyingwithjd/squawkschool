// Preflight, viewed from behind the left stabilizer. Stations follow the
// trainer in c172-model.js. Only the linkage and its travel are schematic.
// Local feet from the elevator hinge: aft, aircraft left, up.
import {chips,tween} from "./base.js?v=0307e35d86";
import {weatherWindow} from "./weather-window.js?v=0307e35d86";
import {path,line,poly,box,label,dot,many,grid,rad,dim,blue,gold,red} from "./plot.js?v=0307e35d86";
import {edge,steel,shadow,metal,yoke,halo} from "./drafting.js?v=0307e35d86";

const halfSpan=17/3,az=-.75,el=.30;
function point(x,z,h=0){
  const along=x*Math.sin(az)+z*Math.cos(az);
  const scale=27.5*20/(20-along*Math.cos(el)-h*Math.sin(el));
  return [142+(x*Math.cos(az)-z*Math.sin(az))*scale,
    134+(along*Math.sin(el)-h*Math.cos(el))*scale].map(n=>Math.round(n*10)/10);
}
const trace=(points,color=steel,w=1,fill="none")=>
  path(poly(points.map(p=>point(...p)))+(fill==="none"?"":"Z"),color,w,fill);

function fixedTail(){
  // Fair curves through the projected tail-cone stations. The center
  // stripe and formers taper to the rudder rather than staying parallel.
  const cone=path("M-10 160Q70 140 158 125C168 122 168 143 160 144Q82 175 -10 232Z",metal,1.2,"#203b58")+
    path("M-8 167Q77 140 162 126L164 130Q72 149 -8 184Z","none",0,"#305476")+
    path("M-6 215Q63 173 163 139L159 144Q73 181 -6 229Z","none",0,"#11263b")+
    path("M-6 190Q73 159 162 132M-6 201Q76 162 162 132M-6 213Q84 166 163 137",steel,.95)+
    path("M19 155C37 151 46 206 33 206M62 145C77 142 84 187 73 187M99 137C111 135 118 169 106 169M130 131C140 128 144 154 135 155",steel,.94);
  const fin=trace([[-5.6,0,.36],[-3,0,.8],[.55,0,4.23],[1.35,0,4.23],[1.05,0,.13],[-2,0,.28]],metal,1.5,"#233c56")+
    trace([[-3,0,.8],[.55,0,4.23],[.75,0,4.23],[-2.55,0,.79]],steel,.8,"#355571")+
    trace([[1.07,0,.13],[1.37,0,4.23],[2.1,0,4.23],[2.6,0,2.68],[2.75,0,.38],[2.3,0,.13]],metal,1.4,"#172c41")+
    many(5,i=>{
      const h=.88+i*.73;
      return trace([[-3+1.035*(h-.8),0,h],[1.04+h*.073,0,h]],steel,.85)+
        trace([[1.05+h*.073,0,h],[h<2.68?2.75-.06*(h-.38):2.60-.32*(h-2.68),0,h]],steel,.85);
    })+trace([[1.1,.04,.3],[1.4,.04,4.15]],shadow,2.5)+
    trace([[1.53,.04,.48],[1.71,.04,3.8]],steel,.9)+halo(...point(1.07,0,4.32),10,red);
  return cone+fin;
}
function stabilizer(side){
  const at=b=>-2.3+.9*(b-.4)/(halfSpan-.4);
  return trace([[-2.3,.4*side],[0,.38*side],[0,side*halfSpan],[-1.4,side*halfSpan]],metal,1.4,"#243f59")+
    trace([[0,side*halfSpan],[-1.4,side*halfSpan],[-1.37,side*halfSpan,-.13],[0,side*halfSpan,-.1]],steel,.85,"#0b1725")+
    trace([[-2.3,.4*side],[-1.4,side*halfSpan],[-1.14,side*halfSpan],[-2,.4*side]],steel,.9,"#365777")+
    many(7,i=>{const b=.75+i*.71;return trace([[at(b),b*side],[0,b*side]],steel,.86);})+
    trace([[-.65,.4*side],[-.34,side*halfSpan]],steel,.8);
}
const chord=z=>1.45-.35*(z-.45)/(halfSpan-.45);
function edgeAt(side,b,angle,x=chord(b)){
  return [Math.cos(angle)*x,b*side,Math.sin(angle)*x];
}
function elevator(side,amount,bind){
  const at=(b,x)=>edgeAt(side,b,rad(26*amount),x);
  const color=bind?red:gold;
  return trace([at(.46,0),at(halfSpan,0),at(halfSpan),at(.46)],color,1.5,bind?"#693c3a":"#705327")+
    many(11,i=>{const b=.75+.46*i;return trace([at(b,0),at(b)],color,.85);})+
    (side<0?trace([at(.54,.94),at(2.98,.94),at(2.98),at(.54)],metal,.9,"#835c26"):"")+
    many(3,i=>dot(...point(...at(.95+2.13*i,0)),1.8,shadow,metal,1));
}

function scene(){
  return grid(0,0,360,250,12,8)+
    stabilizer(-1)+'<g class="far-elevator"></g>'+fixedTail()+stabilizer(1)+
    '<g class="near-elevator"></g>'+
    box(209,9,142,53,shadow,edge)+label(217,30,"Annual current",metal,"start",15.5)+
    '<g class="ad-record"></g>'+
    box(9,7,85,82,shadow,edge,8)+label(51,25,"Yoke",dim,"middle",15)+
    line(84,35,84,78,steel,1.4)+line(81,35,87,35,dim,1.2)+line(81,78,87,78,dim,1.2)+
    '<g class="elevator-input"></g>';
}

export function mount(host,{draft={}}={}){
  const {F,svg,draw}=weatherWindow(host,"pic-condition","Before takeoff",252,"14 CFR 91.7");
  let binds=draft.binds??true,overdue=draft.overdue??false;
  let travel=binds ? .21 : 1,stop;
  chips(F.ctrl,[["stuck","Binds"],["free","Free travel"]],binds?"stuck":"free",v=>{
    binds=v==="stuck";render(true);
  },{label:"Elevator check"});
  chips(F.ctrl,[["current","AD current"],["late","AD overdue"]],overdue?"late":"current",v=>{
    overdue=v==="late";render(false);
  },{label:"Airworthiness directive"});
  const art=scene();
  function render(move){
    stop?.();
    Object.assign(draft,{binds,overdue});
    const status=binds?"Stops early":"Elevator up";
    const title=binds?(overdue?"Two reasons to stop":"A fresh problem after the annual"):
      overdue?"The controls pass. The records don’t.":"Keep checking the airplane";
    const desc=binds?"The yoke catches partway back. Stop the check without forcing it. Have the problem evaluated before flight."+(overdue?" The overdue directive also needs attention.":" Yesterday’s sign-off cannot tell you how the controls work today."):
      overdue?"An applicable airworthiness directive (AD) is past its compliance deadline. A normal control check cannot clear it. Resolve the AD before flight.":
      "The elevator rises as you pull back. This check and the directive look good. You still need to check the other controls, the rest of the airplane and its records.";
    draw(art,`Annual inspection current. Applicable airworthiness directive ${overdue?"overdue":"complied with"}. Yoke aft. ${status}.`,title,desc,
      "One part of a control check, exaggerated for clarity. Compare the controls and the AD independently. §39.7 · §91.403");
    svg.querySelector(".ad-record").innerHTML=label(217,52,overdue?"AD overdue":"AD current",overdue?red:blue,"start",15.5);
    const near=svg.querySelector(".near-elevator"),far=svg.querySelector(".far-elevator"),input=svg.querySelector(".elevator-input");
    const color=binds?red:gold;
    function pose(v){
      travel=v;
      near.innerHTML=elevator(1,v,binds);
      far.innerHTML=elevator(-1,v,binds);
      const [x,y]=point(...edgeAt(1,5.1,rad(v*26),.92));
      input.innerHTML=yoke(46,53+26*v,0,.58)+dot(84,35+43*v,3.5,color)+
        path(`M${x} ${y}L323 211V225H302`,color,1.25)+dot(x,y,2.4,shadow,color,1.5)+
        label(293,230,status,color,"end",16);
    }
    const target=binds ? .21 : 1;
    if(move){
      const before=travel;
      stop=tween({t:0},{t:1},630,({t})=>pose(t<.5?(1-2*t)*before:(2*t-1)*target));
    }else pose(target);
  }
  F.on(()=>stop?.());
  render(false);
  return F;
}
