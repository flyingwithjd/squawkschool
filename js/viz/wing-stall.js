// PHAK 5 and AFH 5. Compare the same wing section at two stations.
// Isolate geometric twist. No speed threshold or type-specific stall model.
import {frame, chips, slider} from "./base.js?v=9342e66129";
import {h,s} from "../core/util.js?v=9342e66129";
import {airframe} from "./flightprinciples.js?v=9342e66129";
import {arrow,box,dot,group,label,line,many,path,rad,blue,dim,gold,ink,red} from "./plot.js?v=9342e66129";
import {steel,metal,edge,shadow,flip} from "./drafting.js?v=9342e66129";
import {flightView} from "./flight-view.js?v=9342e66129";
import {washout} from "./washout.js?v=9342e66129";

const critical=16;
const state=angle=>angle>critical?"Separated":angle===critical?"At peak":"Attached";
const color=angle=>angle>critical?red:angle===critical?gold:blue;
export function spanState(root,twist){
  const tip=root-twist;
  // Fraction of each exposed half wing beyond the model's peak.
  const separated=Math.max(0,Math.min(1,(root-critical)/twist));
  return {root,tip,separated};
}

// A paired view in the same scale and airflow. The leading edge is on
// the left. The section rotates around its midchord, positive nose up.
function section(name,angle){
  const c=color(angle),split=angle>critical;
  const dy=55*Math.sin(rad(angle));
  const profile=path("M-55 0C-55-10-32-14-7-11Q29-7 55 0Q6 0-20 4C-42 7-55 4-55 0Z",metal,1.4,"#213953")+
    path("M-51-3Q-42-13-13-10L11-7Q-19-8-50 0Z","none",0,"#476384")+
    line(-29,-11,-29,4,steel,.8)+line(-23,-11,-23,4,steel,.8)+line(18,-7,18,1,steel,.8)+
    many(3,i=>dot(-40+i*29,-4,2,shadow,steel,.7))+
    path("M33-4L55 0H33Z",name==="Tip"?gold:steel,1,name==="Tip"?"#68502a":"#2b455c")+
    line(-61,0,60,0,gold,1.35);
  const top=many(3,i=>{
    const y=-dy-3-i*5;
    const d=`M-74 ${y}C-56 ${y}-55 ${y-4}-35 ${y-4}`+
      (split?`C-3 ${y-4} 27 ${y+4} 74 ${y+5+i*2}`:
        `C-9 ${y-4} 15 ${dy-11-7*i} 74 ${dy+4-7*i}`);
    return path(d,i?"#4c7392":blue,i ? .9 : 1.3);
  });
  const base=path(`M-75 ${-dy+10}C-46 ${-dy+10} -34 1 -15 7S41 ${dy+9} 75 ${dy+12}`,steel,1.1);
  const eddies=split?
    path(`M-33 ${-dy-6}Q-7 ${-dy-10} 74 ${-dy+2}V${dy+1}L52 ${dy}Q-9 ${-dy-1} -33 ${-dy-6}Z`,"none",0,"#de705634")+
    path("M-3-12q12-6 16 0t-6 4M22-4c9-8 21-5 18 0s-12 3-9-1M49 4c10-15 26-12 23-3s-16 5-11 0",red,1.55):"";
  return box(-85,-59,170,115,"#0b1624","#2e465f",8)+
    label(0,-39,name+" · "+angle+"°",ink,"middle",16)+
    line(-77,0,77,0,"#39546f",1,"4 4")+arrow(-77,0,-62,0,blue,1.6,5)+
    top+base+eddies+group(profile,0,0,angle)+label(0,46,state(angle),c,"middle",15);
}

