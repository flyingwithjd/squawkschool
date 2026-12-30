// Short, independent experiments for the three concepts in GL3 that are
// easiest to get wrong from prose alone. Values are teaching examples.
// PHAK 4–5 and NASA Glenn, Forces in a Climb / Wing Geometry / Bernoulli.
import { h, s } from "../core/util.js?v=352907c997";
import { frame, chips, slider, sceneClock } from "./base.js?v=352907c997";
import { box,path as shape,group,many,dot,line as mark } from "./plot.js?v=352907c997";
import { metal,steel,shadow,flip,halo,edge } from "./drafting.js?v=352907c997";
const sideSmall=new URL("../../assets/skyhawk-small.webp",import.meta.url).href;
const sideLarge=new URL("../../assets/skyhawk-side.webp",import.meta.url).href;
import { selectedInk as gold, previewInk as ink } from "./wire-palette.js?v=352907c997";

// Resolve weight parallel and perpendicular to a straight, constant-speed,
// wings-level flight path, with thrust aligned with the path.
const weight=2000, drag=250;
export const glideAngle=-Math.asin(drag/weight)*180/Math.PI;
export function balance(degrees) {
  const angle=degrees*Math.PI/180;
  const along=weight*Math.sin(angle);
  return {angle, weight, drag, along, lift:weight*Math.cos(angle), thrust:drag+along};
}
export function rectangle(span) {
  const area=162;
  return {area, span, chord:area/span, ratio:span*span/area};
}
// Ideal steady, incompressible flow with no height change or losses.
// Constant mass flow and 20 m/s inlet speed. Report pressure RELATIVE
// to the inlet, not total or absolute pressure.
export function venturi(percent) {
  const inlet=20, speed=inlet*100/percent;
  return {inlet,speed,drop:.5*1.225*(speed**2-inlet**2)};
}

const muted="#a8b9cd", rule="#52657d", blue="#9accec";
const whole=n=>Math.round(n).toLocaleString("en-US");
const degree=n=>(n<0?"−"+Math.abs(n):String(n))+"°";
function text(g,x,y,words,color=ink,size=12,weight=550) {
  const label=s("text",{x,y,fill:color,"text-anchor":"middle","font-size":size,
    "font-weight":weight,"font-family":"var(--mono,monospace)"},g);
  label.textContent=words;
}
function line(g,x1,y1,x2,y2,color=rule,dash="",width=1) {
  s("line",{x1,y1,x2,y2,stroke:color,"stroke-width":width,"stroke-dasharray":dash},g);
}
function arrow(g,x,y,dx,dy,color=ink,width=2) {
  const length=Math.hypot(dx,dy);
  if(length<2)return;
  const head=Math.min(length*.5,5+width);
  const a=s("g",{transform:`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`},g);
  line(a,0,0,length-head*.6,0,color,"",width);
  s("path",{d:`M${length} 0l${-head} ${-head*.48}v${head*.96}Z`,fill:color},a);
}

