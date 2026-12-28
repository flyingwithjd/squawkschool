// Practice nomograph. The relationships are illustrative, never approved
// performance data. Each close-up uses the same scale and trace as the overview.
import { frame,slider,chips,svg } from "./base.js?v=0e62e41bda";
import { h } from "../core/util.js?v=0e62e41bda";
import { gold,blue,ink,dim,bg,path,poly,line,dot,box,label,many,num } from "./plot.js?v=0e62e41bda";

const START={oat:25,pa:4000,w:2400,v:10};
const byAir=(pa,oat)=>1050*Math.exp((pa+118.8*(oat-15+.002*pa))/9500);
const byWeight=(d,w)=>d*(w/2550)**2.3;
const byWind=(d,v)=>d*(1-.1*v/(v>=0?9:2));
const feet=d=>num(Math.round(d/10)*10)+" ft";
const wind=v=>v ? Math.abs(v)+" kt "+(v<0?"tail":"head") : "Calm";
const altitude=pa=>pa?num(pa)+" ft":"Sea level";
export function traceTakeoff({oat,pa,w,v}){
  const air=byAir(pa,oat), weight=byWeight(air,w);
  return {air,weight,total:byWind(weight,v)};
}

const floor=194,ceiling=29;
const y=d=>floor-d*(floor-ceiling)/5500;
const guide="#4b6883",grid="#253952";
const mark=(x,d,c)=>dot(x,y(d),4.2,bg,c,2.1);
const curve=(a,b,x,F,n=24,c=guide,w=1.2)=>
  path(poly(Array.from({length:n+1},(_,i)=>{
    const t=a+(b-a)*i/n;
    return [x(t),y(Math.min(5500,F(t)))];
  })),c,w);
const vertical=(x,d)=>line(x,y(d),x,floor,gold,1.5,"3 3")+
  path(`M${x} ${floor-4}l-3 5h6z`,gold,1,gold);
const carry=(a,b,d)=>line(a,y(d),b,y(d),gold,2.6);
const ref=x=>line(x,ceiling,x,floor,blue,1.6,"4 3");
const text=(x,y,t,c=dim,anchor="middle")=>label(x,y,t,c,anchor,13.5);

function draw({pa,oat,w,v},p,view){
  const all=view==="all";
  const L=15,R=301;
  const spans=all?[[L,108],[129,204],[228,R]]:[[L,R],[L,R],[L,R]];
  const scale=(j,u)=>spans[j][0]+u*(spans[j][1]-spans[j][0]);
  const A=t=>scale(0,(t+20)/60),W=b=>scale(1,(2550-b)/650),V=n=>scale(2,(n+6)/26);
  const props=[
    ["air",all?"Air · °C":"Temperature · °C",all?[-20,0,40]:[-20,-10,0,10,20,30,40],A],
    ["weight",all?"Wt · lb":"Weight · lb",all?[2550,1900]:[2550,2400,2300,2200,2100,2000,1900],W],
    ["wind",all?"Wind · kt":"Tailwind ←  Calm  → Headwind · kt",all?[-6,0,20]:[-6,-4,-2,0,2,4,6,8,10,12,14,16,18,20],V],
  ];
  const end=view==="air"?p.air:view==="weight"?p.weight:p.total;
  const values=[`${oat} °C`,`${num(w)} lb`,all?wind(v).replace(" kt",""):wind(v)];
  let base="",trace="",marks="";
  for(const [index,[key,name,ticks,x]] of props.entries()){
    if(!all&&view!==key) continue;
    const [left,right]=spans[index],mid=(left+right)/2;
    const selected=key==="air"?oat:key==="weight"?w:v;
    const width=all?right-left:126;
    const center=all?mid:Math.max(left+width/2,Math.min(right-width/2,x(selected)));
    base+=box(left,ceiling,right-left,floor-ceiling,"#0b1828",guide,0)+
      text(mid,18,name,ink)+box(center-width/2,223,width,24,"#302515","#80582a",5)+
      label(center,240,values[index],gold,"middle",14);
    const count=[12,13,13][index];
    base+=many(count-1,k=>line(scale(index,(k+1)/count),ceiling,scale(index,(k+1)/count),floor,grid,.65));
    base+=ticks.map((t,i)=>{
      // Keep the numerals centered on their ticks. At overview scale a
      // full tailwind legend would crowd the calm reference.
      const anchor=key==="weight"&&(all||i===0)?i===0?"start":"end":"middle";
      const caption=key==="wind"?(all&&t?Math.abs(t)+(t<0?"T":"H"):Math.abs(t)):t;
      return line(x(t),floor,x(t),floor+4,t===selected?gold:guide,1.1)+
        text(x(t),214,caption,t===selected?gold:dim,anchor);
    }).join("");
  }
  base+=text(331,18,"FT")+many(11,k=>{
    const d=k*500;
    return line(L,y(d),R,y(d),d%1000?grid:guide,d%1000 ? .6 : .85)+
      (d%1000||Math.abs(y(d)-y(end))<20?"":text(354,y(d)+4,num(d),dim,"end"));
  });
  // Match the line and result on the right axis. Keep its reading separate
  // from the FT heading even in the maximum-temperature tailwind example.
  const readY=Math.max(36,y(end));
  marks+=box(306,readY-10,51,20,"#3a2a13","#916628",4)+
    label(331.5,readY+4.5,num(Math.round(end/10)*10),gold,"middle",14);
  if(all||view==="air"){
    base+=many(9,k=>curve(-20,40,A,t=>byAir(k*1000,t),24,k%2?"#354b62":guide));
    const badge=all?`${num(pa)} ft`:`${num(pa)} ft pressure altitude`;
    const width=all?84:228;
    marks+=box(L+5,ceiling+6,width,23,"#122739","#345676",4)+
      label(L+5+width/2,ceiling+22,badge,blue,"middle",14);
    trace+=curve(-20,40,A,t=>byAir(pa,t),24,blue,2.2)+vertical(A(oat),p.air)+carry(A(oat),all?W(2550):R,p.air);
    marks+=mark(A(oat),p.air,gold);
  }
  if(all||view==="weight"){
    base+=many(10,k=>curve(2550,1900,W,b=>byWeight(500*(k+1),b),13,k%2?guide:"#354b62"))+ref(W(2550));
    trace+=curve(2550,w,W,b=>byWeight(p.air,b),13,gold,2.6)+vertical(W(w),p.weight)+
      carry(W(w),all?V(0):R,p.weight);
    marks+=mark(W(2550),p.air,blue)+mark(W(w),p.weight,gold);
  }
  if(all||view==="wind"){
    base+=many(10,k=>{
      const d=(k+1)*500,c=k%2?guide:"#354b62";
      return curve(Math.max(-6,20*(1-5500/d)),0,V,n=>byWind(d,n),1,c)+curve(0,20,V,n=>byWind(d,n),1,c);
    })+ref(V(0));
    trace+=curve(0,v,V,n=>byWind(p.weight,n),1,gold,2.6)+vertical(V(v),p.total)+carry(V(v),R,p.total);
    marks+=mark(V(0),p.weight,blue)+mark(V(v),p.total,gold);
  }
  return base+trace+marks+dot(R,y(end),3.7,gold);
}

