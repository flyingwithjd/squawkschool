// Visual pilotage, a VORTAC cross-check and a diversion on the same
// fictional sectional used earlier in Navigation. All geometry in 0.5 NM.
import {frame,chips} from "./base.js?v=c2f8d58401";
import {s,h} from "../core/util.js?v=c2f8d58401";
import {line,group,dot,path,ink,gold,green,plane} from "./plot.js?v=c2f8d58401";
import {shadow} from "./drafting.js?v=c2f8d58401";
import {chart,features} from "./sectional.js?v=c2f8d58401";
import {fieldStrip,FIELDS} from "./chart-key.js?v=c2f8d58401";
import {AP,VOR,OBS,TALL,LAKE,RST,CLSD_R,riverY,hwyY,railX,selected} from "./nav-map.js?v=c2f8d58401";
import {bearing,circle} from "./wind-math.js?v=c2f8d58401";
const VAR=6,GS=110,GPH=8.5;
const SRC='<span class="src">FAA Aeronautical Chart User’s Guide · PHAK 16</span>';
const item={
  twr:["Riverton","a towered airport"],
  clsd:["Class D airspace","a Class D boundary or ceiling box"],
  soft:["Hilltop","an open airport circle without a runway drawn inside"],
  pine:["Pine Bluff","a nontowered field with runway lights and fuel confirmed here","The ticks on X52 indicate fuel. The L is for runway edge lighting. The 41 means a longest runway of about 4,100 ft. Verify hours, fuel grade and availability."],
  cedar:["Cedar Flat","a nontowered airport"],
  pvt:["Lake Ridge","a private airport","The circled R and Pvt mark a private field. Arrange permission before planning to land there."],
  vor:["Stone VORTAC","a VORTAC"],
  obs:["Tower 1549 (512)","an obstacle under 1,000 ft AGL"],
  tall:["Tower 2049 (1105)","an obstacle at least 1,000 ft tall"],
  rst:["R-4401","restricted airspace","An R number and hatched blue border mark a restricted area. Verify limits, times and current use before planning to pass nearby."],
  wpt:["VPLKE","a stand-alone VFR waypoint"],
  mef:["Maximum elevation figure","a maximum elevation figure"],
  mefNE:["Northeast quadrant","a maximum elevation figure","The large 2 and small 2 mean 2,200 ft MSL. This quadrant contains a tower topped at 2,049 ft."],
  mefSW:["Southwest quadrant","a maximum elevation figure","The large 1 and small 7 mean 1,700 ft MSL. This quadrant contains the 1,320 ft hill."],
  mefSE:["Southeast quadrant","a maximum elevation figure","The large 1 and small 8 mean 1,800 ft MSL. This quadrant contains the 1,480 ft hill."],
  iso:["Isogonic line 6°E","the magnetic variation line"],
  vig:["Class E from 700 ft","the band where Class E drops to 700 ft AGL"],
  rail:["Railroad","a railroad","Short marks across a line are ties. Look for a second feature to confirm your position, such as a highway crossing."],
  river:["River","a river","Trace the bends. Where the river crosses a road, you have two features you can match."],
  hwy:["Highway","a highway","The double line crosses the railroad southeast of Riverton. Compare the angle of the crossing and the shape of the town."],
  town:["Town","a town","The yellow shape shows a built-up area. Compare the shape of its edge and nearby landmarks."]
};
const FIND=["twr","soft","pvt","vor","tall","rst","clsd","wpt","mef","iso","vig","rail","pine"];
// In Find it, describe the printed marks. Identifying them is the exercise.
const symbols={
  twr:"X21, blue disk with crossing lines, four ticks and a star above",
  clsd:"Dashed blue circle around X21, with 30 in a dashed box",
  soft:"Hilltop, hollow magenta circle",
  pine:"X52, magenta disk with four ticks and a line slanting up to the right",
  cedar:"X34, magenta disk with four ticks and a line slanting down to the right",
  pvt:"Pvt, magenta circle enclosing the letter R",
  vor:"STN, blue compass rose with a hexagon and three thick sides at its center",
  obs:"Short blue peak marked 1549 with 512 in parentheses",
  tall:"Tall blue spire with rays, marked 2049 with 1105 in parentheses",
  rst:"R-4401, blue rectangle with short strokes along its inner edges",
  wpt:"VPLKE, white four-point symbol over the lake",
  mef:"Northwest, large blue 2 with a small raised 5",
  mefNE:"Northeast, large blue 2 with a small raised 2",
  mefSW:"Southwest, large blue 1 with a small raised 7",
  mefSE:"Southeast, large blue 1 with a small raised 8",
  iso:"Dashed magenta line marked 6 degrees east",
  vig:"Magenta band around X34, sharp outside and fading inward",
  rail:"Line running southeast with short strokes across it",
  river:"Winding blue line across the chart",
  hwy:"Double line running east-northeast",
  town:"Yellow patch with a street grid northwest of X21"
};
const DIV=[
  {t:.6,cue:"Clouds are lowering toward Cedar Flat. Weather behind you is clear. Choose the closest suitable field behind you.",
    best:"twr",possible:["pine","soft"],reasons:{
      twr:"It’s behind you in clear weather with an open runway. Contact the tower before entering Class D.",
      pine:"Clear weather, but about twice the distance to Riverton.",
      soft:"The unlit strip is behind you but farther away. Check field condition and performance.",
      cedar:"The route continues into the weather you need to avoid.",pvt:"This is a private field and you haven’t arranged permission."}},
  {t:.15,cue:"Oil pressure is falling as oil temperature rises. You can glide about 9 NM. Before takeoff you confirmed Hilltop’s dry grass runway suits this airplane. Where do you go?",
    best:"soft",possible:[],reasons:{
      soft:"Hilltop is the only field within gliding range, and you know its runway works for this airplane.",
      other:"It’s beyond gliding distance in this exercise. The engine could quit before you reach it."}},
  {t:.4,cue:"Riverton’s runway is closed and you’ll land near sunset. You can reach either X52 or X34 with reserves. Both confirm fuel and lights. Which is closer?",
    best:"pine",possible:["cedar"],reasons:{
      pine:"It’s the closer of the two airports with confirmed fuel and lighting. The direct line needs an airspace check.",
      cedar:"Fuel and lights are available but this route is several miles longer.",
      twr:"The runway is closed. A closed runway doesn’t tell you whether the tower is still operating.",
      soft:"This field has no runway edge lighting and fuel isn’t confirmed.",pvt:"You don’t have permission or confirmed services at Lake Ridge."}}
];
const ry=hwyY(railX(0))/(1+.22*.45);
const crossing=[railX(ry),ry];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])/2;
const course=(a,b)=>circle(Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI);
const compass=["north","northeast","east","southeast","south","southwest","west","northwest"];
const sight=(a,b)=>`about ${Math.round(dist(a,b))} NM ${compass[Math.round(course(a,b)/45)%8]}`;
const lakeShore=[LAKE[0],50/3.6],riverBend=[AP.cedar[0],riverY(AP.cedar[0])];
export const fixes=[
  {p:crossing,cue:`You’re over a railroad and highway crossing. A towered field is ${sight(crossing,AP.twr)}.`},
  {p:lakeShore,cue:`You’re over the north shore of a lake. A tall lighted tower is ${sight(lakeShore,TALL)}. Restricted airspace lies west.`},
  {p:riverBend,cue:`You’re over the river with Cedar Flat ${sight(riverBend,AP.cedar)}. A highway is ${sight(riverBend,[riverBend[0],hwyY(riverBend[0])])}.`}
].map(f=>({...f,radial:bearing(course(VOR,f.p)-VAR),range:dist(VOR,f.p)}));
function closest(p,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));
  return dist(p,[a[0]+t*dx,a[1]+t*dy]);
}
function crosses(a,b){
  let low=0,high=1;
  for(const i of [0,1]){
    const delta=b[i]-a[i];
    if(!delta){if(a[i]<RST[i]||a[i]>RST[i+2])return false;continue;}
    const from=(RST[i]-a[i])/delta,to=(RST[i+2]-a[i])/delta;
    low=Math.max(low,Math.min(from,to));high=Math.min(high,Math.max(from,to));
  }
  return low<=high;
}
const at=t=>AP.soft.map((v,i)=>v+(AP.cedar[i]-v)*t);
export function divert(i,dest){
  const sc=DIV[i],a=at(sc.t),b=AP[dest],tc=course(a,b),nm=dist(a,b),alerts=[];
  if(crosses(a,b))alerts.push("This line crosses R-4401. Check altitude, status and authorization. Avoid active restrictions unless authorized.");
  if(closest(AP.twr,a,b)<=CLSD_R/2)alerts.push("The line enters Riverton’s Class D footprint. Check the airspace in effect. Establish two-way communication before entry when required or remain clear.");
  for(const [tower,top] of [[TALL,"2,049"],[OBS,"1,549"]])if(closest(tower,a,b)<2)
    alerts.push(`The route passes within 2 NM of the ${top} ft MSL tower. Plan generous clearance.`);
  return {a,b,nm,tc,mc:circle(tc-VAR),mins:nm/GS*60,fuel:nm/GS*GPH,alerts,
    tag:sc.best===dest?"Best choice":sc.possible.includes(dest)?"Another option":"Reconsider",
    reason:sc.reasons[dest]||sc.reasons.other};
}
const xy=p=>p.map(v=>v*3.6);
const leg=(a,b,c,w,d)=>line(...xy(a),...xy(b),c,w,d);
const cross=(x,y,c)=>group(path("M-6 -6L6 6M-6 6L6 -6",shadow,5)+path("M-6 -6L6 6M-6 6L6 -6",c,2),x,y);

