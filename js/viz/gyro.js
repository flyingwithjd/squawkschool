// PHAK 8, figures 8-18 and 8-19. View the free rotor face-on.
// The applied force is perpendicular to the disk, never radial.
import {slider,chips,tween} from "./base.js?v=352907c997";
import {weatherWindow} from "./weather-window.js?v=352907c997";
import {path,line,dot,box,label,group,many,grid,gold,dim,blue,bg,ink,rad} from "./plot.js?v=352907c997";
import {bearing,bracket,tailView,steel,metal,shadow,edge} from "./drafting.js?v=352907c997";

const hours=["12","3","6","9"];
const point=(index,r)=>bearing(0,0,index*90,r);
export const responseIndex=(index,clockwise)=>(index+(clockwise?1:3))%4;
const bolt=(x,y)=>dot(x,y,4,bg,steel)+line(x-2,y+1.5,x+2,y-1.5,metal,1.2);
const mountPlate=box(-100,-100,200,200,"#162636",edge,22)+
  [-85,85].map(x=>bolt(x,85)+bolt(x,-85)).join("")+
  dot(0,0,101,"#25384b",steel,1.25)+dot(0,0,96,shadow,bg,2);
const rotor=dot(0,0,85,"#24384c",metal,1.3)+dot(0,0,81,"#1b2d42",steel)+
  path("M-80 -23A84 84 0 0 1 -32 -77",ink,1.45)+path("M82 22A85 85 0 0 1 25 81",steel,1.4)+
  many(72,i=>group(line(0,-80,0,i%3?-76:-72,i%3?steel:metal,1),0,0,i*5))+
  dot(0,0,68,"#112131",steel,1)+
  many(8,i=>group(path("M-6 -23L-10 -65H10L6 -23Z",edge,1,"#1e3449")+
    line(-4,-29,-7,-60,steel,.8)+bolt(0,-62),0,0,i*45+22.5))+
  dot(0,0,27,"#273d51",steel,1.5)+dot(0,0,20,bg,steel,1)+
  dot(0,0,12,"#2f4459",metal,1.4)+dot(0,0,5,bg,dim)+
  path("M-19 -7A20 20 0 0 1 -8 -18M-10 -3A11 11 0 0 1 -3 -10",ink,1.1);