const path={
  title:"Steady flight", source:"PHAK 5", control:"Flight path angle",
  // Snap the last degree of descent to this example’s exact power-off
  // glide. Round the angle only for display, after solving the forces.
  min:-7,max:10,initial:0,format:n=>degree(n===-7?+glideAngle.toFixed(1):n),
  options:[[-7,"Glide"],[-6,"Descend"],[0,"Level"],[10,"Climb"]],
  note:"In this example weight is 2,000 lb, drag stays at 250 lb and thrust acts along the path. Arrows show direction, with lengths exaggerated for clarity.",
  draw(g,w,height,n){
    const deg=n===-7?glideAngle:n,glide=deg===glideAngle;
    const {angle,lift,weight,drag,thrust,along}=balance(deg);
    const h=height-58,x=w/2,y=h/2,c=Math.cos(angle),sn=Math.sin(angle);
    const span=Math.min(164,w*.218), dy=Math.min(111,h*.5-49);
    if(deg)line(g,10,y,w-10,y,rule,"3 5");
    const axis=s("g",{transform:`translate(${x} ${y}) rotate(${-deg})`},g);
    line(axis,-w*.6,0,w*.6,0,muted,"6 6");
    const axial=force=>force<1e-8?0:11+(w*.455-span-11)*force/600;
    arrow(axis,-span,0,-axial(drag),0,ink,2.5);
    arrow(axis,span,0,axial(thrust),0,gold,2.5);
    const clear=Math.min(span*.34,dy*.53);
    arrow(axis,0,-clear,0,-(dy-clear)*lift/weight,blue,2.5);
    arrow(g,x,y+clear,0,dy-clear,ink,2.5);
    const plane={href:span<117?sideSmall:sideLarge,x:-span,y:-span/3,width:2*span,height:2*span/3,transform:"scale(-1 1)"};
    s("image",plane,axis);s("image",plane,axis);
    const size=w<380?11:12, offset=w*.345;
    function label(lx,ly,title,value,color){
      text(g,lx,ly,title,color,size);
      text(g,lx,ly+16,whole(value)+" lb",color,size+1,650);
    }
    // Keep the horizontal reference out of the labels as the path rotates.
    const rise=offset*sn/c;
    label(x-offset,y+Math.min(0,rise)-34,"DRAG",drag,ink);
    label(x+offset,y+Math.min(0,-rise)-34,"THRUST",thrust,gold);
    label(x-dy*sn,20,"LIFT",lift,blue);
    label(x,h-31,"WEIGHT",weight,ink);
    // Show the part of weight acting along the path in the equation
    // instead of drawing a fifth force through the aircraft.
    s("rect",{x:0,y:h,width:w,height:58,fill:"#111f30"},g);
    line(g,0,h,w,h,"#30445d");
    const gap=Math.min(w*.335,184);
    label(x-gap,h+21,"DRAG",drag,ink);
    label(x,h+21,"GRAVITY",Math.abs(along),blue);
    label(x+gap,h+21,"THRUST",thrust,gold);
    text(g,x,h+52,"along path",muted,10);
    text(g,x-gap/2,h+34,deg<0?"−":"+",muted,18);
    text(g,x+gap/2,h+34,"=",muted,18);
    const amount=whole(Math.abs(along)),diff=Math.round(Math.abs(along)/weight*100);
    const result=glide?"Gliding at constant speed":deg===0?"Thrust balances drag":deg>0?"Weight pulls back along the climb":"Weight helps pull the airplane forward";
    const detail=glide?"Weight still points straight down. Its 250 lb pull along this glide balances drag, so the airplane holds speed without engine thrust."
      :deg===0?"The path is horizontal. Weight acts straight down, so none of it pulls along the path. Try a climb at the same speed."
      :`At ${Math.abs(deg)}°, about ${diff}% of the weight (${amount} lb) acts ${deg>0?"against":"along"} the direction of travel. ${deg>0?"Add it to":"Subtract it from"} the 250 lb of drag to get ${whole(thrust)} lb of thrust.`;
    return [result,detail,`${path.format(n)} flight path. Lift ${whole(lift)}, weight 2,000, thrust ${whole(thrust)} and drag 250 pounds.`];
  }
};

// The fuselage and tail are a fixed reference. Resize only the wing.
// The rectangular reference area includes the span across the cabin.
export function airframe(scale,width,depth,showArea=true){
  const fuselage=shape("M0 -42Q-8 -41 -9 -36L-11 -13L-10 7 -4 48 -2 62H2L4 48 10 7 11 -13 9 -36Q8 -41 0 -42Z",metal,.95,"#162f47")+
    shape("M-9 -26L-7 -37Q0 -41 7 -37L9 -26M-10 9Q0 16 10 9L6 24Q0 28 -6 24Z",steel,.7,shadow)+
    shape("M-10 -17L-9 -25Q0 -29 9 -25L10 -17Z",metal,.8,shadow)+
    shape("M-8 -25L-6 -17M8 -25L6 -17M-4 24L-3 13 M4 24L3 13 M0 27V48",steel,.8)+
    shape("M-31 59L-30 48 0 45 30 48 31 59 3 59 0 63 -3 59Z",steel,1,"#263f59")+
    shape("M-30 54H30 M-14 54V59M14 54V59 M-2 59L0 34 2 59 0 65Z",metal,.8,"#324963")+
    shape("M0 -40L-1 -44Q-1 -47 0 -48L1 -44V-40Z",metal,1,metal)+
    shape("M-19 -44H17L19 -43H-17Z",metal,.85,metal)+mark(-1,-42,1,-42,steel,1)+
    dot(0,-44,1.8,metal)+halo(0,63,6,"#ffad69");
  const tip=width/2, half=depth/2;
  const outline=showArea?gold:metal;
  const side=shape(`M${-tip+2} ${-half}v${depth}M-2 ${-half}v${depth}`,showArea?"#bc9553":steel,.7)+
    many(Math.max(3,Math.floor(tip/10)),i=>{
      const x=-(i+1)*(tip-8)/Math.max(3,Math.floor(tip/10));
      return mark(x,-half+1,x,half-1,showArea?"#c59b505e":"#a6c4ed45",.85);
    })+
    mark(-tip,-half*.45,0,-half*.45,showArea?"#ffe4a9":steel,.82)+
    box(-tip+3,depth*.22,tip*.48-3,depth*.28,"#564126",gold,.5)+
    box(-tip*.52+1,depth*.22,tip*.52-11,depth*.28,showArea?"#322c25":"#21344b",showArea?"#eab262":steel,.5)+
    dot(-tip*.28,-half*.28,Math.min(depth*.09,2.7),"#281f11",gold,.9);
  return group(fuselage,0,0,0,scale/4.7)+
    box(-tip,-half,width,depth,showArea?"#493a24":"#1a334d",outline,1)+side+flip(side)+
    mark(-tip,half,tip,half,outline,1.2)+halo(-tip,-half*.27,7,"#ff9783")+halo(tip,-half*.27,7,"#90ebb6");
}

