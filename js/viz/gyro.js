// PHAK 8, figures 8-18 and 8-19. Clock positions refer to the original
// front of the rotor even when the student is looking from an angle.
import {slider,chips,loop} from "./base.js?v=c2f8d58401";
import {weatherWindow} from "./weather-window.js?v=c2f8d58401";
import {h,clamp,reduced} from "../core/util.js?v=c2f8d58401";
import {path,line,dot,box,label,group,many,grid,gold,dim,blue,bg,ink,rad} from "./plot.js?v=c2f8d58401";
import {bearing,bracket,tailView,steel,metal,shadow,edge} from "./drafting.js?v=c2f8d58401";
import {viewAt,wheelFrame,matrix,xy,rotor,mountRotor} from "./gyro-rotor.js?v=c2f8d58401";

const hours=["12","3","6","9"];
const point=(index,r)=>bearing(0,0,index*90,r);
export const responseIndex=(index,clockwise)=>(index+(clockwise?1:3))%4;
const width=360,height=300,cx=width/2,cy=height/2;
const backdrop=`<g opacity=".57">${grid(0,0,width,height,15,12)}</g>`+bracket(5,5,350,height-10,8,edge);
const rim=120,maxView=48;
const arc=(r,start,end)=>`M${bearing(0,0,start,r)}A${r} ${r} 0 0 ${end>start?1:0} ${bearing(0,0,end,r)}`;
const band=dot(0,0,rim,"none",edge,9)+dot(0,0,rim+5,"none",steel,1)+dot(0,0,rim-5,"none",steel,1)+
  many(60,i=>group(line(0,-123,0,i%5?-119:-116,i%5?steel:ink,i%5?1:2),0,0,i*6));

function clock(index,cw,away){
  const dir=cw?1:-1,start=index*90,end=start+dir*90;
  const head=end-dir*12;
  const trace=path(arc(rim,start+dir*9,head),gold,4)+
    group(path("M-13 -7L0 0L-13 7Z",gold,1,gold),...bearing(0,0,head,rim),head+(cw?0:180));
  return `<g data-dial>${band}${trace}</g>`+
    rotor+
    `<g data-original><circle r="79" stroke="${dim}" stroke-width="1.2" fill="none" stroke-dasharray="3 4"/></g>`+
    `<g data-response>${path(arc(78,away*90-13,away*90+13),bg,8)+path(arc(78,away*90-13,away*90+13),blue,5)}</g>`+
    `<path data-travel stroke="${blue}" stroke-width="2" fill="none" stroke-dasharray="3 2"/>`+
    `<g data-motion>${dot(0,0,4,blue,bg,1.3)}</g>`+
    `<g data-force>${path("M0 0L-14 -7V-3H-32V3H-14V7Z",shadow,1.3,gold)}</g>`+
    `<g data-contact>${dot(0,0,4.5,gold,bg,1.2)}</g>`+
    `<g data-badge>${box(-20,-11,40,22,bg,"#866836",6)+label(0,5,"90°",gold,"middle",15)}</g>`+
    many(4,i=>{
      const color=i===away?blue:i===index?gold:steel;
      return `<g data-seat="${i}">`+dot(0,0,18.5,shadow,color,i===away||i===index?2.4:1.3)+
        dot(0,0,15,i===away?"#153956":i===index?"#513514":"#162638")+'</g>';
    });
}
function mountClock(svg,ring,index,cw,away){
  const get=key=>svg.querySelector(`[data-${key}]`);
  const spindle=mountRotor(svg);
  const dial=get("dial"),badge=get("badge"),base=get("original"),response=get("response"),
    motion=get("motion"),contact=get("contact"),force=get("force"),travel=get("travel");
  const seats=svg.querySelectorAll("[data-seat]");
  let project,source,arrowSize;
  function view(angle){
    project=viewAt(angle);
    dial.setAttribute("transform",matrix(project));
    base.setAttribute("transform",matrix(project,11));
    badge.setAttribute("transform",`translate(${xy(project(...point(index+(cw ? .5 : -.5),148)))})`);
    source=xy(project(...point(away,78),11));
    arrowSize=clamp(angle/26,-1,1);
    seats.forEach((seat,i)=>{
      const [u,v]=project(...point(i,rim));
      seat.setAttribute("transform",`translate(${u} ${v})`);
      const button=ring.children[i];
      button.style.left=(cx+u)/width*100+"%";
      button.style.top=(cy+v)/height*100+"%";
    });
  }
  function update(tilt,returningFrom){
    const resetting=returningFrom!=null;
    const frame=wheelFrame(returningFrom??away,tilt);
    const wheel=(...p)=>project(...frame(...p));
    spindle(wheel);
    const tip=xy(wheel(...point(index,74),11));
    contact.setAttribute("transform",`translate(${tip})`);
    force.setAttribute("transform",`translate(${tip}) rotate(-135) scale(${arrowSize})`);
    force.setAttribute("opacity",resetting||tilt===0?0:1);
    const target=xy(wheel(...point(away,78),11));
    response.setAttribute("transform",matrix(wheel,11));
    motion.setAttribute("transform",`translate(${target})`);
    travel.setAttribute("d",resetting?"":`M${source}L${target}`);
    base.setAttribute("opacity",resetting?0:Math.min(.65,tilt/24));
  }
  return {view,update};
}

