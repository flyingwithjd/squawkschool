// Short, independent experiments for the three concepts in GL3 that are
// easiest to get wrong from prose alone. Values are teaching examples.
// PHAK 4–5 and NASA Glenn, Forces in a Climb / Wing Geometry / Bernoulli.
import { h, s } from "../core/util.js?v=125d15fa20";
import { frame, chips, slider } from "./base.js?v=125d15fa20";
import { sidePlane } from "./shapes.js?v=125d15fa20";
import { selectedInk as gold, previewInk as ink } from "./wire-palette.js?v=125d15fa20";

// Resolve weight parallel and perpendicular to a straight, constant-speed,
// wings-level flight path, with thrust aligned with the path.
export function balance(degrees) {
  const angle=degrees*Math.PI/180, weight=2000, drag=250;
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
  min:-6,max:10,initial:0,format:degree,options:[[-6,"Descend"],[0,"Level"],[10,"Climb"]],
  note:"Example only. Weight is 2,000 lb and drag is held at 250 lb. Thrust acts along the flight path. Arrows show directions, with lengths exaggerated for clarity.",
  draw(g,w,h,deg){
    const {angle,lift,weight,drag,thrust,along}=balance(deg);
    const x=w/2,y=h/2, c=Math.cos(angle),sn=Math.sin(angle);
    const span=Math.min(175,w*.225), dy=Math.min(85,h*.28);
    if(deg)line(g,10,y,w-10,y,rule,"3 5");
    const axis=s("g",{transform:`translate(${x} ${y}) rotate(${-deg})`},g);
    line(axis,-w*.6,0,w*.6,0,muted,"6 6");
    // Both axial forces share one scale, and the other pair another.
    const tip=span+(w*.455-span)*drag/600;
    arrow(axis,-span,0,span-tip,0,ink,2.5);
    arrow(axis,span,0,(w*.455-span)*thrust/600,0,gold,2.5);
    arrow(axis,0,-.26*dy,0,-.74*dy*lift/weight,blue,2.5);
    arrow(g,x,y+.26*dy,0,.74*dy,ink,2.5);
    const model=sidePlane(axis,{stroke:"#cedbed",fill:"#182537",w:Math.min(10,4400/w)});
    model.setAttribute("transform",`scale(${-span/337} ${span/337})`);
    const size=w<380?11:12, offset=w*.341;
    function label(lx,ly,title,n,color){
      text(g,lx,ly,title,color,size);
      text(g,lx,ly+16,whole(n)+" lb",color,size+1,650);
    }
    label(x-offset,y+offset*Math.tan(angle)-34,"DRAG",drag,ink);
    label(x+offset,y-offset*Math.tan(angle)-34,"THRUST",thrust,gold);
    label(x-dy*sn,20,"LIFT",lift,blue);
    label(x,h-31,"WEIGHT",weight,ink);
    const amount=whole(Math.abs(along)),diff=Math.round(Math.abs(along)/weight*100);
    const result=deg===0? "Thrust balances drag" : deg>0 ? "Weight pulls back along the climb" : "Weight helps pull the airplane forward";
    const detail=deg===0?"The path is horizontal. Weight acts straight down, so none of it pulls along the path. Try a climb at the same speed."
      :`At ${Math.abs(deg)}°, about ${diff}% of the weight (${amount} lb) acts ${deg>0?"against":"along"} the direction of travel. ${deg>0?"Add it to":"Subtract it from"} the 250 lb of drag to get ${whole(thrust)} lb of thrust.`;
    return [result,detail,`${degree(deg)} flight path. Lift ${whole(lift)}, weight 2,000, thrust ${whole(thrust)} and drag 250 pounds.`];
  }
};

const plan={
  title:"Wing planform", source:"PHAK 5", control:"Wingspan",
  min:24,max:54,initial:36,format:n=>n+" ft",options:[[27,"Short"],[36,"Medium"],[54,"Long"]],
  note:"Top view of a rectangular wing. The area stays at 162 ft². Compare wings at the same lift, airspeed, air density and span efficiency.",
  draw(g,w,h,n){
    const {chord,ratio}=rectangle(n);
    const scale=Math.min((w-60)/54,(h-86)/6.75);
    const width=n*scale, depth=chord*scale, mid=w/2, y=h*.51;
    const l=mid-width/2,r=mid+width/2,top=y-depth/2,bot=y+depth/2;
    const lineY=49;
    line(g,l,lineY-5,l,top-4,rule);line(g,r,lineY-5,r,top-4,rule);
    arrow(g,mid,lineY,width/2,0,gold,1.4);arrow(g,mid,lineY,-width/2,0,gold,1.4);
    text(g,mid,32,"SPAN  "+n+" ft",gold,14);
    const wing=s("g",{fill:"#1b3043",stroke:gold,"stroke-linejoin":"round"},g);
    s("rect",{x:l,y:top,width,height:depth,"stroke-width":1.6},wing);
    for(let i=1;i<12;i++){
      const px=l+width*i/12;
      line(wing,px,top,px,bot,i===6?gold:"#957f51","",i===6?1.4:.8);
    }
    for(const factor of [.25,.76])line(wing,l,top+depth*factor,r,top+depth*factor,"#bca261");
    line(g,r+4,top,r+20,top);line(g,r+4,bot,r+20,bot);
    line(g,r+14,top,r+14,bot,ink,"",1.6);
    line(g,r+14,bot+2,r+14,h-33,rule);
    const labelX=Math.min(mid,r+14-62);
    line(g,r+14,h-33,labelX+57,h-33,rule);
    text(g,labelX,h-29,"CHORD  "+Number(chord.toFixed(2))+" ft",ink,w<370?11:12);
    return ["Aspect ratio "+Number(ratio.toFixed(2)),
      `${n}² ÷ 162 = ${Number(ratio.toFixed(2))}. ${n<36?"A shorter wing must be wider to keep the same area. It produces more induced drag in this comparison.":n>36?"Spreading the same area over a longer span reduces induced drag in this comparison.":"For a rectangle, you can also divide span by chord. Here, 36 ÷ 4.5 gives the same answer."}`,
      `A ${n} foot span with a ${Number(chord.toFixed(2))} foot chord.`];
  }
};