const plan={
  title:"Wing planform", source:"PHAK 5", control:"Wingspan",
  min:24,max:54,initial:36,format:n=>n+" ft",options:[[27,"Short"],[36,"Medium"],[54,"Long"]],
  note:"Top view of a rectangular wing. The area stays at 162 ft². Compare wings at the same lift, airspeed, air density and span efficiency.",
  draw(g,w,h,n){
    const {chord,ratio}=rectangle(n);
    const scale=Math.min((w-58)/54,(h-82)/25);
    const width=n*scale, depth=chord*scale, mid=w/2, y=h*.49;
    const l=mid-width/2,r=mid+width/2,top=y-depth/2,bot=y+depth/2;
    const lineY=35;
    line(g,l,lineY-5,l,top-4,rule);line(g,r,lineY-5,r,top-4,rule);
    arrow(g,mid,lineY,width/2,0,gold,1.4);arrow(g,mid,lineY,-width/2,0,gold,1.4);
    text(g,mid,22,"SPAN  "+n+" ft",gold,14);
    const aircraft=s("g",{transform:`translate(${mid} ${y})`},g);
    aircraft.innerHTML=airframe(scale,width,depth);
    line(g,r+4,top,r+20,top);line(g,r+4,bot,r+20,bot);
    line(g,r+14,top,r+14,bot,ink,"",1.6);
    line(g,r+14,bot+3,r+14,h-36,rule);
    const px=Math.min(r+14,w-54),dx=Math.max(55,mid*.45);
    line(g,r+14,h-36,px,h-36,rule);
    const size=w<370?11:12;
    text(g,mid-dx,h-15,"AREA 162 ft²",muted,size);
    text(g,px,h-15,"CHORD "+Number(chord.toFixed(2))+" ft",ink,size);
    const drag=(36/n)**2;
    return ["Aspect ratio "+Number(ratio.toFixed(2))+(n===36?"":` · ${Math.abs(Math.round((drag-1)*100))}% ${n<36?"more":"less"} induced drag than at 36 ft`),
      `${n}² ÷ 162 = ${Number(ratio.toFixed(2))}. ${n<36?"A shorter wing must be wider to keep the same area. It produces more induced drag in this comparison.":n>36?"Spreading the same area over a longer span reduces induced drag in this comparison.":"For a rectangle, you can also divide span by chord. Here, 36 ÷ 4.5 gives the same answer."}`,
      `A ${n} foot span with a ${Number(chord.toFixed(2))} foot chord.`];
  }
};

// Side section through a passage of constant depth. The same profile
// drives the walls, streamlines and the speed of the tracer streaks.
export function areaFraction(x,ratio){
  const t=Math.max(0,Math.min(1,(Math.min(x,1-x)-.18)/.24));
  return 1-(1-ratio)*t*t*(3-2*t);
}

