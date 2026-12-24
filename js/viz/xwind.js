// Same course-up reference for the wind, airplane and the two vector diagrams.
// PHAK Ch 11, 16, AFH Ch 9 and the specific 172S handbook cited in WX1.
import { frame, chips, slider, svg, loop, ACC, INK } from "./base.js?v=0307e35d86";
import { h, s } from "../core/util.js?v=0307e35d86";
import { T, topPlane } from "./shapes.js?v=0307e35d86";
import { responsive } from "./phone.js?v=0307e35d86";
import { bearing, circle, runway, windTriangle } from "./wind-math.js?v=0307e35d86";

import { paintNumber } from "./number-paint.js?v=0307e35d86";

const cool = "#95cbe9", pale = "#b0c4d7", grid = "#2b4056";
const round = v => Math.round(Math.abs(v) * 10 + 1e-8) / 10;
const knots = v => round(v) + " kt";
const line = (parent,d,stroke=grid,w=1,more={}) =>
  s("path",{d,stroke,"stroke-width":w,fill:"none","stroke-linecap":"round",...more},parent);
const turn = (el,a) => el.setAttribute("transform", `rotate(${a})`);
function label(parent,x,y,t,size=14,color=pale,anchor="middle") {
  size=Math.max(17,size);
  const n=T(parent,x,y,t,{anchor,size,op:1,fill:color,weight:500,upper:false});
  n.setAttribute("letter-spacing",.2);
  return n;
}

// A velocity arrow with a head that shrinks instead of reversing when the
// component becomes small. Keep its endpoint on the actual vector tip.
function vector(parent,color) {
  const stem=line(parent,"",color,3.25);
  const tip=s("path",{fill:color},parent);
  return (x1,y1,x2,y2)=>{
    const dx=x2-x1, dy=y2-y1, length=Math.hypot(dx,dy);
    if(length<.8){stem.setAttribute("d","");tip.setAttribute("d","");return;}
    const size=Math.min(11,length*.65), vx=dx/length, vy=dy/length;
    const x=x2-vx*size,y=y2-vy*size;
    stem.setAttribute("d",`M${x1} ${y1}L${x} ${y}`);
    tip.setAttribute("d",`M${x2} ${y2}L${x-vy*size*.5} ${y+vx*size*.5}L${x+vy*size*.5} ${y-vx*size*.5}Z`);
  };
}