const flow={
  title:"Venturi", source:"PHAK 4", control:"Throat area",
  min:50,max:100,step:5,initial:75,format:n=>n+"%",options:[[100,"Straight"],[75,"Narrow"],[50,"Half area"]],
  note:"An ideal horizontal passage with a fixed inlet speed, constant air density and no losses. Pressure is compared with the inlet.",
  draw(g,w,h,n) {
    const {inlet,speed,drop}=venturi(n);
    const size=w<380?11:13;
    const center=h/2, height=Math.min(70,h*.255), fraction=n/100;
    const pathAt=i=>{
      const a=center+i*height, b=center+i*height*fraction;
      return `M0 ${a} H${w*.2} C${w*.31} ${a} ${w*.32} ${b} ${w*.42} ${b} H${w*.58} C${w*.68} ${b} ${w*.69} ${a} ${w*.8} ${a} H${w}`;
    };
    for(const f of [-1,-.5,0,.5,1]){
      const shell=Math.abs(f)===1;
      s("path",{d:pathAt(f),fill:"none",stroke:shell?ink:rule,"stroke-width":shell?2:1},g);
      if(!shell)for(const [cx,ratio] of [[.11,1],[.5,fraction],[.89,1]]){
        const len=Math.min(w*.086,44)/ratio;
        arrow(g,cx*w-len/2,center+height*f*ratio,len,0,cx===.5?gold:blue,2);
      }
    }
    for(const [cx,label,value] of [[.15,"INLET",inlet],[.5,"THROAT",speed],[.85,"OUTLET",inlet]]){
      const color=cx===.5?gold:ink;
      text(g,w*cx,22,label,color,size);
      text(g,w*cx,40,Number(value.toFixed(1))+" m/s",color,size+1,650);
    }
    text(g,w/2,h-25,"THROAT STATIC PRESSURE",muted,size);
    text(g,w/2,h-8,drop?whole(drop)+" Pa lower":"Same as inlet",gold,size+1,650);
    return [drop?"Faster air, lower static pressure":"Same area, same speed",
      !drop?"Nothing squeezes the stream. Narrow the passage and watch the middle arrows.":`The same amount of air passes each point every second. ${n===50?"Half the area requires twice the speed.":"A smaller opening means faster flow."} Static pressure in the throat falls by ${whole(drop)} pascals.`,
      `Air speed at inlet, throat and outlet in meters per second: ${inlet}, ${Number(speed.toFixed(1))}, ${inlet}. Static pressure in the throat is ${drop?whole(drop)+" pascals lower than at the inlet":"unchanged"}.`];
  }
};

const experiments={path,plan,flow};
export function mount(host,{topic}={}) {
  const ex=experiments[topic];
  const F=frame(host,{cls:"principle capin",heading:true,corners:{tl:ex.title,tr:ex.source}});
  const svg=s("svg",{class:"full",role:"img"},F.stage);
  const heading=h("b"),detail=h("p");
  F.explainEl.replaceChildren(h("div",{"aria-live":"polite","aria-atomic":"true"},heading,detail),h("p",{class:"assumptions"},ex.note));
  F.explainEl.style.display="";
  const change=val=>{
    settings.set(String(val));
    range.set(val,false);
    render();
  };
  const settings=chips(F.ctrl,ex.options.map(([n,t])=>[String(n),t]),String(ex.initial),v=>change(+v),{label:ex.control+" presets"});
  const range=slider(F.ctrl,{label:ex.control,min:ex.min,max:ex.max,step:ex.step||1,value:ex.initial,fmt:ex.format,oninput:change});
  function render(){
    const w=F.stage.clientWidth,h=F.stage.clientHeight;
    if(!w||!h)return;
    const g=s("g");
    const [title,body,alt]=ex.draw(g,w,h,range.value);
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