export function mount(host,{initial={}}={}){
  const {view:startView="all",...settings}=initial;
  const start={...START,...settings},st={...start};
  const F=frame(host,{cls:"takeoff-graph",heading:true,corners:{tl:"Sample · over 50 ft",tr:"Total"}});
  const art=svg(F.stage,"0 0 360 254");
  F.stage.style.aspectRatio="360/254";
  const keys=h("div",{class:"viz-key trace-tabs"});
  F.stage.after(keys);
  const tabs=chips(keys,[["all","All"],["air","Air"],["weight","Weight"],["wind","Wind"]],startView,update,{label:"Enlarge a chart panel"});
  const prompt=h("p",{class:"trace-tip"});
  keys.append(prompt);
  const controls=[];
  function add(k,label,min,max,step,fmt){
    const bar=slider(F.ctrl,{label,min,max,step,value:st[k],fmt,oninput:n=>{st[k]=n;update();}});
    controls.push([k,bar]);
  }
  add("oat","Temperature",-20,40,5,n=>n+" °C");
  add("pa","Pressure altitude",0,8000,1000,altitude);
  add("w","Weight",1900,2550,50,b=>num(b)+" lb");
  add("v","Wind along runway",-6,20,2,wind);
  const reset=h("button",{type:"button",class:"chip trace-reset"},"Reset example");
  reset.onclick=()=>{
    for(const [k,bar] of controls)bar.set(st[k]=start[k],false);
    tabs.set(startView);update();
  };
  F.ctrl.append(reset);
  function update(){
    const view=tabs.value,p=traceTakeoff(st);
    const {oat,pa,w,v}=st;
    const cues={
      all:"Follow gold from the blue pressure altitude curve. T means tailwind and H means headwind. Choose a panel to zoom in.",
      air:`Go up from ${oat} °C to the blue ${altitude(pa).toLowerCase()} curve. Carry that height across to the weight panel.`,
      weight:`Enter at the blue reference line, about ${feet(p.air)}. ${w===2550?"At the reference weight, go straight across.": "Follow the guides to "+num(w)+" lb, then read across."}`,
      wind:`Start at calm, about ${feet(p.weight)}. ${v<0?"Follow the guide up to the left for tailwind.":v>0?"Follow the guide down to the right for headwind.":"Stay level for calm wind."} Read across to feet.`
    };
    F.corner("tl",view==="air"?"1 · Air at 2,550 lb":view==="weight"?"2 · Calm wind":view==="wind"?"3 · Over 50 ft":"Sample · over 50 ft");
    F.corner("tr",feet(view==="air"?p.air:view==="weight"?p.weight:p.total));
    art.innerHTML=draw(st,p,view);
    prompt.textContent=cues[view];
    const steps=`${feet(p.air)} at 2,550 lb in calm air. ${feet(p.weight)} after weight. ${feet(p.total)} after wind.`;
    art.setAttribute("aria-label",`Practice distance over 50 ft. ${oat} °C, ${altitude(pa)} pressure altitude, ${num(w)} lb, ${wind(v)}. ${steps}`);
    F.explain(`<strong>${steps}</strong> These are sample takeoff distances rounded to 10 ft. The chart already includes a 50 ft obstacle. For a real departure, use your airplane’s handbook and leave a margin. <span class="src">PHAK 11</span>`);
  }
  update();
  return F;
}