function plan(parent,F,wca) {
  const g=s("g",{transform:"translate(200 201)"},parent);
  s("circle",{r:191,fill:"#0a1422",stroke:grid},g);
  for(const r of [76,141,152])s("circle",{r,fill:"none",stroke:grid,"stroke-dasharray":r===76?"2 6":""},g);
  line(g,"M-140 0 H140 M0 -140 V140",grid,1,{"stroke-dasharray":"4 6"});
  const rim=s("g",{},g);
  // Labels stay upright when the heading changes.
  const marks=[];
  for(let i=0;i<360;i+=5) {
    const major=i%30===0;
    line(rim,`M0 -142 V-${major?154:i%10===0?149:146}`,major?pale:"#667d94",major?1.8:1,{transform:`rotate(${i})`});
    if(major) marks.push({angle:i,n:label(g,0,0,bearing(i).slice(0,3),15,i%90===0?INK:pale)});
  }
  const air=s("g",{"stroke-dasharray":"6 55",opacity:.46},g);
  for(let j=-5;j<=5;j++){
    const x=j*24, r=Math.sqrt(133**2-x**2);
    line(air,`M${x} ${-r}V${r}`,ACC,1.4,{pathLength:2*r});
  }
  let drift=0,speed=0;
  const motion=loop(F,(_,ms)=>{
    drift=(drift+speed*ms*.0027)%61;
    air.setAttribute("stroke-dashoffset",-drift);
  });
  let near,far;
  if(wca) {
    line(g,"M0 132 V-131",cool,2.4,{"stroke-dasharray":"6 5"});
    line(g,"M-6 -123 L0 -134 6 -123",cool,2.4);
  } else {
    // Keep all runway paint inside a 101-unit radius. Even a wind
    // directly along the centerline must leave both numbers readable.
    s("rect",{class:"dial-runway",x:-19,y:-98,width:38,height:196,fill:"#28374b",stroke:"#8ba4c0"},g);
    line(g,"M-16 -96V96M16 -96V96","#a9bbce",1);
    line(g,"M0 -60 V60",INK,1.6,{"stroke-dasharray":"8 6"});
    for(let i=-4;i<=4;i++)if(i) {
      const x=i*3.25;
      line(g,`M${x} -94 v10 M${x} 94 v-10`,INK,1.85);
    }
    near=s("g",{},g);
    far=s("g",{},g);
  }
  const airplane=s("g",{},g);
  if(wca)line(airplane,"M0 -34 V-127",INK,2);
  topPlane(s("g",{transform:wca?"scale(.13)":"scale(.119)"},airplane),{stroke:"#d5e5f2",w:7,fill:"#162638"});
  const wind=s("g",{},g);
  // This fixed-length pointer identifies the source. The adjacent velocity
  // plot shows magnitude to scale.
  const tip=wca?-68:-105,shaft=`M0 -132V${tip-13}`;
  line(wind,shaft,"#0b121c",8);
  line(wind,shaft,ACC,4);
  s("path",{class:"dial-tip",d:`M-8 ${tip-14} L0 ${tip} 8 ${tip-14}Z`,fill:ACC,stroke:"#0b121c","stroke-width":1},wind);
  s("circle",{cx:0,cy:-135,r:6,fill:ACC,stroke:"#161b22","stroke-width":2},wind);
  const grip=s("circle",{cx:0,cy:-122,r:31,fill:"transparent"},wind);
  grip.style.cssText="touch-action:none;cursor:grab";
  return {g,grip,update(course,kt,t) {
    turn(rim,-course);
    for(const {angle,n} of marks) {
      const a=(angle-course)*Math.PI/180;
      n.setAttribute("x",170*Math.sin(a)); n.setAttribute("y",5-170*Math.cos(a));
    }
    if(near && near.dataset.course!==String(course)){
      near.dataset.course=course;
      near.innerHTML=paintNumber(runway(course),0,79,0,.26,INK);
      far.innerHTML=paintNumber(runway(course+180),0,-79,180,.26,INK);
    }
    turn(airplane,wca?t.correction:0);
    turn(wind,t.angle);turn(air,t.angle);
    speed=kt;
    for(const n of [air,wind])n.setAttribute("visibility",kt?"visible":"hidden");
    if(kt)motion.start();else motion.stop();
  }};
}


function triangle(parent,wca) {
  const plot=s("g",{transform:"translate(200 167)"},parent);
  for(let x=-120;x<=120;x+=30)line(plot,`M${x} -132 V132 M-144 ${x}H144`,grid,1,{opacity:.7});
  const top=label(parent,200,23,wca?"VELOCITY TRIANGLE":"WIND COMPONENTS",14);
  const direction=label(parent,200,315,"",15,ACC);
  const foot=s("g",{transform:"translate(26 347)"},parent);
  const summary=(x,c,name)=>{
    line(foot,`M${x} -5h21`,c,3);
    label(foot,x+29,0,name,14,INK,"start");
    return label(foot,x+29,24,"",16,c,"start");
  };
  const first=summary(0,INK,wca?"True airspeed":"Across");
  const second=summary(187,cool,wca?"Groundspeed":"Along");
  const fill=s("path",{fill:"#83c0ff",opacity:.10},plot);
  const along=vector(plot,cool);
  const across=vector(plot,INK);
  const wind=vector(plot,ACC);
  const base=s("circle",{r:4.2,fill:INK},plot);
  return (course,from,kt,tas,t)=>{
    const {cross,head,gs,along:forward}=t;
    direction.textContent=kt?`Wind from ${bearing(from)} · ${kt} kt`:"Calm";
    first.textContent=wca?knots(tas):knots(cross)+(cross>0?" R":cross<0?" L":"");
    second.textContent=wca?knots(gs):knots(head)+(head<0?" tail":head>0?" head":"");
    let fromX,fromY,bendX,bendY,endX,endY;
    // For course correction, the air and wind vectors add to the ground
    // vector. For runway work, the two components add to the wind vector.
    if(wca) {
      const k=241/Math.max(gs,forward);
      fromX=-cross*k/2;fromY=120.5;
      bendX=-fromX;bendY=fromY-forward*k;
      endX=fromX;endY=fromY-gs*k;
    } else {
      const k=8;
      fromX=cross*k/2;fromY=-head*k/2;
      bendX=-fromX;bendY=fromY;
      endX=-fromX;endY=-fromY;
    }
    fill.setAttribute("d",`M${fromX} ${fromY}L${bendX} ${bendY}L${endX} ${endY}Z`);
    base.setAttribute("cx",fromX);base.setAttribute("cy",fromY);
    const collinear=wca?Math.abs(cross)<1e-8:cross===0||head===0;
    // Separate parallel arrows when a component lies directly under the resultant.
    const dx=collinear&&(wca||!cross)?8:0,dy=collinear&&!wca&&cross?8:0;
    if (wca) {
      along(fromX-dx,fromY,endX-dx,endY);
      across(fromX+dx,fromY,bendX+dx,bendY);
      wind(bendX+3*dx,bendY,endX+3*dx,endY);
    } else {
      across(fromX,fromY-dy,bendX,bendY-dy);
      along(bendX-dx,bendY,endX-dx,endY);
      wind(fromX+dx,fromY+dy,endX+dx,endY+dy);
    }
    top.textContent=(!wca && head===0 && kt)?"DIRECT CROSSWIND":
      wca?"VELOCITY TRIANGLE":head<0?"TAILWIND COMPONENTS":"WIND COMPONENTS";
  };
}