// Cutaway. The outer case banks with the aircraft, while the rotor
// and its inner gimbal stay upright relative to the horizon.
function rigidity(bank){
  const t=rad(23),view=(x,y,z=0)=>[x,y*Math.cos(t)+z*Math.sin(t),z*Math.cos(t)-y*Math.sin(t)];
  const frame=wheelFrame(0,90);
  const project=(...p)=>view(...frame(...p));
  const axle=xy(view(0,108));
  const housing=box(-96,-96,192,192,"#132437",steel,20)+
    [-84,84].map(x=>[-84,84].map(y=>dot(x,y,4,bg,steel)+line(x-2,y+1.5,x+2,y-1.5,metal,1)).join("")).join("")+
    dot(0,0,91,shadow,metal,1.3)+dot(0,0,86,"#101b28",edge)+
    path("M-91 0H-81M81 0H91",metal,5)+path("M-38 96H38",gold,4);
  const support=dot(0,0,80,"none",steel,3)+
    box(-6,-64,12,22,"#405e7d",steel,2)+box(-6,42,12,22,"#405e7d",steel,2)+
    box(-10,-81,20,20,"#243949",metal,3)+box(-10,61,20,20,"#243949",metal,3);
  const art=`<g transform="${matrix(view)}">${group(housing,0,0,bank)}${support}</g>`+
    group(rotor,0,0,0,.81)+
    line(-axle[0],-axle[1],axle[0],axle[1],blue,1.8,"6 5")+
    dot(...axle,3,blue)+dot(-axle[0],-axle[1],3,blue);
  return {project,art:group(art,129,150)+
    label(295,68,"SPIN AXIS",dim,"middle",13)+label(295,90,"Upright",blue,"middle",16)+
    line(243,150,347,150,steel,1,"4 3")+tailView(295,154,bank,.34)+
    label(295,218,"BANK",dim,"middle",13)+label(295,240,bank?Math.abs(bank)+"° "+(bank>0?"right":"left"):"Level",gold,"middle",16)};
}
export function mount(host,{draft={},initial}={}){
  const {F,svg,draw}=weatherWindow(host,"gyro-lab","Gyroscope",height,"PHAK 8");
  let mode=draft.mode??initial?.mode??"pre",index=draft.index??0,cw=draft.cw??true;
  const ring=chips(F.stage,hours,hours[index],k=>{index=hours.indexOf(k);render();},{label:"Push the rim away from you"});
  ring.el.classList.add("rim-points");
  [...ring.el.children].forEach((btn,i)=>btn.setAttribute("aria-label","Push in at "+hours[i]+" o’clock"));
  chips(F.ctrl,[["pre","Precession"],["rig","Rigidity"]],mode,k=>{mode=k;render();},{label:"Property"});
  const spin=chips(F.ctrl,[["cw","Clockwise"],["ccw","Counterclockwise"]],cw?"cw":"ccw",k=>{cw=k==="cw";render();},{label:"Spin direction"});
  const bankSlider=slider(F.ctrl,{label:"Bank",min:-45,max:45,step:1,value:draft.bank??20,fmt:v=>v?Math.abs(v)+"° "+(v<0?"left":"right"):"Level",oninput:render});
  const camera=slider(F.ctrl,{label:"Camera",min:-maxView,max:maxView,step:1,value:draft.view??38,
    fmt:v=>v?Math.abs(v)+"° "+(v>0?"left":"right"):"Front",oninput:moveCamera});
  const repeat=h("button",{type:"button",class:"chip gyro-replay",onclick:play});
  const readings=["Push","Tips away","Toward you"].map(t=>h("div",{},h("span",{},t),h("strong")));
  const output=h("div",{class:"gyro-readings","aria-hidden":"true"},...readings);
  F.ctrl.append(output,repeat);
  let scene,face,origin,rotation=0,elapsed=0,paused=false,tilt=0;
  let previous,returningFrom,startTilt;
  const pause=h("button",{type:"button",class:"trace-control","aria-label":"Pause gyroscope",onclick:()=>setPaused(!paused)});
  F.root.querySelector(".viz-heading").append(pause);

  // Turn the spokes independently of the axis. After the push only
  // one transform changes, and nothing runs when the lesson is offscreen.
  const driver=loop(F,(_,dt)=>{
    rotation=(rotation+(cw?1:-1)*dt*.107)%360;
    face.setAttribute("transform",`rotate(${rotation})`);
    if(mode==="pre"&&elapsed<1850){
      elapsed+=dt;
      if(elapsed<350){
        tilt=startTilt*(1-elapsed/350)**2;
      }else{
        returningFrom=null;
        const p=Math.min(1,(elapsed-350)/1500);
        tilt=29*p*p*(3-2*p);
      }
      scene.update(tilt,returningFrom);
    }
  },{ambient:10000,canRest:()=>mode!=="pre"||elapsed>=1850,onRest:()=>setPaused(true)});
  function setPaused(value){
    paused=value;
    pause.classList.toggle("stopped",paused);
    pause.setAttribute("aria-label",paused?"Resume gyroscope":"Pause gyroscope");
    if(paused)driver.stop();else driver.start();
  }

  function moveCamera(){
    draft.view=camera.value;
    scene.view(camera.value);
    scene.update(tilt,returningFrom);
  }
  // Horizontal drags adjust the camera only. Leave vertical swipes for reading.
  svg.addEventListener("pointerdown",e=>{
    if(mode!=="pre"||!e.isPrimary||e.button!==0)return;
    origin={x:e.clientX,a:camera.value,w:svg.getBoundingClientRect().width};
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove",e=>{
    if(origin&&e.isPrimary)camera.set(Math.round(clamp(origin.a+(e.clientX-origin.x)*maxView*3/origin.w,-maxView,maxView)));
  });
  svg.addEventListener("lostpointercapture",()=>{origin=null;});

  function play(event){
    elapsed=0;
    if(reduced()){
      tilt=event&&tilt>0?0:29;
      returningFrom=null;
      repeat.textContent=tilt?"Before push":"Show tilt";
    }else{
      // Bring the old tilt back to neutral before the next force appears.
      returningFrom=returningFrom??previous;
      startTilt=tilt;
      repeat.textContent="Replay push";
      setPaused(false);
    }
    previous=responseIndex(index,cw);
    scene.update(tilt,returningFrom);
  }
  function render(){
    const bank=bankSlider.value,pre=mode==="pre",next=responseIndex(index,cw);
    ring.el.hidden=spin.el.hidden=camera.el.hidden=repeat.hidden=output.hidden=!pre;
    svg.classList.toggle("orbit",pre);
    bankSlider.el.hidden=pre;
    Object.assign(draft,{mode,index,cw,bank});
    if(pre){
      const spinName=cw?"clockwise":"counterclockwise";
      const away=hours[next],near=hours[(next+2)%4];
      const note=`Push at ${hours[index]} o’clock with the wheel spinning ${spinName}. The rim tips away from you at ${away} o’clock and toward you at ${near} o’clock.`;
      [...ring.el.children].forEach((el,i)=>el.classList.toggle("effect",i===next));
      [hours[index],away,near].forEach((v,i)=>readings[i].lastChild.textContent=v);
      draw(backdrop+group(clock(index,cw,next),cx,cy),note,"Follow the spin a quarter turn",note,
        "Drag the wheel sideways to change your view. The dashed outline shows where the rim started. Watch the blue edge as you reverse the spin.");
      scene=mountClock(svg,ring.el,index,cw,next);
      scene.view(camera.value);
      play();
    }else{
      tilt=0;
      previous=returningFrom=null;
      const state=bank?Math.abs(bank)+"° "+(bank>0?"right":"left"):"level";
      const {art,project}=rigidity(bank);
      draw(backdrop+art,"Airplane and case "+state+". The rotor axis stays vertical.","Tilt the case, watch the axis",
        "The case rolls with the airplane. Pivoting supports called gimbals let the spinning rotor hold its orientation. A mechanical attitude indicator uses that steady reference to show how the airplane has moved.",
        "Try equal banks to the left and right. The blue axis is the reference. The gold edge moves with the airplane.");
      mountRotor(svg)(project);
    }
    face=svg.querySelector("[data-spin]");
    face.setAttribute("transform",`rotate(${rotation})`);
  }
  render();
  return F;
}
