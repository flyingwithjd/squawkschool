// Same-runway comparisons (AIM 7-4-4, 7-4-6). The side profiles overlay
// two paths at different times. They do not depict longitudinal spacing.
// The rear section is a qualitative snapshot, never a separation clock.
import { s } from "../core/util.js?v=9342e66129";
import { frame,slider,chips,sceneClock,showPlayback } from "./base.js?v=9342e66129";
import { flightView } from "./flight-view.js?v=9342e66129";
import { wakeScene } from "./wake-scene.js?v=9342e66129";
import { path,box,dot,group,many,line,arrow,poly,label,tick,blue,dim,gold,ink,red,bg,rad } from "./plot.js?v=9342e66129";
import { metal,steel,edge,halo,hangar,ridges,pine,aircraft,flip } from "./drafting.js?v=9342e66129";

const choices=[["land","Both land"],["dep","Both depart"],["after","Land after takeoff"],["miss","Go-around"],["xw","Crosswind"]];
const cases={
  land:["Land beyond the jet’s touchdown",
    "Note its final approach path and stay at or above it. Check the pavement you’ll have left beyond the jet’s touchdown point. If there’s too little room or you can’t keep clear, go around early."],
  dep:["Can you outclimb the jet?",
    "Plan to rotate before the jet’s rotation point at your normal speed. You also have to climb above its path until turning clear of its wake. If either part looks doubtful, wait and ask for more spacing."],
  after:["Land well before the jet rotates",
    "The jet ahead of you took off. Its wake trail starts at rotation. If you cannot give that trail a wide margin or a delay is needed, get more separation. Compare with a jet that just landed."],
};
const jetPaint="#203c57";
function transport(x,y,pitch,z=1){
  const door=x=>box(x,-4,3,8,jetPaint,metal,.7);
  const tire=x=>markGear(x)+dot(x,12,2.2,bg,metal,1)+dot(x,12,.8,steel);
  const markGear=x=>path(`M${x} 4v7l4 -7`,metal,1.2);
  return group(path("M-41 -4L-50 -24H-44Q-42 -23 -30 -8L-19 -6Z",blue,1.2,"#335877")+
    path("M-45 -18L-40 -17L-35 -11L-42 -14Z",ink,.75,blue)+
    path("M-52 -6L-26 -7H32Q38 -7 42 -3C54 1 49 5 42 6H-18Q-33 5 -52 -3Z",metal,1.1,jetPaint)+
    path("M-33 1H48M-29 4H40M-52 -4H-30L-47 -10H-56Z",steel,.8)+
    path("M37 -5L42 -2H35L33 -5Z",ink,.8,blue)+door(-27)+door(27)+
    many(16,i=>box(-21+i*2.92,-3.4,1.5,2.1,blue,"none",.42))+
    tire(-7)+tire(-3)+tire(33)+
    path("M-6 0L-29 -8H-34L-16 4L4 5L13 2Z",metal,1,"#325471")+
    path("M-27 -4L-15 2H-3 M8 3L11 7",steel,.9)+
    path("M3 4L13 3Q17 6 14 10H6L-1 9L-2 6Z",blue,.93,jetPaint)+
    path("M12 3Q10 6 12 10M0 7H8",steel,.86)+halo(-34,-8,5,"#97f7be"),x,y,-pitch,z);
}
function rearJet(){
  const half=path("M-4 1L-59 -4 -62 -10 -60 0 -12 6Z",metal,1,jetPaint)+
    path("M-7 -3L-23 -7 -24 -5 -4 0Z",blue,1,"#304360")+
    dot(-22,7,5.1,"#193149",metal,1)+dot(-22,7,3,bg,steel,.75)+
    path("M-12 5V14M-14 12V16M-10 12V16",metal,1.8);
  return group(half+flip(half)+dot(0,1,8,jetPaint,metal,1)+
    path("M-2 -2L-1 -21H1L2 -2Z",blue,.95,"#1c3552")+
    dot(0,2,2.4,bg,steel,1)+halo(-61,-8,7,"#ff876c")+halo(61,-8,7,"#87efc9"),180,57);
}
function airfield(){
  return ridges(183,38)+many(31,i=>pine(i*12,184,.34+.18*Math.sin(3.5*i),edge,"#152938"))+
    hangar(306,184,.79)+hangar(273,184,.9)+
    box(0,184,360,62,"#0c1927","none",0)+box(0,184,360,10,"#21354c",steel,0)+
    many(18,i=>line(4+i*20,189,14+i*20,189,dim,.92))+
    many(12,i=>halo(15+i*30,184,5,"#feefb4"));
}
function profile(mode){
  const jetLands=mode==="land", landing=mode!=="dep";
  const j=jetLands?118:223, u=jetLands?251:landing?118:83;
  const jy=x=>jetLands?184+(x-j)*.74:184-(x-j)*.75;
  const uy=x=>landing?184+(x-u)*(jetLands ? .55 : .86):184-(x-u)*.49;
  const a=jetLands?0:j, b=jetLands?j:360;
  const airplaneX=landing?(jetLands?96:54):186;
  const you=(a,b)=>line(a,uy(a),b,uy(b),gold,2.25,"6 4");
  const route=landing
    ?you(0,airplaneX-46)+you(airplaneX+23,u)
    :you(u,airplaneX-25)+you(airplaneX+48,360);
  // A band under the earlier flight path avoids depicting the cores as
  // spinning in the vertical plane. Their rotation is visible in rear view.
  const far=jetLands?a:b, sign=jetLands?-1:1;
  const shade=poly([[j,184],[far,jy(far)],[far,jy(far)+39],[j+sign*56,183]])+"Z";
  const flight=jetLands?transport(306,172,0,.8):transport(303,jy(303)-7,19,.92);
  return airfield()+path(shade,"none",0,"#ff937631")+
    many(3,i=>line(jetLands?1:359,jy(jetLands?1:359)+10+i*11,j+(jetLands?-1:1)*(18+15*i),181,red+"77",.9,"4 4"))+
    line(a,jy(a),b,jy(b),blue,2)+route+flight+
    aircraft(airplaneX,uy(airplaneX)-7,92,!landing?14:-4)+
    tick(j,184,5,blue)+tick(u,184,5,gold)+
    [j,u].map((x,i)=>line(x,196,x,205,i?gold:blue,1.3)+
      label(x,223,i?(landing?"You land":"You rotate"):(jetLands?"Jet lands":"Jet rotates"),i?gold:blue,"middle",14)).join("")+
    label(13,22,"Earlier jet",blue,"start",13)+label(186,22,"Wake below",red,"middle",13)+line(170,30,202,30,red,2,"2 4")+
    label(347,22,"Your path",gold,"end",13)+line(316,30,344,30,gold,2,"5 4")+line(13,30,42,30,blue,2);
}

