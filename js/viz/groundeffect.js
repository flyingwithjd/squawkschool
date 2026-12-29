// Rear view of a generic low-wing airplane. The ruler, span and wing heights
// use one scale. The wake is illustrative. Figures from PHAK ch. 5, p. 5-11.
import { h, s } from "../core/util.js?v=9f2f476199";
import { chips } from "./base.js?v=9f2f476199";
import { ridges, pine, hangar, halo } from "./drafting.js?v=9f2f476199";
import { many, group } from "./plot.js?v=9f2f476199";
import { pxScene, T, L, P, C, INK, GRAY, DIM } from "./kit.js?v=9f2f476199";

const GOLD = "#ffda72", AIR = "#8fc5ff";
const heights = {
  out: { f:1.23, red:0, name:"Free air", title:"Out of ground effect",
    text:"Well above the runway, the wingtip vortices and downwash develop freely. Use this as your baseline for induced drag." },
  one: { f:1, red:1.4, name:"1 span", title:"One wingspan up",
    text:"With one wingspan between the wing and the ground, the reduction in induced drag is barely noticeable." },
  qtr: { f:0.25, red:23.5, name:"¼ span", title:"A quarter wingspan up",
    text:"The ground limits downwash and weakens the wingtip vortices. With less induced drag, extra speed on landing can mean a longer float." },
  tenth: { f:0.1, red:47.6, name:"⅒ span", title:"A tenth of a wingspan up",
    text:"Induced drag is nearly halved. An airplane can lift off here before it has enough airspeed to climb out of ground effect." }
};

// Symmetrical wings and tail, drawn from behind. Keep the wing datum
// at y=0 and the tips at x=±200, including when the scene reflows.
function airframe(g,x,y,span) {
  const plane=s("g",{transform:`translate(${x} ${y}) scale(${span/400})`, fill:"#16283b", stroke:"#e1efff","stroke-width":1.9,"stroke-linejoin":"round"},g);
  const path=(d,attrs)=>s("path",{d,...attrs},plane);
  for(const side of [-1,1]){
    const leg=s("g",{transform:`scale(${side} 1)`},plane);
    P(leg,"M20 1L43 23 48 23 28 1Z",{fill:"#213547",stroke:"#bfdaef",w:1.65});
    P(leg,"M39 23C39 17 51 17 51 23L51 32C51 37 39 37 39 32Z",{fill:"#0a1420",stroke:"#bfd5ec",w:1.8});
    L(leg,44,21,44,33,{stroke:"#8aa9bd",w:1});
    L(leg,47,21,47,33,{stroke:"#8aa9bd",w:1});
  }
  path("M-200 -9 Q-202 -6 -197 -4 L-24 4 H24 L197 -4 Q202 -6 200 -9 L22 -5 H-22 Z");
  path("M-198 -6 L-19 0 H19 L198 -6 M-121 -6 V0 M121 -6 V0 M-181 -8 V-4 M181 -8 V-4",{fill:"none",stroke:"#91a9c0","stroke-width":1.2});
  path("M-21 -7 Q-20 -28 -12 -32 Q0 -36 12 -32 Q20 -28 21 -7 Q25 13 0 15 Q-25 13 -21 -7Z");
  path("M-14 -20 L-10 -29 Q0 -32 10 -29 L14 -20 Q0 -17 -14 -20Z",{stroke:"#839fb9","stroke-width":1.4,fill:"#091420"});
  path("M-65 -15 L-3 -13 L-2 -74 Q0 -77 2 -74 L3 -13 L65 -15 L63 -11 L5 -9 Q0 1 -5 -9 L-63 -11Z");
  path("M0 -72 V-6 M-18 1 Q0 12 18 1",{fill:"none",stroke:"#8eacc9","stroke-width":1});
}

function wake(g,x,y,span,ratio) {
  const radius = span * Math.min(.123,ratio * .42);
  const sy = ratio <= .1 ? .58 : ratio < 1 ? .79 : 1;
  for(const side of [-1,1]) {
    const cx = x + side * span * .5;
    const cy = y + radius * .35;
    // Two curls, down on the inboard side, getting flatter near the surface.
    const d = [];
    for(let n=0;n<=52;n++){
      const theta = n*.26;
      const r = radius*(1-.96*n/52);
      d.push((n ? "L" : "M")+(cx-side*r*Math.cos(theta)).toFixed(1)+" "+(cy+sy*r*Math.sin(theta)).toFixed(1));
    }
    P(g,d.join(" "), {stroke:AIR,w:radius<10?1.05:1.55,op:.95});
    const lead=cx-side*radius, r=Math.min(3.1,radius*.3);
    P(g,`M${lead-r} ${cy-r}l${r} ${1.5*r} ${r} ${-1.5*r}`,{stroke:AIR,w:1.35});
  }
  const dy=Math.min(.24,ratio*.64)*span;
  for(const dx of [-.29,-.18,.18,.29]){
    const ax = x+dx*span;
    L(g, ax,y+3,ax,y+dy,{stroke:AIR,w:1.3,op:.85});
    P(g,`M${ax-3} ${y+dy-4}l3 4 3 -4`,{stroke:AIR,w:1.3});
  }
}