// Integrate dt = dx / v, v / v_in = inlet area / local area. Sample the
// resulting clock backwards, so equal time steps cover more of the throat.
export function travelMap(ratio){
  const times=[0],n=200;
  for(let i=0;i<n;i++)times.push(times[i]+areaFraction((i+.5)/n,ratio)/n);
  return {duration:times[n],position(t){
    if(t<=0)return 0;
    if(t>=times[n])return 1;
    let lo=0,hi=n;
    while(hi-lo>1){
      const mid=(hi+lo)>>1;
      if(times[mid]<t)lo=mid;
      else hi=mid;
    }
    return (lo+(t-times[lo])/(times[hi]-times[lo]))/n;
  }};
}

function venturiMotion(g,w,y,h,ratio,clock){
  const {duration,position}=travelMap(ratio);
  const trail=s("path",{class:"tracers",stroke:"#abdafa","stroke-width":2.6,
    fill:"none","stroke-linecap":"round"},g);
  const step=.092;
  clock.update=seconds=>{
    let d="";
    for(const row of [-.59,.59]){
      for(let t=(seconds*.30+(row<0?0:.043))%step;t<duration+.014;t+=step){
        const a=position(t-.014),b=position(t);
        const point=x=>(w*x).toFixed(1)+" "+(y+row*h*areaFraction(x,ratio)).toFixed(1);
        d+="M"+point(a)+"L"+point(b);
      }
    }
    trail.setAttribute("d",d);
  };
  clock.update(clock.seconds);
}

// Both legs are connected. The higher static pressure pushes the inlet
// column DOWN and the throat column UP. Use one scale for all settings.
function manometer(g,w,h,start,end,drop,size){
  const left=w*.15,right=w*.5,bottom=h-13;
  const mid=(bottom+start)/2,depth=(bottom-start)*.54*drop/735;
  const a=mid+depth/2,b=mid-depth/2,corner=10;
  const tube=(p,q)=>`M${left} ${p}V${bottom-corner}q0 ${corner} ${corner} ${corner}H${right-corner}q${corner} 0 ${corner} -${corner}V${q}`;
  const layer=s("g",{class:"manometer"},g);
  layer.innerHTML=shape(tube(start+5,end+5),steel,13)+shape(tube(start+4,end+4),shadow,10)+
    shape(tube(a,b),"#458abb",8)+shape(tube(a,b),"#87d6ef",2)+
    many(2,i=>{
      const x=i?right:left,y=i?end:start;
      return box(x-9,y-1,18,8,"#284158",steel,1)+mark(x-7,y+2,x+7,y+2,metal,1.5)+
        mark(x-7,y+5,x+7,y+5,edge,1)+box(x-4,y-2,8,12,shadow,"none",0);
    });
  for(const p of [layer.children[2],layer.children[3]])p.setAttribute("stroke-linecap","butt");
  for(const [x,y,c] of [[left,a,ink],[right,b,gold]]){
    line(layer,x-4,y,x+4,y,c,"",2.4);
    line(layer,x+(x===left?7:-7),y,w*.325,y,c,"3 4",1.2);
    s("circle",{cx:x,cy:y,r:2.5,fill:c,class:"liquid"},layer);
  }
  line(layer,w*.325,b,w*.325,a,gold,"",1.7);
  text(g,w*.756,mid-15,"THROAT",ink,size);
  text(g,w*.756,mid+1,"STATIC PRESSURE",muted,size);
  text(g,w*.756,mid+21,drop?whole(drop)+" Pa lower":"Same as inlet",gold,size+2,650);
}