export const mount=responsive(build);
function build(host,opts,phone,saved) {
  const wca=opts.mode==="wca";
  let course=opts.conditions?.course??saved.course??opts.rwy??270, from=opts.conditions?.from??saved.from??opts.initial?.from??opts.wind??310;
  let kt=opts.conditions?.kt??saved.kt??opts.initial?.kt??opts.kt??15,tas=saved.tas??110,view=saved.view||"plan";
  const F=frame(host,{cls:"wind-lab",heading:true,corners:{tl:"Plan view",tr:"Wind"}});
  const el=svg(F.stage,phone?"0 0 400 400":"0 0 848 400");
  el.setAttribute("role","img");
  F.stage.style.aspectRatio=phone?"1":"848 / 400";
  const compass=s("g",{},el);
  const diagram=s("g",{transform:phone?"":"translate(438 0)"},el);
  if(!phone)line(el,"M421 32 V368",grid,1);
  const dial=plan(compass,F,wca);
  const plot=triangle(diagram,wca);
  function layout(value) {
    view=value;
    compass.style.display=phone&&value!=="plan"?"none":"";
    diagram.style.display=phone&&value==="plan"?"none":"";
  }
  if(phone) {
    const switcher=chips(F.root,[["plan","Plan view"],["vectors",wca?"Wind triangle":"Components"]],view,layout,{label:"Wind diagram"});
    F.stage.before(switcher.el);
  }
  layout(view);
  const status=h("div",{class:"wind-stats"});
  const makeStat=name=>{
    const b=h("b",{});
    status.append(h("div",{},h("span",{},name),b));
    return b;
  };
  const primary=makeStat(wca?"Heading":"Crosswind");
  const secondary=makeStat(wca?"Correction":"Along");
  const third=makeStat(wca?"Groundspeed":opts.personal?"Your limit":"Angle off");
  const note=h("p",{class:"wind-note"});
  F.stage.after(status);
  F.ctrl.after(note);
  const hdg=slider(F.ctrl,{label:wca?"Course":"Runway",min:10,max:360,step:10,value:course,fmt:bearing,oninput:v=>{course=v;update();}});
  const wd=slider(F.ctrl,{label:"Wind from",min:0,max:355,step:5,value:from,fmt:bearing,oninput:v=>{from=v;update();}});
  const speed=slider(F.ctrl,{label:"Wind speed",min:0,max:30,value:kt,fmt:knots,oninput:v=>{kt=v;update();}});
  if(opts.conditions){
    opts.conditions.apply=(wind,velocity)=>{
      if(from===wind && kt===velocity)return;
      wd.set(wind,false); speed.set(velocity,false);
      from=wind;kt=velocity;update();
    };
    F.on(()=>{delete opts.conditions.apply;});
  }
  let flip;
  if(wca)slider(F.ctrl,{label:"True airspeed",min:60,max:140,step:5,value:tas,fmt:knots,oninput:v=>{tas=v;update();}});
  else {
    flip=h("button",{class:"chip wind-flip",type:"button"});
    flip.onclick=()=>hdg.set(circle(course+180)||360);
    F.ctrl.append(flip);
  }
  function update() {
    const t=windTriangle(course,from,kt,tas);
    if(opts.conditions) Object.assign(opts.conditions,{course,from,kt});
    const cross=knots(t.cross)+(t.cross>0?" from right":t.cross<0?" from left":"");
    const along=knots(t.head)+(t.head<0?" tail":t.head>0?" head":"");
    const hd=bearing(t.heading), corr=round(t.correction)+"°"+(t.cross>0?" right":t.cross<0?" left":"");
    const title=wca?`Course ${bearing(course)}`:`Runway ${runway(course)} · ${bearing(course)}`;
    const winds=kt?`Wind ${bearing(from)} · ${kt} kt`:"Calm";
    F.corner("tl",title);F.corner("tr",winds);
    el.setAttribute("aria-label",`${title}. ${winds}. ${cross} crosswind. ${along} along the track.`+
      (wca?` Steer ${hd} for ${knots(t.gs)} groundspeed.`:""));
    dial.update(course,kt,t);plot(course,from,kt,tas,t);
    primary.textContent=wca?hd:phone?cross.replace(" from "," "):cross;
    secondary.textContent=wca?corr:along;
    third.textContent=wca?knots(t.gs):opts.personal?knots(opts.personal):kt?Math.abs(t.angle)+"°":"—";
    const excess=opts.personal && Math.abs(t.cross)>opts.personal+1e-8;
    status.classList.toggle("over",!!excess);
    if(flip)flip.textContent="Compare Runway "+runway(course+180);
    if(wca) {
      note.textContent=t.cross?`Point the nose ${corr} of course to cancel the sideways drift.`:
        "No drift to correct. The nose and ground track line up.";
    } else {
      const warning=opts.personal?(excess?"Above your limit. ":
        Math.abs(Math.abs(t.cross)-opts.personal)<1e-8?"At your limit. ":"Below your crosswind limit. "):"";
      note.textContent=excess?"Both ends exceed your limit. The crosswind stays just as strong from the other side.":warning+
        (!kt?"There is no wind component along or across this runway.":
        t.head<0?(opts.conditions?"The tailwind is outside this brief. Compare the other end.":"Tailwind. Compare the other end before deciding."):
        t.head===0?"Direct crosswind. Switching ends only changes which side it comes from.":
        t.cross===0?"Switch ends to see the same wind become a tailwind.":"Switch ends to see the crosswind change sides and the headwind become a tailwind.");
    }
  }
  // Drag only the amber handle. Touching the rest of the drawing scrolls the lesson.
  function drag(e) {
    const m=dial.g.getScreenCTM();
    if(!m)return;
    const pt=el.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
    const {x,y}=pt.matrixTransform(m.inverse());
    if(Math.hypot(x,y)<20)return;
    wd.set(circle(Math.round((course+Math.atan2(x,-y)*180/Math.PI)/5)*5));
  }
  dial.grip.addEventListener("pointerdown",e=>{
    if(e.button!==0||!e.isPrimary)return;
    dial.grip.setPointerCapture(e.pointerId);
  });
  dial.grip.addEventListener("pointermove",e=>{
    if(dial.grip.hasPointerCapture(e.pointerId))drag(e);
  });
  F.explain("Drag the amber arrow or use <strong>Wind from</strong>. The arrow points downwind. Use the same north reference throughout. "+
    (wca?"Lower the airspeed in a crosswind. The white airspeed vector and amber wind vector still add up to the blue ground track, but the nose points farther into the wind. <span class='src'>PHAK Ch 16</span>":
    "At 30° off the runway, half the wind speed acts across it. At 60°, about 87% does. Multiply wind speed by the sine of the angle for crosswind, or by the cosine for headwind. <span class='src'>PHAK Ch 11 · AFH Ch 9</span>"));
  update();
  return {snapshot:()=>({course,kt,from,tas,view}),destroy:()=>F.destroy()};
}
