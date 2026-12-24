// A windshield recognition exercise, before committing to a descent.
// All pavement, striping, vehicles and light stations use the same eye point.
// Lamps are enlarged for small screens. AFH 11, AIM 2-1.
import {chips} from "./base.js?v=0307e35d86";
import {weatherWindow} from "./weather-window.js?v=0307e35d86";
import {line,path,group,poly,dot,box,many,label,bg,ink,gold,green,red} from "./plot.js?v=0307e35d86";
import {ridges,halo,hangar,steel,edge} from "./drafting.js?v=0307e35d86";
import {approachPaint,end} from "./approach-paint.js?v=0307e35d86";

const eye=(x,z,h=0)=>[180+900*x/(1580+z),50+900*(220-h)/(1580+z)].map(k=>+k.toFixed(2));
const strip=(x,z,w,d,c)=>path(poly([eye(x-w/2,z),eye(x+w/2,z),eye(x+w/2,z+d),eye(x-w/2,z+d)])+"Z","none",0,c);
const lamp=(x,z,color,h=0)=>halo(...eye(x,z,h),+(2.1+10200/(1580+z)).toFixed(1),color);
const white="#fff4e2",yellow="#ffc553",start="#6affaf",stop="#ff6059",blue="#54acff";

function town(pair){
  const sky=box(0,0,360,54,"#0b1826","none",0)+many(41,i=>dot(i*61%360,3+(i*11%29),i%3?.48:.74,"#a7bbce85"));
  const hills=ridges(52,26);
  const buildings=many(55,i=>{
    const x=(i*41)%360, y=54+i%3, h=2+(i*23)%10*(.55+.45*Math.cos(.05*x));
    return box(x,y-h,7,h,"#0e1b2b","none",0)+many(h>6?3:1,k=>box(x+1+2*k,y-2-(k*5+i)%Math.floor(h-1),1,.8,i%3?"#ffc47592":"#95ccf898","none",0));
  });
  const lights=many(6,j=>many(34,i=>dot((i*83+13*j)%360,54+j*2.2+1.1*Math.sin(i*j*.2),.45+j*.06,i%5?"#f2ba7088":"#cadff9af")));
  const fields=box(0,52,360,175,"#0c1623","none",0)+
    many(10,i=>strip(-2300+i*490,-600,468,7700,i%3?"#112131":"#0d1d2c"))+
    many(4,i=>strip(0,i*2300-500,6000,19,"#283647"))+
    path("M0 69L34 77L48 129L0 159ZM360 80L326 91L333 107L360 104Z","#162b35",.6,"#112431");
  // Separate the airport fence from the road. The apron serves either
  // strip in the two airport views and just the taxiway in the third.
  const apron=strip(-12,2070,194,890,"#253448")+strip(-100,2240,142,50,"#253448")+
    (pair[1]==="runway"?strip(100,2240,142,50,"#253448"):"")+
    hangar(161,98,.45)+hangar(179,98,.5)+hangar(195,98,.46)+
    many(4,i=>halo(155+i*15,99,3.6,white))+
    path("M143 101H196Q199 101 199 98M161 101V99M179 101V99","#a28753",.64);
  const outskirts=many(12,i=>{
    const s=i%2?1:-1, z=(i*937%4450)-480, x=s*(289+i*37%225+Math.max(0,z-1700)*.2);
    const [u,v]=eye(x,z);
    if(u<0||u>360)return "";
    return group(box(-9,-3,21,4,"#213348",edge,0)+
      path("M-11 -3L-7 -6H9L13 -3Z",steel,.6,"#182b3e")+
      many(4,j=>box(-7+j*5,-2,2,1,i%3?"#f4bd7a9c":"#c5e1ef9c","none",0))+
      halo(-6,1,5,i%4?yellow:white),u,v,0,2600/(z+2600));
  });
  const service=strip(0,1060,27,1010,"#22374a")+
    many(7,i=>line(...eye(-14,1150+i*124),...eye(14,1150+i*124),steel,.45))+
    many(5,i=>lamp(i%2?17:-17,1100+i*214,yellow,6));
  return sky+hills+fields+buildings+lights+outskirts+service+apron;
}

