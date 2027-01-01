// Two side-on views of one illustrative section. A lift coefficient curve
// supplies the sign, arrow length and readout at fixed dynamic pressure.
// The smoke traces illustrate attachment and separation, not a CFD solution.
// PHAK 4–5, AFH 5 and NASA Glenn (Wing Geometry, Inclination Effects on Lift).
import {frame,slider,row,chips,sceneClock} from "./base.js?v=026efb1c50";
import {s,clamp} from "../core/util.js?v=026efb1c50";
import {bg,ink,dim,gold,blue,red,green,label,arrow,grid,line,path,poly,group,rad,box,dot,many} from "./plot.js?v=026efb1c50";
import {steel,metal,edge,bracket} from "./drafting.js?v=026efb1c50";

const MIN=-4, MAX=22, PEAK=16;
const coords=fn=>Array.from({length:49},(_,i)=>fn((1-Math.cos(Math.PI*i/48))/2));
const round=n=>Math.round(n*100)/100;
export function liftState(angle,cambered){
  const zero=cambered ? -2 : 0;
  const delta=angle-PEAK;
  const peak=(PEAK-zero)*.094;
  const value=delta<=0 ? .094*(angle-zero):peak*(1-.38*(1-Math.exp(-delta*.55)));
  return {zero,peak,value,ratio:value/peak,stalled:delta>0};
}
// A smoothly bowed mean camber line and a closed, four-digit-style thickness
// distribution. Its two edges lie exactly on the chord.
function surface(x,face,curved){
  const bulge=curved ? .145*x*(1-x) : 0;
  const thickness=.73*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x**3-.1036*x**4);
  return -(bulge+face*thickness);
}
function section(w,curved,sample){
  const points=face=>coords(x=>[round(x*w),round(w*surface(x,face,curved))]);
  const top=points(1),bottom=points(-1),outline=poly([...top,...bottom.slice().reverse()])+"Z";
  const skin=path(outline,metal,1.35,"#162d43")+
    path(poly(top),ink,1.75)+path(poly(bottom),steel,1.15);
  // A point on the mean camber line always bisects this section's thickness.
  // In the symmetric case, let the blue show through the dashed chord.
  if(sample!=null){
    const x=round(sample*w),y=face=>round(w*surface(sample,face,curved));
    return skin+path(poly(points(0)),blue,2.35)+line(0,0,w,0,gold,1.8,"6 4")+
      line(x,y(1),x,y(-1),ink,1.6)+
      dot(x,y(1),2.7,ink,bg,1)+dot(x,y(-1),2.7,ink,bg,1)+
      dot(x,y(0),6,blue+"42")+dot(x,y(0),3.8,blue,bg,1.1);
  }
  return skin+
    many(2,i=>{
      const x=i ? .68 : .28,yt=w*surface(x,1,curved),yb=w*surface(x,-1,curved);
      return box(w*x-2,yt,4,yb-yt,"#314760",steel,.8);
    })+
    many(5,i=>{
      const x=.105+i*.125,r=w*.014*(1.35-x);
      return dot(x*w,w*surface(x,0,curved),r,bg,edge,.9);
    })+
    line(0,0,w,0,gold,1.55);
}

const cx=126,cy=96,chord=169;
const along=(x,y,a)=>[round(cx+(x-.25)*chord*Math.cos(rad(a))-y*Math.sin(rad(a))),
  round(cy+(x-.25)*chord*Math.sin(rad(a))+y*Math.cos(rad(a)))];
function smoke(a,curved,{ratio,stalled}){
  const close=stalled?clamp((a-PEAK)/4,0,1):0;
  function stream(j,upper){
    const side=upper?-1:1;
    const offset=6+j*12;
    const inlet=cy+side*(offset+9);
    const pts=coords(x=>{
      const form=surface(x,-side,curved)*chord;
      const shift=side*offset*(1+side*.22*ratio*Math.sin(Math.PI*x));
      // The downstream smoke detaches from the upper surface beyond CLmax.
      const detach=upper?close*(1-.095*j)*52*(1-Math.cos(Math.PI*x))/2:0;
      return along(x,form+shift-detach,a);
    });
    const [sx,sy]=pts[0],[tx,ty]=pts.at(-1);
    const rise=ty+ratio*(stalled?19:13);
    const d=`M-4 ${inlet} C35 ${inlet} ${sx-24} ${sy} ${sx} ${sy}`+
      pts.slice(1).map(([x,y])=>`L${x} ${y}`).join("")+`Q${tx+58} ${rise} 368 ${rise}`;
    const fade=j<2 ? .92 : .65-j*.06;
    return `<path d="${d}" opacity="${fade}"/>`;
  }
  return [true,false].map(up=>
    `<g class="tunnel-flow" fill="none" stroke="${up?blue:"#bdcfe2"}" stroke-dasharray="9 7" stroke-linecap="round" stroke-width="1.45">${many(5,i=>stream(i,up))}</g>`).join("");
}