function rotation(r,start,amount,forward,c,w){
  const end=start+(forward?amount:-amount);
  const pos=a=>bearing(0,0,a,r);
  return path("M"+pos(start)+"A"+r+" "+r+" 0 "+(amount>180?1:0)+" "+(forward?1:0)+" "+pos(end),c,w)+
    group(path("M-12 -6L1 0L-12 6Z",c,1,c),...pos(end),end+(forward?0:180));
}
function tile(x,y,key,value,c){
  return label(x,y,key,dim,"middle",13)+label(x,y+23,value,c,"middle",16);
}
// Slice the rotor through the two edges that move most. Looking in from
// 6 o’clock (or 9 for a vertical diameter), the viewer is below the disk.
// The numbers refer to fixed positions on the face, not individual spokes.
function edgeView(next){
  const right=next%2?1:0, left=right+2;
  const end=i=>dot(0,0,12,i===next?"#153956":bg,i===next?blue:steel,1.6)+
    label(0,5,hours[i],i===next?blue:ink,"middle",14);
  return label(296,142,"EDGE VIEW",dim,"middle",13)+
    group(line(-50,0,50,0,metal,1.1,"4 3")+
      '<g data-disc>'+box(-39,-5,78,10,"#2d4760",metal,3)+
      line(-37,2,37,2,steel)+box(-4,-21,8,42,"#20354b",metal,2)+
      dot(0,0,7,bg,steel)+dot(0,0,3,ink)+'</g>'+
      '<g data-end="-1" transform="translate(-39 0)">'+end(left)+'</g><g data-end="1">'+end(right)+'</g>',296,182)+
    path("M264 227Q274 215 284 227Q274 239 264 227Z",dim,1.4)+
    dot(274,227,3.6,dim)+label(306,232,"You",ink,"middle",14);
}
function precession(index,cw,next){
  const start=index*90, dir=cw?1:-1;
  const [x,y]=bearing(0,0,start+dir*45,46);
  const sector=path(`M0 0L${point(index,85)}A85 85 0 0 ${cw?1:0} ${point(next,85)}Z`,"none",0,gold+"30")+
    line(0,0,...point(index,65),gold,1.6)+line(0,0,...point(next,65),blue,1.6)+
    group(path(`M0 -13h${dir*13}v13`,ink,1.5),0,0,start);
  return group(mountPlate+'<g data-rotor>'+rotor+'</g>'+sector+
    '<g data-push>'+dot(...point(index,86),25,"none",gold,1.8)+'</g>'+
    rotation(82,start+dir*16,55,cw,gold,3.6)+
    box(x-18,y-11,36,22,bg,edge,6)+label(x,y+5,"90°",gold,"middle",15)+
    many(4,i=>{
      const [a,b]=point(i,86),color=i===next?blue:i===index?gold:steel;
      return dot(a,b,21,shadow,color,i===next||i===index?2.4:1.3)+dot(a,b,17,i===next?"#153956":i===index?"#513514":"#162638");
    }),118,125)+
    line(236,15,236,235,edge,1)+
    tile(296,31,"PUSH IN",hours[index]+" o’clock",gold)+
    line(252,65,340,65,edge)+
    tile(296,86,"TIPS AWAY",hours[next]+" o’clock",blue)+
    line(252,121,340,121,edge)+edgeView(next);
}
// A brief demonstration on each press. The tilt starts with the push,
// independent of how far the wheel has spun. Keep the final pose on screen.
function showPush(svg,cw,next){
  const face=svg.querySelector("[data-rotor]"), disc=svg.querySelector("[data-disc]");
  const push=svg.querySelector("[data-push]"),ends=svg.querySelectorAll("[data-end]");
  return tween({opacity:1},{opacity:0},1800,({opacity},t)=>{
    push.setAttribute("opacity",opacity);
    const spin=(cw?270:-270)*t;
    const angle=(next<2?-1:1)*26*(1-(1-Math.min(t*2.5,1))**2);
    face.setAttribute("transform",`rotate(${spin})`);
    disc.setAttribute("transform",`rotate(${angle})`);
    for(const el of ends){
      const r=39*Number(el.dataset.end);
      el.setAttribute("transform",`translate(${r*Math.cos(rad(angle))} ${r*Math.sin(rad(angle))})`);
    }
  });
}
function rigidity(bank){
  const axle=box(-6,-72,12,144,"#253d52",metal,3)+line(-2,-66,-2,64,steel,1.3);
  const wheel=path("M-62 -10H62V10Q60 19 0 20Q-60 19 -62 10Z",steel,1.5,"#233a50")+
    '<ellipse cy="-10" rx="62" ry="10" fill="#132132" stroke="'+metal+'" stroke-width="1.5"/>'+
    '<ellipse cy="-10" rx="49" ry="7" fill="#25384e" stroke="'+steel+'"/>'+
    many(19,i=>{
      const a=(i*9-81)*Math.PI/180,x=61*Math.sin(a),d=10*Math.cos(a);
      return line(x,d-6,x,d+7,i%3?steel:metal,1.2);
    })+
    box(-6,-53,12,44,"#23394e",metal,2)+line(-2,-51,-2,-10,steel)+
    path("M-22 31Q0 37 22 31M16 28L22 31L17 36",blue,1.8);
  const frame=box(-96,-96,192,192,"#122030",steel,20)+
    [-81,81].map(x=>bolt(x,81)+bolt(x,-81)).join("")+
    dot(0,0,90,bg,metal,1.4)+dot(0,0,85,"#101b28",steel)+
    path("M-90 0H-68M68 0H90M0 -90V-76M0 76V90",metal,5)+
    path("M-40 96H40",gold,3.3)+dot(0,-84,3.5,gold);
  const rotorSupport=dot(0,0,70,"none","#5e7e98",3)+axle+
    box(-11,-72,22,11,"#243949",metal,2)+box(-11,61,22,11,"#243949",metal,2)+
    wheel+line(0,-108,0,108,blue,1.8,"6 5")+
    dot(0,-73,3,blue)+dot(0,73,3,blue);
  return group(group(frame,0,0,bank)+rotorSupport,118,125,0,.87)+
    tile(294,32,"SPIN AXIS","Upright",blue)+
    line(239,127,349,127,steel,1,"4 3")+
    tailView(294,131,bank,.34)+
    tile(294,208,"BANK",bank?Math.abs(bank)+"° "+(bank>0?"right":"left"):"Level",gold);
}
export function mount(host,{draft={},initial}={}){
  const {F,svg,draw}=weatherWindow(host,"gyro-lab","Gyroscope",250,"PHAK 8");
  let mode=draft.mode??initial?.mode??"pre", index=draft.index??0,cw=draft.cw??true;
  const ring=chips(F.stage,hours,hours[index],k=>{index=hours.indexOf(k);render();},{label:"Push the rim into the page"});
  ring.el.classList.add("rim-points");
  [...ring.el.children].forEach((btn,i)=>{
    const [x,y]=point(i,86);
    btn.style.left=(118+x)/3.6+"%";
    btn.style.top=(125+y)/2.5+"%";
    btn.setAttribute("aria-label","Push in at "+hours[i]+" o’clock");
  });
  chips(F.ctrl,[["pre","Precession"],["rig","Rigidity"]],mode,k=>{mode=k;render();},{label:"Property"});
  const spin=chips(F.ctrl,[["cw","Clockwise"],["ccw","Counterclockwise"]],cw?"cw":"ccw",k=>{cw=k==="cw";render();},{label:"Spin direction"});
  const tilt=slider(F.ctrl,{label:"Bank",min:-45,max:45,step:1,value:draft.bank??20,fmt:v=>v?Math.abs(v)+"° "+(v<0?"left":"right"):"Level",oninput:render});
  let stop;
  F.on(()=>stop?.());
  function render(){
    stop?.();
    const bank=tilt.value,pre=mode==="pre",next=responseIndex(index,cw);
    ring.el.hidden=spin.el.hidden=!pre;
    tilt.el.hidden=pre;
    Object.assign(draft,{mode,index,cw,bank});
    const backdrop=grid(0,0,360,250,12,10)+bracket(5,5,350,240,8,edge);
    if(pre){
      const spinName=cw?"clockwise":"counterclockwise";
      const away=hours[next], near=hours[(next+2)%4];
      const note=`Press the rim away from you at ${hours[index]} o’clock. Trace a quarter turn ${spinName} on the dial. The rim tips away from you at ${away} o’clock and toward you at ${near} o’clock.`;
      [...ring.el.children].forEach((el,i)=>el.classList.toggle("effect",i===next));
      draw(backdrop+precession(index,cw,next),note,"The tilt starts as you press",note,
        `The 90° tells you where to look. Keep the push at ${hours[index]} and reverse the spin. Which side tips away now?`);
      stop=showPush(svg,cw,next);
    }else{
      const state=bank?Math.abs(bank)+"° "+(bank>0?"right":"left"):"level";
      draw(backdrop+rigidity(bank),"Airplane and case "+state+". The rotor axis stays vertical.","Tilt the case, watch the axis",
        "The case rolls with the airplane. Pivoting supports called gimbals let the spinning rotor hold its orientation. A mechanical attitude indicator uses that steady reference to show how the airplane has moved.",
        "Try equal banks to the left and right. The blue axis is the reference. The gold edge moves with the airplane.");
    }
  }
  render();
  return F;
}