function overview({root,tip,separated}){
  // Render tufts on the exposed wing and cue both ailerons in gold.
  const limit=16+separated*137;
  const strip=separated?path(`M16-13L${limit}-7V19H16Z`,"none",0,"#ef795565"):"";
  const wakes=[
    "M0-8c0 12 7 7 3 17s-12 3-7 0s10 10 3 16s-7 9-1 13",
    "M0-8c-3 12 5 13 1 21s-6 13 0 17s7-6 3-4s-2 8 0 12",
    "M0-8q5 9 0 14t1 13c7 10-1 12-5 18",
    "M0-8c2 6-6 13-1 18s7 11 1 13s-8-5-4-4s9 7 4 15"
  ];
  const tufts=offset=>many(10,i=>{
    const x=22+i*14, detached=x<limit;
    const wake=detached?
      path(wakes[(i+offset)%wakes.length],red,1.65):
      arrow(0,-7,0,27,blue,1.25,3.6);
    return group(dot(0,-8,1.6,detached?red:blue,shadow,.5)+wake,x,0);
  });
  const side=offset=>strip+tufts(offset);
  return group(airframe(7.15,306,40,false)+side(0)+flip(side(2)),180,88)+
    label(16,23,"Airflow",dim,"start",14)+many(3,i=>arrow(22+i*19,32,22+i*19,57,blue,1.35,5))+
    label(244,26,"Root",color(root))+label(320,26,"Tip",color(tip))+
    line(243,34,202,67,color(root),1.25)+dot(202,67,2.25,color(root))+
    line(320,34,328,67,color(tip),1.25)+dot(328,67,2.25,color(tip))+
    path("M54 104V132L43 145",gold,1.25)+dot(54,104,2,gold)+
    label(16,163,"Aileron",gold,"start",14);
}

export function mount(host){
  const f=frame(host,{cls:"capin wing-stall",heading:true,corners:{tl:"Wing twist",tr:"PHAK 5 · AFH 5"}});
  f.stage.style.aspectRatio="360 / 314";
  const svg=s("svg",{class:"full",role:"img",viewBox:"0 0 360 314"},f.stage);
  const span=s("g",{},svg);
  const range=slider(f.ctrl,{label:"Root angle of attack",min:10,max:20,value:17,fmt:a=>a+"°",oninput:render});
  const twist=chips(f.ctrl,[["1","Tip 1° lower"],["3","Tip 3° lower"]],"3",render,{label:"Washout"});
  const result=h("p",{"aria-live":"polite","aria-atomic":"true"});
  f.explainEl.replaceChildren(result,h("p",{class:"assumptions"},
    "This example uses a 16° critical angle throughout and varies only the twist. Real wings also differ in shape, loading and surface condition."));
  f.explainEl.style.display="";
  const view=flightView(f,{diagram:svg,views:[["Quarter",204,42],["Above",180,90],["From tip",270,0]],
    duration:6,render:(ctx,camera)=>washout(ctx,camera,spanState(range.value,Number(twist.value)),critical)});
  function render(){
    const sample=spanState(range.value,Number(twist.value));
    const {root,tip}=sample;
    span.innerHTML=overview(sample)+group(section("Root",root),92,251)+group(section("Tip",tip),268,251);
    svg.setAttribute("aria-label",`Root ${root}°, ${state(root).toLowerCase()}. Tip ${tip}°, ${state(tip).toLowerCase()}. Gold ailerons near both tips.`);
    const message=tip>critical?["Both sections stalled","The disturbed flow reaches the ailerons. Roll control may be weak. Reduce angle of attack to recover attached flow."]:
      tip===critical?["The tip is at the peak",twist.value==="1"?"The tip is at its critical angle. Try 3° of washout at this same root angle.":"Even with 3° of washout, the tip is at its critical angle. Lower the root angle one degree and check the tip again."]:
      root>critical?["The root stalls first","The twist keeps the tip below its critical angle. Air can still follow the surface near the ailerons, preserving some roll control."]:
      root===critical?["The root is at the peak","Raise the angle one more degree. Which section passes the critical angle first?"]:
      ["Flow attached","The tip meets the air at a smaller angle than the root. Raise the root angle and watch where the flow breaks up first."];
    result.replaceChildren(h("strong",{},message[0]+". "),message[1]);
    view.draw(svg.getAttribute("aria-label"));
  }
  render();
  return f;
}
