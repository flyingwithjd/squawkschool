// Freeze position while the heading, selected course and display change.
// Magnetic references coincide in this local model. IFH 9, AIM 1-1.
import {h,s} from "../core/util.js?v=c2f8d58401";
import {frame,slider,chips} from "./base.js?v=c2f8d58401";
import {ink,dim,gold,blue,bg,green,deg,box,grid,line,dot,path,group,many,label} from "./plot.js?v=c2f8d58401";
import {steel,edge,shadow,metal,bearing,overhead} from "./drafting.js?v=c2f8d58401";
import {screw} from "./instrument-art.js?v=c2f8d58401";
const norm=a=>(a%360+360)%360;
const rel=a=>String(norm(a)).padStart(3,"0")+"°";
const shift=a=>norm(a+180)||360;

// Fold the angle about the perpendicular. At either end of a course
// the same angular error subtends the same needle displacement.
export function indication(radial,course){
  const delta=norm(radial-course+180)-180;
  const offset=Math.sign(delta)*Math.min(Math.abs(delta),180-Math.abs(delta));
  const flag=Math.abs(delta)===90?"":Math.abs(delta)<90?"FROM":"TO";
  return {flag,needle:Math.max(-10,Math.min(10,-offset))||0};
}
const tickRing=(r,card,letters=true)=>group(
  many(72,i=>group(line(0,-r,0,-r+(i%6?i%2?4:6:8),i%2?steel:metal,i%2?1:1.35),0,0,5*i))+
  many(12,i=>group(label(0,4,i%3||!letters?String(3*i):"NESW"[i/3],i%3?metal:ink,"middle",13),...bearing(0,0,30*i,r-17),30*i)),0,0,-card);
const toFrom=(flag,x,y)=>!flag?"":group(path("M-5 3L0 -5 5 3Z",ink,1,ink),x,flag==="TO"?-y:y,flag==="TO"?0:180);
function instrument(type,hdg,course,flag,needle,relative){
  const cdi=type==="CDI",hsi=type==="HSI",fixed=type==="ADF";
  const d=needle*3;
  const face=box(-83,-83,166,166,"#17283b",edge,13)+
    many(4,j=>screw(j%2?72:-72,j<2?-72:72,3.8))+
    dot(0,0,81,"#142233",steel)+dot(0,0,78,bg,"#040a14",3)+
    tickRing(74,cdi?course:fixed?0:hdg,!fixed)+dot(0,0,44,shadow,edge)+
    path("M-5 -81L0 -72 5 -81Z",gold,1,gold);
  if(fixed||type==="RMI"){
    const arrow=path("M0 46V-47M-5 -35L0 -47 5 -35ZM-5 40H5",bg,4,bg)+
      path("M0 46V-47M-5 -35L0 -47 5 -35ZM-5 40H5",gold,2,gold);
    return face+group(arrow,0,0,relative)+dot(0,0,6,"#1d2e41",steel)+dot(0,0,2,metal);
  }
  if(hsi) return face+
    group(many(5,i=>i===2?"":dot((i-2)*15,0,2,bg,ink,1.1))+
      path("M0 -48V-28M-5 -35L0 -48 5 -35ZM0 28V48",green,2,green)+
      toFrom(flag,d>0?-12:12,18)+line(d,-26,d,26,green,2.4),0,0,course-hdg)+
    path("M0 -14V13M-13 -3H13M-5 10H5",shadow,5)+
    path("M0 -14V13M-13 -3H13M-5 10H5",gold,2.5);
  return face+
    many(11,i=>i===5?dot(0,0,5,bg,metal):dot((i-5)*6,0,1.55,bg,metal,1))+
    line(d,-Math.sqrt(40**2-d*d),d,Math.sqrt(40**2-d*d),ink,2.6)+toFrom(flag,d>0?-16:16,15)+
    dot(-69,69,13,shadow,steel,1.3)+many(12,i=>group(line(0,-7,0,-11,steel),-69,69,30*i-course))+
    path("M-5 79L0 72 5 79Z",metal,1,metal);
}
function rose(r,hdg,course,isBeacon){
  const angle=isBeacon?shift(r):r;
  const [x,y]=bearing(0,0,angle,49);
  const point=isBeacon?many(3,i=>dot(0,0,4+i*4,"none",blue,1.3))+dot(0,0,1.5,blue):
    path("M-11 0L-5.5 -9.5H5.5L11 0 5.5 9.5H-5.5Z",blue,1.6,shadow)+dot(0,0,2,blue);
  const guide=isBeacon?"":group(line(0,69,0,-69,gold,1.6,"5 3")+
    path("M-4 -23L0 -31 4 -23M-4 30L0 22 4 30",gold,2),0,0,course);
  return dot(0,0,73,"#112237",edge)+dot(0,0,48,"none",edge,.7)+
    many(72,i=>group(line(0,-73,0,i%6?-70:-66,i%6?edge:steel,i%6?.7:1.6),0,0,i*5))+
    many(4,i=>group(label(0,5,"NESW"[i],i?dim:ink,"middle",14),...bearing(0,0,i*90,82)))+
    guide+line(0,0,x,y,blue,1.5,"3 2")+point+
    (isBeacon?group(path("M-4 -24L0 -17 4 -24",blue,1.7),0,0,angle):"")+
    dot(x,y,17,shadow+"cf")+group(path("M-3 -16L0 -21 3 -16Z",gold,1,gold),x,y,hdg)+overhead(x,y,49,hdg)+dot(x,y,1.65,gold);
}