export function mount(host,{draft={},initial}={}){
  const F=frame(host,{cls:"wx-view chartrd capin",heading:true,corners:{tl:"Practice chart",tr:"Fictional"}});
  const state=draft.chart??={mode:initial?.mode??"find",fi:0,miss:null,found:null,reveal:false,score:0,di:0,dest:null,li:0,tap:null,show:false,radial:false};
  const prompt=h("p",{class:"chart-task","aria-live":"polite"});
  F.stage.before(prompt);
  F.stage.style.aspectRatio="360 / 325";
  const svg=s("svg",{class:"full",viewBox:"0 0 360 325"},F.stage);
  const strip=fieldStrip({F,el:svg},"North up. Choose a feature on the chart.");
  const airports=h("details",{class:"div-fields"},h("summary",{},"Compare airport data"),
    ...Object.entries(FIELDS).map(([k,[name,...rest]])=>h("div",{},
      h("button",{type:"button",class:"chip",onclick:()=>pick(k)},name),
      h("span",{},rest.join(" · ")||"Private use"))));
  F.ctrl.after(airports);
  chips(F.ctrl,[["find","Find it"],["div","Divert"],["lost","Lost"]],state.mode,v=>{state.mode=v;draw();},{label:"Drill"});
  const radial=h("button",{type:"button",class:"chip"});
  const hint=h("button",{type:"button",class:"btn ghost"},"Show me");
  const next=h("button",{type:"button",class:"btn pri"},"Next ›");
  F.ctrl.append(radial,h("div",{class:"chart-actions"},hint,next));
  const cursor=s("g",{"aria-hidden":"true"});
  let aim=[50,40];
  const move=()=>{cursor.innerHTML=selected(...xy(aim),12)+cross(...xy(aim),gold);};
  svg.onfocus=()=>{if(state.mode==="lost")move();};
  svg.onblur=()=>cursor.replaceChildren();
  svg.onkeydown=e=>{
    if(state.mode!=="lost")return;
    const d={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key];
    if(d){
      e.preventDefault();
      aim=aim.map((v,i)=>Math.min(i?80:100,Math.max(0,v+d[i]*(e.shiftKey?5:1))));
      move();
    }else if(["Enter"," "].includes(e.key)){
      e.preventDefault();state.tap=[...aim];draw();
    }
  };
  hint.onclick=()=>{
    if(state.mode==="find"){state.reveal=true;state.found=FIND[state.fi];}
    else if(state.mode==="div")state.dest=DIV[state.di].best;
    else state.show=true;
    draw();
  };
  radial.onclick=()=>{state.radial=!state.radial;draw();};
  next.onclick=()=>{
    if(state.mode==="find"){
      state.fi=(state.fi+1)%FIND.length;
      state.found=state.miss=null;state.reveal=false;
      if(!state.fi)state.score=0;
    }else if(state.mode==="div"){
      state.di=(state.di+1)%DIV.length;state.dest=null;
    }else{
      state.li=(state.li+1)%fixes.length;
      state.tap=null;state.radial=state.show=false;aim=[50,40];
    }
    draw();
  };
  function pick(k){
    const {fi,mode,found,miss}=state;
    if(mode==="div")state.dest=k;
    else if(mode==="find"&&!found){
      const target=FIND[fi];
      if(k===target||target==="pine"&&k==="cedar"||target==="mef"&&k.startsWith("mef")){
        state.found=k;
        if(!miss)state.score++;
      }else state.miss=k;
    }else return;
    draw();
  }
  function draw(){
    const {mode,fi,found,miss,reveal,score,di,dest,li,tap,show,radial:read}=state;
    const find=mode==="find",div=mode==="div",lost=mode==="lost",fix=fixes[li];
    const key=find?found:div?dest:null;
    const error=tap?dist(fix.p,tap):null,match=error!==null&&error<=3.5,locate=show||match;
    const current=DIV[di],route=div&&dest?divert(di,dest):null;
    const wanted=item[FIND[fi]][1];
    prompt.textContent=find?`Find ${wanted}.`:div?current.cue:fix.cue;
    airports.hidden=!div;radial.hidden=!lost;
    radial.textContent=read?`STN · ${fix.radial} FROM · 112.4`:"Check the VORTAC";
    radial.setAttribute("aria-pressed",String(read));
    hint.disabled=find?!!found:div?dest===current.best:locate;
    strip(key);
    let track="",marks="";
    if(div){
      track=leg(AP.soft,AP.cedar,ink+"aa",1.7,"6 5");
      if(route)track+=leg(route.a,route.b,shadow,5)+leg(route.a,route.b,gold,2.6);
      const pos=xy(at(current.t));
      marks=dot(...pos,16,shadow+"cb")+plane(...pos,course(AP.soft,AP.cedar),.86,gold);
    }else if(lost){
      if(tap)marks=cross(...xy(tap),gold);
      if(locate){
        track=leg(VOR,fix.p,gold,2,"6 3");
        marks+=dot(...xy(fix.p),25.2,"none",green,1.5)+dot(...xy(fix.p),3,green,shadow);
      }
    }else if(found==="rail")marks=leg([railX(0),0],[railX(80),80],gold,2);
    const art=chart(key,false,{training:true,track});
    svg.setAttribute("aria-label",lost?"Estimate position on the north-up chart. Use arrows to move, Shift for larger steps, Enter to mark.":div?"Choose a diversion airport.":"North up. Choose a symbol or line.");
    if(lost)svg.setAttribute("tabindex","0");else svg.removeAttribute("tabindex");
    svg.innerHTML=art.image;
    const hit=s("svg",{width:360,height:288,overflow:"hidden"},svg);
    hit.innerHTML=marks;
    const surface=s("rect",{width:360,height:288,fill:"transparent",cursor:lost?"crosshair":"default"},hit);
    surface.onclick=e=>{
      if(!lost){if(find)pick("none");return;}
      const pt=svg.createSVGPoint(),screen=svg.getScreenCTM();
      if(!screen)return;
      pt.x=e.clientX;pt.y=e.clientY;
      const p=pt.matrixTransform(screen.inverse());
      aim=state.tap=[p.x/3.6,p.y/3.6];draw();
    };
    if(lost){
      hit.append(cursor);
      if(document.activeElement!==svg||!svg.matches(":focus-visible"))cursor.replaceChildren();
    }else{
      const button=(k,shape,attrs)=>{
        const label=find?symbols[k]:item[k][0];
        const target=s(shape,{...attrs,role:"button","aria-label":label,"data-point":k,tabindex:"0",cursor:"pointer"},hit);
        target.onclick=()=>pick(k);
        target.onkeydown=e=>{
          if(!["Enter"," "].includes(e.key))return;
          e.preventDefault();pick(k);svg.querySelector('[data-point="'+k+'"]')?.focus({preventScroll:true});
        };
      };
      if(find){
        const stroke={stroke:"transparent","stroke-width":15,fill:"none","pointer-events":"stroke"};
        button("hwy","path",{d:"M0 223.2L360 144",...stroke});
        button("river","path",{d:Array.from({length:51},(_,j)=>(j?"L":"M")+7.2*j+" "+3.6*riverY(j*2)).join(""),...stroke});
        button("town","circle",{cx:97,cy:133,r:17,fill:"transparent"});
        button("iso","path",{d:"M28.8 0L7.2 288",...stroke});
        button("rail","path",{d:"M72 0L201.6 288",...stroke});
        for(const [k,cx,cy,r] of [...art.rings,["vor",...xy(VOR),30]]){
          const ring=s("circle",{cx,cy,r,...stroke,cursor:"pointer"},hit);
          ring.onclick=()=>pick(k);
        }
      }
      for(const {k,x,y} of art.targets){
        if(div&&!AP[k])continue;
        const r=div?24:k==="rst"?25:k==="vor"?21:k==="twr"?19:17;
        button(k,"circle",{cx:x,cy:y,r,fill:"transparent"});
      }
    }
    let note;
    if(find){
      F.caption(`Find it ${fi+1}/${FIND.length}`,`First-try score ${score}`);
      if(found){
        const [name,,s]=item[found];
        note=`<strong>${reveal?"Look for":"Yes"} · ${name}</strong> ${s||features[found][3]}`;
        if(FIND[fi]==="pine")note+=(found==="pine"?" Cedar Flat":" Pine Bluff")+" also fits.";
        if(found.startsWith("mef"))note+=" Plan your own clearance above terrain and obstacles.";
      }else note=miss&&miss!=="none"?`You selected ${item[miss][0]}. Look for ${wanted}.`:"Choose a symbol or line on the chart. Use Show me to see the answer.";
    }else if(div){
      F.caption(`Divert ${di+1}/${DIV.length}`,route?`${bearing(route.mc)} mag · ${route.nm.toFixed(1)} NM`:"Choose an airport");
      note=di===1?"Prepare for power loss. Use your airplane’s emergency procedure and plan for the closest suitable landing area.":"Check weather, terrain, traffic, airspace and fuel before turning. The dashed line is your original route.";
      if(route){
        const {tag,reason,alerts,nm,tc,mins,fuel}=route;
        note=`<strong>${tag} · ${item[dest][0]}.</strong> ${reason}</p><p>${bearing(tc)} true. Subtract 6° east for magnetic course. `+
          (di===1?"Keep flying the airplane. Don’t count on cruise speed or delay the landing for more calculations.":
          `At ${GS} kt groundspeed and ${GPH} gal/h, allow about ${Math.round(mins)} minutes and ${fuel.toFixed(1)} gal for ${nm.toFixed(1)} NM, plus maneuvering and reserve fuel. Check actual wind and performance.`)+
          (alerts.length?"</p><p>"+alerts.join(" "):"");
      }
    }else{
      F.caption(`Lost ${li+1}/${fixes.length}`,error===null?(show?"Position shown":"Mark your position"):`${match?"Found":"Off"} · ${error.toFixed(1)} NM`);
      note=locate?`The green dot is the fix. A centered ${fix.radial} FROM on the identified Stone VORTAC confirms the radial. Chart distance from the station is about ${Math.round(fix.range)} NM. Check the ground first, then compare with the radio indication.`:
        error!==null?"The gold cross marks your estimate. Compare two features and use the VORTAC as a cross-check. Try again.":"Match two features. Mark the spot where you think you are. The VORTAC button gives you the centered FROM indication.";
    }
    F.explain(`<p>${note}</p><p class="assumptions">Fictional practice chart. ${SRC}</p>`);
  }
  draw();
  return F;
}