const flow={
  title:"Venturi", source:"PHAK 4", control:"Throat area",
  min:50,max:100,step:5,initial:75,format:n=>n+"%",options:[[100,"Straight"],[75,"Narrow"],[50,"Half area"]],
  note:"Ideal horizontal flow at constant density, with no losses. The liquid in the U-tube compares throat pressure with inlet pressure.",
  draw(g,w,h,n,clock) {
    const {inlet,speed,drop}=venturi(n);
    const size=w<380?11:13;
    const base=h*.60, height=Math.min(64,(base-59)/2),center=base-height,fraction=n/100;
    const pathAt=(f,offset=0)=>{
      const a=center+f*height+offset, b=center+f*height*fraction+offset;
      return `M0 ${a} H${w*.18} C${w*.26} ${a} ${w*.34} ${b} ${w*.42} ${b} H${w*.58} C${w*.66} ${b} ${w*.74} ${a} ${w*.82} ${a} H${w}`;
    };
    const wall=s("g",{},g);
    wall.innerHTML=shape(pathAt(-1)+`V${base}H${w*.82} C${w*.74} ${base} ${w*.66} ${center+height*fraction} ${w*.58} ${center+height*fraction} H${w*.42} C${w*.34} ${center+height*fraction} ${w*.26} ${base} ${w*.18} ${base} H0Z`,"none",0,"#0d2134");
    for(const f of [-1,1]){
      s("path",{d:pathAt(f,f*4),fill:"none",stroke:"#314963","stroke-width":8},g);
      s("path",{d:pathAt(f,f*8),fill:"none",stroke:steel,"stroke-width":1.2},g);
      s("path",{d:pathAt(f),fill:"none",stroke:metal,"stroke-width":2},g);
      for(const x of [13,w-13]){
        const y=center+f*height;
        s("rect",{x:x-4,y:f<0?y-14:y,width:8,height:14,rx:1,stroke:steel,fill:"#23394d"},g);
        line(g,x-4,y+f*10,x+4,y+f*10,metal);
      }
      s("path",{d:pathAt(.59*f),fill:"none",stroke:"#385775","stroke-width":1.15},g);
    }
    line(g,0,center,w,center,rule,"3 5");
    for(const [cx,name,value] of [[.15,"INLET",inlet],[.5,"THROAT",speed],[.85,"OUTLET",inlet]]){
      const color=cx===.5?gold:ink;
      const length=Math.min(w*.111,51)*value/inlet;
      arrow(g,cx*w-length/2,center,length,0,cx===.5?gold:blue,2.35);
      text(g,w*cx,20,name,color,size);
      text(g,w*cx,39,Number(value.toFixed(1))+" m/s",color,size+1,650);
    }
    venturiMotion(g,w,center,height,fraction,clock);
    manometer(g,w,h,base,center+height*fraction,drop,size);
    return [drop?"Faster air, lower static pressure":"Same area, same speed",
      !drop?"The liquid is level. Narrow the passage and watch the right column.":(n===50?"Half the area requires twice the speed.":"The same mass of air passes each section every second. Less area means faster flow.")+" Higher inlet pressure pushes the liquid down on the left and up under the throat.",
      `Inlet ${inlet}, throat ${Number(speed.toFixed(1))}, outlet ${inlet} meters per second. ${drop?"Throat pressure is "+whole(drop)+" pascals lower. The liquid rises on the throat side.":"Pressures and liquid heights are equal."}`];
  }
};

const experiments={path,plan,flow};
export function mount(host,{topic,initial}={}) {
  const ex=experiments[topic];
  const value={path:initial?.angle,plan:initial?.span,flow:initial?.area}[topic];
  const step=ex.step||1;
  const start=Number.isInteger(value)&&value>=ex.min&&value<=ex.max&&(value-ex.min)%step===0?value:ex.initial;
  const F=frame(host,{cls:"principle capin"+(ex===path?" steady-flight":""),heading:true,corners:{tl:ex.title,tr:ex.source}});
  const clock=ex===flow?sceneClock(F):null;
  const svg=s("svg",{class:"full",role:"img"},F.stage);
  const heading=h("b"),detail=h("p");
  F.explainEl.replaceChildren(h("div",{"aria-live":"polite","aria-atomic":"true"},heading,detail),h("p",{class:"assumptions"},ex.note));
  F.explainEl.style.display="";
  const change=val=>{
    settings.set(String(val));
    range.set(val,false);
    render();
  };
  const settings=chips(F.ctrl,ex.options.map(([n,t])=>[String(n),t]),String(start),v=>change(+v),{label:ex.control+" presets"});
  const range=slider(F.ctrl,{label:ex.control,min:ex.min,max:ex.max,step,value:start,fmt:ex.format,oninput:change});
  function render(){
    const w=F.stage.clientWidth,h=F.stage.clientHeight;
    if(!w||!h)return;
    const g=s("g");
    const [title,body,alt]=ex.draw(g,w,h,range.value,clock);
    svg.setAttribute("viewBox",`0 0 ${w} ${h}`);
    svg.setAttribute("aria-label",alt);
    svg.replaceChildren(g);
    range.input.setAttribute("aria-valuetext",ex.format(range.value));
    heading.textContent=title;
    detail.textContent=body;
  }
  const ro=new ResizeObserver(render);
  ro.observe(F.stage);F.on(()=>ro.disconnect());
  render();
  return F;
}