// Positive wind is from the left. Compare illustrative positions after
// equal intervals. Near the ground a light wind can cancel lateral spread.
export function corePositions(wind){
  return [-1,1].map(sign=>180+sign*42+8*(wind+sign*3));
}
function spiral(dir){
  const pts=Array.from({length:53},(_,i)=>{
    const a=rad(i*12), r=3+i*.32;
    return [Math.cos(a)*r,Math.sin(a)*r*dir];
  });
  const [x,y]=pts.at(-1);
  return dot(0,0,22,"#e66f4633",red+"70",.8)+dot(0,0,3,red)+
    `<g data-core="${dir}">${path(poly(pts),red,1.75)}${arrow(...pts.at(-3),x,y,red,1.3,5)}</g>`;
}
// A continuous flight path. The airliner bottoms out well above
// the runway. The wake already shed keeps settling as it climbs away.
// The slider is position in the illustration, never elapsed seconds.
const progress=t=>t<32?"On final":t<52?"Power on":t<83?"Climbing":"Climbing away";
function goAround(t){
  const x=61+2.51*t;
  const height=u=>143-.00304*(u-179)**2;
  const along=(a,b)=>Array.from({length:36},(_,i)=>{
    const u=i/35*b;
    return [u,Math.min(182,height(u)+a*Math.min(57,(x-u)*.67))];
  });
  const left=x-14;
  const flown=along(0,left);
  const band=poly([...flown,...along(1,left).reverse()])+"Z";
  const pitch=Math.max(-4,Math.min(15,(x-124)*.116));
  return airfield()+path(band,"none",0,"#ff876e38")+
    `<g stroke-dasharray="4 3">${many(3,i=>path(poly(along((i+1)/3,left)),red+"b5",1))}</g>`+
    path(poly(flown),blue,2)+
    label(13,22,"Jet path",blue,"start",14)+line(13,30,48,30,blue,2)+
    label(347,22,"Possible wake",red,"end",14)+line(307,30,347,30,red,2,"4 3")+
    transport(x,height(x),pitch,.88)+
    label(180,219,t<32?"On final":t<52?"Wheels still above the runway":"Wake can linger over the runway",t<32?ink:gold,"middle",14);
}
const windName=v=>v?Math.abs(v)+" kt from "+(v>0?"left":"right"):"Calm";
function rear(wind){
  const heading=wind>0?"Wind from left":wind<0?"Wind from right":"Calm";
  const cores=corePositions(wind);
  return airfield()+box(0,183,360,14,"#122234","none",0)+
    box(119,179,122,17,"#263f57",metal,1)+line(180,181,180,194,ink,2)+
    halo(120,177,9,"#f7e1ac")+halo(240,177,9,"#f7e1ac")+
    label(180,219,"Runway · rear view",dim,"middle",14)+
    rearJet()+label(180,20,heading,wind?gold:ink,"middle",14)+
    (wind?many(2,i=>{const x=i?302:58,d=Math.sign(wind)*(14+Math.abs(wind)*2);
      return arrow(x-d,15,x+d,15,gold,1.8,6);}):"")+
    cores.map((cx,i)=>{
      const start=i?222:138, dir=i?1:-1;
      return `<path d="M${start} 69Q${start} 111 ${cx} 138" stroke="${steel}" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>`+
        group(spiral(-dir),cx,141);
    }).join("")+
    (wind?label(wind>0?15:345,101,"Upwind",gold,wind>0?"start":"end",14)+
      arrow(wind>0?68:292,99,cores[wind>0?0:1],114,gold,1.3,5):"");
}
export function mount(host,opts={}){
  const state=opts.draft?.state??{};
  const F=frame(host,{cls:"principle wake-flow capin",heading:true,corners:{tl:"Wake turbulence",tr:"AIM 7-4"}});
  const plot=s("svg",{viewBox:"0 0 360 236",class:"full",role:"img"},F.stage);
  let clock=null;
  let mode=state.mode??opts.initial?.mode??opts.mode??"land";
  chips(F.ctrl,choices,mode,key=>{
    mode=key;
    if(view.active)view.select(mode==="xw"?1:0);
    view.restart();
    draw();
    showPlayback(F.stage);
  },{label:"Same-runway situation"});
  const wind=slider(F.ctrl,{label:"Crosswind",min:-8,max:8,value:state.wind??3,fmt:windName,oninput:draw});
  const position=slider(F.ctrl,{label:"Jet position",min:0,max:100,value:state.position??72,fmt:progress,oninput:draw});
  const view=flightView(F,{diagram:plot,views:[["Quarter",139,26],["Behind",180,7],["Side",90,4],["Above",180,90]],
    duration:5.6,start:.9,loop:false,onView:draw,render:(ctx,camera)=>{
      if(mode==="miss")camera.t=position.value/100;
      wakeScene(ctx,camera,mode,mode==="xw"?wind.value:0);
    }});
  if(mode==="xw")view.select(1);
  function draw(){
    const cross=mode==="xw", missed=mode==="miss", v=wind.value;
    const windSide=v>0?"left":"right";
    const [title,body]=missed?
      ["The jet never touches down",
        "The wings keep producing lift, so the wake trail continues. Move the Jet position slider. The jet climbs away while the air it disturbed can sink onto the runway. After a larger aircraft’s low approach, missed approach or touch-and-go, allow at least two minutes before taking off or landing. Wait longer if needed."]:
      cross?
      (!v?["The two cores spread apart",
          "Close to the surface each vortex tends to move outward at about 2 or 3 kt. Set 3 kt from the left. Which vortex now stays near the runway?"]:
        [Math.abs(v)<=5?`The ${windSide} vortex can linger`:"Both cores can drift downwind",
        `Wind from the ${windSide} opposes the outward motion of the ${windSide} vortex. The other core moves farther downwind, possibly toward a parallel runway. Add a tailwind component and the wake can travel forward into the touchdown zone.`]):
      cases[mode];
    wind.el.hidden=!cross;
    wind.el.style.display=cross?"":"none";
    wind.input.setAttribute("aria-valuetext",windName(v));
    position.el.hidden=!missed;
    position.el.style.display=missed?"":"none";
    position.input.setAttribute("aria-valuetext",progress(position.value));
    plot.innerHTML=missed?goAround(position.value):cross?rear(v):profile(mode);
    plot.setAttribute("aria-label",missed?
      `Go-around. ${progress(position.value)}. The wheels stay above the runway. ${position.value<46?"Wake trails the jet on final.":"Wake can settle over the runway behind the jet."}`:
      cross?`Rear view. ${windName(v)}. ${title}.`:
      `${choices.find(([key])=>key===mode)[1]}. ${title}. ${mode==="dep"?"You rotate earlier and climb above the jet’s departure path.":""}`);
    const description=missed?"Red shows where wake could settle.":cross?"Changes in wind or terrain can shift the wake.":"Gold shows your flight at a different time."+(view.active?" Choose Diagram to compare both paths from the side.":"");
    F.explain(`<div aria-live="polite"><b>${title}</b><p>${body}</p></div><p class="assumptions">${description} Distances and timing are illustrative.</p>`);
    view.manual(missed);
    view.draw(plot.getAttribute("aria-label").replace(/^Rear view\. /,""));
    if(cross&&!view.active) {
      clock??=sceneClock(F);
      const spirals=plot.querySelectorAll("[data-core]");
      clock.update=time=>{for(const core of spirals)core.setAttribute("transform",`rotate(${(time*110*Number(core.dataset.core))%360})`);};
      clock.update(clock.seconds);
      clock.start();
    } else if(clock) {
      clock.stop();
      clock.update=()=>{};
    }
  }
  draw();
  return {destroy(){
    if(opts.draft)opts.draft.state={mode,wind:wind.value,position:position.value};
    F.destroy();
  }};
}