export function mount(host,{beacon=false,initial={}}={}){
  const F=frame(host,{cls:"wx-view navaid capin",heading:true,corners:{tl:beacon?"Point to the beacon":"Read the course",tr:beacon?"NDB":"VOR"}});
  F.stage.style.aspectRatio="360 / 244";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 244",role:"img"},F.stage);
  svg.innerHTML=grid(0,0,360,244,15,10);
  const dyn=s("g",{},svg);
  const modes=beacon?["ADF","RMI"]:["CDI","HSI"];
  const type=chips(F.ctrl,modes,modes.includes(initial.type)?initial.type:modes[0],draw,{label:"Instrument"});
  const position=slider(F.ctrl,{label:beacon?"Bearing to NDB":"Radial",min:1,max:360,value:beacon?initial.bearing??100:initial.radial??4,fmt:deg,oninput:draw});
  const course=beacon?null:slider(F.ctrl,{label:"OBS course",min:1,max:360,value:initial.course??360,fmt:deg,oninput:draw});
  const heading=slider(F.ctrl,{label:"Heading",min:1,max:360,value:initial.heading??(beacon?70:360),fmt:deg,oninput:draw});
  let center;
  if(course){
    // A touch slider may cover more than one degree per pixel. Give the
    // student an exact OBS setting on the current side of the station.
    center=h("button",{class:"chip",type:"button"},"Center needle");
    const flip=h("button",{class:"chip",type:"button"},"Reverse course");
    center.addEventListener("click",()=>{
      const r=position.value;
      course.set(indication(r,course.value).flag==="TO"?shift(r):r);
    });
    flip.addEventListener("click",()=>course.set(shift(course.value)));
    course.el.after(h("div",{class:"chips",role:"group","aria-label":"Adjust OBS course"},center,flip));
  }
  // Clicking the rose and using the slider update the same restorable input.
  svg.addEventListener("click",event=>{
    const p=svg.createSVGPoint();
    p.x=event.clientX;p.y=event.clientY;
    const screen=svg.getScreenCTM();
    if(!screen)return;
    const q=p.matrixTransform(screen.inverse());
    const x=q.x-89,y=q.y-115,r=Math.hypot(x,y);
    if(r>89||r<14)return;
    position.set(norm(Math.round(Math.atan2(x,-y)*180/Math.PI)+(beacon?180:0))||360);
  });
  function draw(){
    const mode=type.value,r=position.value,hdg=heading.value,c=course?.value;
    const {flag,needle}=beacon?{flag:"",needle:0}:indication(r,c);
    if(center)center.disabled=!needle;
    const relative=norm(r-hdg),fixed=mode==="ADF",cdi=mode==="CDI";
    const left=beacon?"To NDB "+deg(r):"Radial "+deg(r);
    const right=beacon?(fixed?"Rel "+rel(relative):"Mag "+deg(r)):deg(c)+" "+(flag||"—");
    const dots=Math.abs(needle)/2;
    const side=needle<0?"left":"right";
    const read=!needle?"Centered":Math.abs(needle)===10?"Full scale "+side:dots+(dots===1?" dot ":" dots ")+side;
    const dir=relative===0?"ahead":relative===180?"behind":(relative<180?relative+"° right":(360-relative)+"° left");
    const head=beacon?"NDB "+dir:!flag?"No TO/FROM":cdi?read:(!needle?"Centered":Math.abs(needle)===10?"At the limit":Math.abs(needle)+"° off course");
    const msg=beacon?(fixed?"The fixed card puts the nose at the top. Read clockwise to the point of the needle.":"The RMI turns the card to put your magnetic heading at the top. Read the magnetic bearing at the arrowhead.")+
      " Heading "+deg(hdg)+" + relative bearing "+rel(relative)+" gives "+deg(r)+" magnetic.":
      !flag?"The selected course is perpendicular to your radial. The flag is between TO and FROM. Turn the selector 90° either way, or use Center needle to see the FROM course.":
      !needle?(flag==="FROM"?"A centered FROM names your radial. You’re on the "+deg(r)+" radial. Reverse the course to see the way back to the station.":
        "The "+deg(c)+" course leads back to the station. Your position is still on the "+deg(r)+" radial. Change Heading and watch what happens to the flag."):
      cdi?"The course line lies "+side+" when you face "+deg(c)+". "+(Math.abs(norm(hdg-c+180)-180)>90?
          "You’re facing the other way. Select the intended direction of travel before using the needle to correct.":
          "Try Center needle. It turns the course selector while your position and heading stay the same."):
      "The gold airplane faces up. Looking toward the green arrowhead, the bar is "+side+" of the shaft. Change Heading to turn the card around the airplane.";
    dyn.innerHTML=label(89,17,left,blue)+label(269,17,mode+" · "+right,ink,"middle",14)+
      group(rose(r,hdg,c,beacon),89,115)+group(instrument(mode,hdg,c,flag,needle,relative),269,115)+
      label(89,227,"HDG "+deg(hdg),dim)+label(269,227,head,gold,"middle",14);
    const title=beacon?(fixed?"Fixed card":"Heading card"):"To center the needle";
    const desc=beacon?(fixed?"Nose at top":"Heading at top"):deg(r)+" FROM · "+deg(shift(r))+" TO";
    svg.setAttribute("aria-label",left+". Heading "+deg(hdg)+". "+mode+" "+right+". "+head+".");
    for(const q of [position,heading,course])if(q)q.input.setAttribute("aria-valuetext",deg(q.value));
    F.caption(title,desc);
    F.explain("<p>"+msg+"</p><p class='assumptions'>Tap the left plot to move the airplane. Magnetic north is up on the plot. "+(beacon?"The nose is always at the top of both instrument views.":"Gold marks the selected course. "+(cdi?"Each dot is 2°. ":"Each dot on this two-dot scale is 5°. ")+"Full scale is 10° here.")+"</p>");
  }
  draw();
  return F;
}