// The wing ruler ends at the airplane's station, in front of the
// distant runway. Project both ends of each marking with the same camera.
function runway(g,W,gy,x,span,ratio) {
  const depthToFloor=72,horizon=gy-depthToFloor;
  const cameraDistance=248;
  const field=s("g",{"aria-hidden":"true"},g);
  const point=(dx,z)=>{
    const k=cameraDistance/(cameraDistance+z);
    return [x+dx*span/36*k,horizon+depthToFloor*k];
  };
  const patch=(a,b,z1,z2,fill)=>P(field,
    `M${point(a,z1)}L${point(b,z1)} ${point(b,z2)} ${point(a,z2)}Z`,{fill,stroke:"none"});
  const terrain=s("g",{opacity:".49"},field);
  terrain.innerHTML=`<g transform="translate(0 ${horizon}) scale(${W/360} 1)">${ridges(0,22)}</g>`+
    many(Math.ceil(W/9),i=>pine(5+9*i,horizon+2,.2+(i*29%11)*.022,"#36505c","#172c3c"))+
    hangar(x+W*.26,horizon+3,.53)+hangar(x+W*.26+16,horizon+3,.69);
  P(field,`M0 ${horizon+2}h${W}v106H0Z`,{fill:"#162e35",stroke:"none"});
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const [a,b]=point(side*(52+i*12),-80);
      L(field,x,horizon,a,b,{stroke:"#213e45",w:.8});
    }
  }
  patch(-37.5,37.5,2550,-80,"#1b293a");
  for(const side of [-1,1]){
    patch(36*side,36.8*side,2550,-80,"#586b82");
    const [u,v]=point(16*side,-80);
    L(field,x,horizon+3,u,v,{stroke:"#2d3b4a",w:.9});
    const lights=s("g",{opacity:".68"},field);
    lights.innerHTML=many(10,i=>{
      const [a,b]=point(side*38,70+i*200);
      return group(halo(0,0,Math.max(3,8/(1+i*.4)),"#d6edff"),a,b);
    });
  }
  for(let z=1840;z>=-160;z-=200){
    const stripe=patch(-.65,.65,Math.max(z,-80),z+120,"#8197aa");
    stripe.setAttribute("class","ge-dash");
  }
  const depth=Math.min(ratio,1);
  s("ellipse",{cx:x,cy:gy,rx:span*(.5+depth*.1),ry:3+depth*5,fill:"#020c17",opacity:.61-depth*.54},field);
  L(field,11,gy,x+span*.56,gy,{stroke:"#7890a6",op:.78,dash:"3 5",w:1});
}

export function mount(host,{initial}={}) {
  let k = Object.hasOwn(heights,initial?.height) ? initial.height : "qtr";
  const scene=pxScene(host,{cls:"ge-height",corners:{tl:"Rear view",tr:"Wing height"}},draw);
  const { F } = scene;
  const bar = h("div",{class:"ge-bar viz-key","aria-hidden":"true"},
    h("span",{}, "Induced drag"), h("div",{class:"ge-track"},h("i")), h("b"));
  F.stage.after(bar);
  chips(F.ctrl,Object.entries(heights).map(([key,c])=>[key,c.name]),k,v=>{k=v; scene.redraw()}, {label:"Wing height"});
  F.explainEl.setAttribute("aria-live","polite");
  function draw(g,W,H,top){
    const chosen = heights[k], gy=H-33;
    const span=Math.min((W-66)/1.26,(gy-top+8)/1.43);
    const x=W*.53, y=gy-span*chosen.f;
    runway(g,W,gy,x,span,chosen.f);
    // The horizontal guide is precisely one wingspan wide. Showing both
    // heights together makes the relationship readable before the first click.
    const reference=k==="qtr"||k==="tenth"?"one":"qtr";
    const ref=heights[reference], ry=gy-span*ref.f;
    for(const [level,active] of [[ref,false],[chosen,true]]) {
      const ay=gy-span*level.f;
      const color=active?GOLD:GRAY;
      // Leave the taller measurement line outside the lower label.
      const tx=active||level.f>chosen.f?11:23;
      const labelY=ay-(x-.62*span<73 && level.f>=1?17:5);
      const t=T(g,tx,labelY,level.name,{size:11,fill:color,weight:active?600:500,ls:0});
      t.setAttribute("stroke","#101b28"); t.setAttribute("stroke-width","3"); t.setAttribute("paint-order","stroke");
      L(g,12,ay,x-.5*span,ay,{stroke:color,w:1,op:.5,dash:"3 4"});
      if(active) {
        L(g,15,ay,15,gy,{stroke:GOLD,w:1.35});
        L(g,11,gy,19,gy,{stroke:GOLD,w:1.35});
        C(g,15,ay,2.6,{fill:GOLD});
      }
    }
    const ghost=s("g",{opacity:".44","aria-hidden":"true"},g);
    airframe(ghost,x,ry,span);
    wake(ghost,x,ry,span,ref.f);
    airframe(g,x,y,span);
    wake(g,x,y,span,chosen.f);
    const my=Math.min((ry+y)/2+3,gy-100);
    const left=x-span*.5,right=x+span*.5;
    L(g,left,my,x-46,my,{stroke:DIM,w:1});
    L(g,x+46,my,right,my,{stroke:DIM,w:1});
    for(const px of [left,right]) L(g,px,my-4,px,my+4,{stroke:GRAY,w:1.1});
    T(g,x,my+4,"1 WINGSPAN",{fill:GRAY,size:11,anchor:"middle"});
    const amount=chosen.red ? "−"+chosen.red+"%" : "Baseline";
    bar.querySelector("i").style.width=(100-chosen.red)+"%";
    bar.querySelector("b").textContent=amount;
    F.caption(chosen.title, chosen.red ? chosen.red+"% less induced drag" : "Baseline induced drag");
    F.explain(chosen.text + ' <span class="src">PHAK 5</span>');
    scene.el.setAttribute("aria-label",`${chosen.title}. ${chosen.red}% reduction in induced drag compared with free air. Faint outline at ${ref.name} for scale.`);
  }
  return {destroy:()=>F.destroy()};
}