const {marks,numbers}=approachPaint(100);
function runway(c){
  const paint="#526478";
  return strip(c,0,100,end,"#1c2c40")+
    marks.map(([x,z,w,d])=>strip(c+x,z,w,d,paint)).join("")+
    numbers.map(contours=>`<path d="${contours.map(r=>poly(r.map(([x,z])=>eye(c+x,z)))+"Z").join("")}" fill-rule="evenodd" fill="${paint}"/>`).join("")+
    [-1,1].map(s=>line(...eye(c+s*50,0),...eye(c+s*50,end),steel,.7)+
      many(24,i=>lamp(c+s*54,200*(i+1),i<14?white:yellow))).join("")+
    many(8,i=>lamp(c+(i-3.5)*15,0,start)+lamp(c+(i-3.5)*15,end,stop));
}
function taxi(c){
  return strip(c,-200,60,5050,"#213243")+strip(c,-200,2,5050,"#ad8b50")+
    [-1,1].map(s=>many(25,i=>lamp(c+s*33,i*200,blue))).join("")+
    many(34,i=>lamp(c,i*140,start))+
    strip(-30,4300,110,570,"#213243")+
    path(poly([eye(c,3980),eye(c,4480),eye(-38,4480)]),"#ae8b48",.8)+
    many(5,i=>lamp(c+i*25,4480,start));
}
function highway(c){
  const shift=z=>c+Math.max(0,z-1780)*.105;
  const band=(offset,w,tint)=>path(poly([-1,1].flatMap(s=>
    (s===1?[5700,1780,-690]:[-690,1780,5700]).map(z=>eye(shift(z)+offset+s*w/2,z))))+"Z","none",0,tint);
  return band(0,88,"#223142")+band(0,10,"#101e2b")+
    [-1,1].map(s=>band(s*43,1.7,"#4a5b6f")+many(85,i=>{
      const z=i*70-500;
      return strip(shift(z)+s*24,z,1.6,22,"#5c7082");
    })+many(23,i=>{
      const z=i*210-530, x=shift(z)+s*46;
      return line(...eye(x,z),...eye(x,z,20),edge,1)+lamp(x,z,yellow,20);
    })+many(9,i=>{
      const z=i*340-440+Math.sin(21*i+s)*93, x=shift(z)+s*(i%3?16:33);
      return strip(x,z,10,22,"#455467")+[-1,1].map(d=>lamp(x+d*3.4,z,s<0?white:stop,3)).join("");
    })).join("");
}
const choices={
  runway:["a green row near you, pale edges changing to yellow, then a red row","The green threshold, white and yellow edges and red far end outline a lighted instrument runway here."],
  road:["paired red and white lights between bright amber rows that bend away","The amber rows bend. Look for paired headlights and taillights on the road."],
  taxi:["blue edges and a green line down the middle","The blue edges and green centerline belong to a taxiway."]
};
const fields={runway,road:highway,taxi};
const scenes=[["runway","road"],["taxi","runway"],["taxi","road"]];

export function mount(host,{draft={}}={}){
  const {F,draw}=weatherWindow(host,"night-field","Find the runway",222,"AFH 11");
  const scene=chips(F.ctrl,scenes.map((_,i)=>[i,"View "+(i+1)]),draft.scene??0,()=>{
    answer.set(null);
    render();
  },{label:"Night scene"});
  const answer=chips(F.ctrl,["A","B","Neither"],draft.answer??null,render,{label:"Which set of lights outlines a runway?"});
  function render(){
    const pair=scenes[scene.value], picked=answer.value;
    const key=["A","B"][pair.indexOf("runway")]??"Neither";
    const art=town(pair)+pair.map((kind,i)=>{
      const x=i?170:-170, tag=i?"B":"A", color=picked==null?ink:tag===key?green:picked===tag?red:ink;
      return `<g class="nf-${kind}">${fields[kind](x)}</g>`+group(line(0,-17,0,-8,color,1.2)+box(-15,-8,30,26,bg,color,5)+label(0,11,tag,color,"middle",17),eye(x,0)[0],195);
    }).join("");
    const alt="A has "+choices[pair[0]][0]+". B has "+choices[pair[1]][0]+".";
    const title=picked==null?"Which lights outline a runway?":key==="Neither"?"Neither is a runway":key+" outlines the runway";
    const feedback=pair.map(k=>choices[k][1]).join(" ");
    draw(art,alt,title,picked==null?"Trace each pair of edges to both ends. Look across the near end, then down the center.":(picked===key?"You caught it. ":"Look again. ")+feedback,
      key==="Neither"&&picked!=null?"Stay at a safe altitude clear of traffic and terrain. If you’re on final and unsure, go around.":
        "Confirm the airport, runway and orientation against the diagram before you descend. Light sizes are exaggerated.");
  }
  render();
  F.on(()=>Object.assign(draft,{scene:scene.value,answer:answer.value}));
  return F;
}