const x=a=>26+(a-MIN)/(MAX-MIN)*309;
const y=v=>269-v*38;
const graph=curved=>{
  const points=Array.from({length:105},(_,i)=>[x(MIN+i/4),y(liftState(MIN+i/4,curved).value)]);
  const top=points[80];
  return box(0,175,360,136,"#0e1c2c","none",0)+
    line(0,175,360,175,edge)+grid(26,193,309,93,13,3)+
    label(17,194,"Lift",ink,"start",15)+label(343,194,"Critical 16°",red,"end",14)+
    line(x(0),199,x(0),286,steel,1,"3 3")+
    line(26,269,335,269,metal,1)+line(26,204,26,286,steel,1.4)+
    line(top[0],198,top[0],286,red,1,"4 3")+
    path(poly(points.slice(0,81)),gold,2)+path(poly(points.slice(80)),red,2)+
    [MIN,0,8,16,MAX].map(a=>label(x(a),304,a+"°",dim,"middle",14)).join("")+
    label(17,274,"0",dim,"end",14);
};
const charts=[graph(false),graph(true)];
const field=box(0,0,360,175,"#0b1725","none",0)+grid(0,0,360,175,18,9)+
  bracket(6,6,348,163,8,edge);
function tunnel(a,curved,state){
  const {value,ratio,stalled}=state;
  const cl=stalled?red:gold;
  const length=ratio*51,base=ratio<0?111:76;
  const rotation=group(group(section(chord,curved),-chord/4,0),cx,cy,a);
  const [endX,endY]=along(1.5,0,a);
  const [leX,leY]=along(-.06,0,a);
  // Draw the angle beyond the trailing edge so the wing never hides it.
  const r=153,arc=`A${r} ${r} 0 0 ${a>0?1:0} ${cx+r*Math.cos(rad(a))} ${cy+r*Math.sin(rad(a))}`;
  const wedge=a?path(`M${cx} ${cy}H${cx+r}${arc}Z`,"none",0,"#ffcc5c24")+
    path(`M${cx+r} ${cy}${arc}`,bg,4)+path(`M${cx+r} ${cy}${arc}`,gold,2):"";
  return field+smoke(a,curved,state)+
    (stalled?many(3,j=>group(path("M-16 -3C-1 -12 17 -6 13 3C9 12 -8 9 -6 2Q-4 -2 3 1",red,1.25),191+29*j,cy+1+5*j,8,.4+j*.18)):"")+
    line(12,cy,342,cy,ink,1.35,"5 5")+wedge+
    rotation+line(leX,leY,endX,endY,gold,1.2,"4 3")+
    dot(cx,cy,3,bg,gold,1.35)+
    (Math.abs(length)>1?arrow(cx,base,cx,base-length,cl,2.75,Math.min(7,Math.abs(length)*.62)):"")+
    box(12,10,82,23,bg,"none",4)+label(53,26,"Airflow",ink,"middle",15)+arrow(21,38,87,38,blue,1.8)+
    box(224,9,123,24,bg,"none",4)+label(285,26,stalled?"Separated":a===PEAK?"Peak lift":value>0?"Lift ↑":value<0?"Lift ↓":"Zero lift",cl,"middle",15)+
    box(10,139,98,25,bg,"none",4)+label(59,157,"AOA "+a+"°",gold,"middle",15)+
    charts[+curved]+dot(x(a),y(value),8,cl+"50")+dot(x(a),y(value),5,cl,bg,1.75);
}

const chordStart=30,sectionWidth=300;
function anatomy(curved,sample){
  const axis=curved?78:88;
  return field+group(section(sectionWidth,curved,sample),chordStart,88)+
    label(12,22,"Leading edge",ink,"start",14)+path("M20 31V58L29 82",metal,1)+
    label(348,22,"Trailing edge",ink,"end",14)+path("M340 31V58L331 82",metal,1)+
    dot(30,88,3,gold)+dot(330,88,3,gold)+
    label(180,46,"Mean camber line",blue,"middle",15)+
    path(`M111 51H249L226 ${axis-2}`,blue,1.4)+
    path("M132 91L146 129H232",gold,1.4)+label(189,148,"Chord line",gold,"middle",15)+
    `<rect class="section-sample" x="${chordStart}" y="55" width="${sectionWidth}" height="60" fill="transparent" style="cursor:ew-resize;touch-action:pan-y pinch-zoom"/>`+
    box(0,175,360,105,"#101e2e","none",0)+
    label(17,198,"At 0° angle of attack",dim,"start",15)+
    arrow(16,240,42,240,blue,1.65,5)+group(section(130,curved),49,240)+
    (curved?arrow(101,224,101,205,green,2.25,6):"")+
    label(344,234,curved?"Positive lift":"Zero lift",curved?green:ink,"end",16)+
    label(344,256,curved?"Midpoint above chord":"Lines coincide",dim,"end",13);
}

export function mount(host,{anatomy:parts=false,draft={},initial}={}){
  const f=frame(host,{cls:"capin foil-lab"+(parts?" foil-parts":""),heading:true,corners:{
    tl:parts?"Airfoil section":"Angle of attack",tr:parts?"PHAK 4":"Speed fixed"}});
  const plot=s("svg",{role:"img",viewBox:parts?"0 0 360 280":"0 0 360 311"},f.stage);
  const clock=parts?null:sceneClock(f);
  const angle=!parts&&slider(row(f.ctrl),{label:"Angle of attack",value:draft.angle??initial?.angle??4,min:MIN,max:MAX,fmt:n=>n+"°",oninput:draw});
  const sample=parts&&slider(row(f.ctrl),{label:"Point along chord",value:draft.sample??40,min:10,max:80,fmt:n=>n+"%",oninput:draw});
  if(parts){
    // Capture on the SVG itself, since each redraw replaces the section.
    const place=e=>{
      const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse()).x;
      const pos=clamp(Math.round((x-chordStart)*100/sectionWidth),10,80);
      if(sample.value!==pos) sample.set(pos);
    };
    plot.addEventListener("pointerdown",e=>{
      if(!e.isPrimary||e.button!==0||!e.target.matches(".section-sample")) return;
      plot.setPointerCapture(e.pointerId);
      place(e);
    });
    plot.addEventListener("pointermove",e=>{if(plot.hasPointerCapture(e.pointerId)) place(e);});
  }
  const camber=chips(row(f.ctrl),[["curved","Cambered"],["symmetric","Symmetric"]],draft.camber||"curved",draw,{label:"Airfoil shape"});
  function draw(){
    const curved=camber.value==="curved";
    if(parts){
      plot.innerHTML=anatomy(curved,sample.value/100);
      const title=curved?"The midpoint sits above the chord":"The midpoint sits on the chord";
      const desc=`${sample.value}% back from the leading edge. ${title}.`;
      sample.input.setAttribute("aria-valuetext",desc);
      plot.setAttribute("aria-label",`The blue dot marks the mean camber line ${desc} At zero angle of attack this section has ${curved?"positive":"zero"} lift.`);
      f.caption("Wing shape",title);
      f.explain(curved?"Move the white line along the wing section. The blue dot stays halfway between the two surfaces. Its path is the <strong>mean camber line</strong>. The dashed gold <strong>chord line</strong> runs straight from edge to edge.":
        "The upper and lower surfaces are mirror images. The blue dot stays on the gold chord wherever you move it. The two lines overlap, so this section has <strong>zero camber</strong>.");
      return;
    }
    const a=angle.value,state=liftState(a,curved),{ratio,stalled,value}=state;
    plot.innerHTML=tunnel(a,curved,state);
    const streams=plot.querySelectorAll(".tunnel-flow");
    clock.update=t=>streams.forEach((g,j)=>{
      const speed=41*(1+(j?-.18:.38)*ratio);
      g.setAttribute("stroke-dashoffset",-(speed*t%16));
    });
    const condition=stalled?"Stalled":a===PEAK?"At the peak":a>=PEAK-3?"Near the peak":value<0?"Lift points down":!value?"Zero lift":"Attached flow";
    plot.setAttribute("aria-label",`${curved?"Cambered":"Symmetric"} section at ${a} degrees. ${condition}. Lift ${Math.round(ratio*100)} percent of its positive peak, at 16 degrees in this model.`);
    f.caption("Example section · fixed speed",condition+" · "+Math.round(ratio*100)+"% of peak lift");
    f.explain(stalled?"The flow has separated over much of the upper surface. The wing still produces lift, but less than at the peak. <strong>Reduce angle of attack</strong> to recover.":
      a>=PEAK-3?"Try 17°. Watch the airflow above the wing and the dot on the graph. This wing peaks at 16°. Other wings can reach their critical angle sooner or later.":
      a<=0?curved?"Camber shifts this curve left. This wing makes positive lift at 0°, zero lift at −2° and downward lift below that.":
      "At 0° the two surfaces meet the flow symmetrically. Change to a positive or negative angle and compare the direction of lift.":
      "Look just beyond the back of the wing. The gold arc marks the angle between the chord and the oncoming air. Raise the angle toward 16°. The wing turns the air farther down and lift increases.");
  }
  draw();
  f.on(()=>Object.assign(draft,{camber:camber.value},parts?{sample:sample.value}:{angle:angle.value}));
  return f;
}
