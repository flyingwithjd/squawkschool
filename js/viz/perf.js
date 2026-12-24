// Takeoff / landing distance from the C172S POH Sec 5 short-field tables at 2,550 lb (Figures 5-5 and 5-11),
// with linear interpolation and the table notes for wind and grass. Data are facts from the POH; always use your own POH.
import { frame, slider, chips, svg } from "./base.js?v=1b8537ec57";
import { s,h } from "../core/util.js?v=1b8537ec57";
import { aircraft,ridges,hangar,pine } from "./drafting.js?v=1b8537ec57";
import { path,line,box,dot,label,arrow,many,group,ink,dim,blue,green,gold,red,bg } from "./plot.js?v=1b8537ec57";
const TO = [[860, 1465, 925, 1575, 995, 1690, 1070, 1810, 1150, 1945], [940, 1600, 1010, 1720, 1090, 1850, 1170, 1990, 1260, 2135], [1025, 1755, 1110, 1890, 1195, 2035, 1285, 2190, 1380, 2355], [1125, 1925, 1215, 2080, 1310, 2240, 1410, 2420, 1515, 2605], [1235, 2120, 1335, 2295, 1440, 2480, 1550, 2685, 1660, 2880], [1355, 2345, 1465, 2545, 1585, 2755, 1705, 2975, 1825, 3205], [1495, 2605, 1615, 2830, 1745, 3075, 1875, 3320, 2010, 3585], [1645, 2910, 1785, 3170, 1920, 3440, 2065, 3730, 2215, 4045], [1820, 3265, 1970, 3575, 2120, 3880, 2280, 4225, 2450, 4615]];
const LD = [[545, 1290, 565, 1320, 585, 1350, 605, 1380, 625, 1415], [565, 1320, 585, 1350, 605, 1385, 625, 1420, 650, 1450], [585, 1355, 610, 1385, 630, 1420, 650, 1455, 670, 1490], [610, 1385, 630, 1425, 655, 1460, 675, 1495, 695, 1530], [630, 1425, 655, 1460, 675, 1495, 700, 1535, 725, 1570], [655, 1460, 680, 1500, 705, 1535, 725, 1575, 750, 1615], [680, 1500, 705, 1540, 730, 1580, 755, 1620, 780, 1660], [705, 1545, 730, 1585, 760, 1625, 785, 1665, 810, 1705], [735, 1585, 760, 1630, 790, 1670, 815, 1715, 840, 1755]];

const starts={mode:"to",flapsUp:false,pa:3000,t:20,wind:0,grass:false,rwy:3000};
const whole=n=>Math.ceil(n-1e-8);
const feet=n=>whole(n).toLocaleString("en-US")+" ft";
const pct=n=>+(100*n).toFixed(2)+"%";
const windName=n=>n>0?n+" kt head":n<0?-n+" kt tail":"Calm";
const modeName=({mode,flapsUp})=>mode==="to"?"Takeoff":flapsUp?"Landing · flaps up":"Landing · full flaps";

// Keep unrounded intermediate values and show the actual cells the two
// interpolations used. Don't estimate beyond an edge of the example chart.
export function shortField({mode,pa,t,wind,grass,rwy,flapsUp=false}){
  if(![pa,t,wind,rwy].every(Number.isFinite)||pa<0||pa>8000||t<0||t>40||wind< -10||wind>30||!["to","ld"].includes(mode))
    throw new RangeError("Outside the practice chart");
  const table=mode==="to"?TO:LD;
  const cells=[];
  const row=pa/1000,col=t/10;
  let baseRoll=0,baseTotal=0;
  for(let i=Math.floor(row);i<=Math.ceil(row);i++){
    for(let j=Math.floor(col);j<=Math.ceil(col);j++){
      const weight=(1-Math.abs(row-i))*(1-Math.abs(col-j));
      const [roll,total]=table[i].slice(j*2,j*2+2);
      baseRoll+=weight*roll;
      baseTotal+=weight*total;
      cells.push({pa:i*1000,t:j*10,roll,total});
    }
  }
  const factor=1-.1*wind/(wind>0?9:2);
  const rate=grass?(mode==="to" ? .15 : .45):0;
  const extra=baseRoll*factor*rate;
  // Figure 5-11 note 4 applies the allowance to both landing distances.
  const flapFactor=mode==="ld"&&flapsUp?1.35:1;
  const roll=(baseRoll*factor+extra)*flapFactor, total=(baseTotal*factor+extra)*flapFactor;
  return {baseRoll,baseTotal,rate,extra,factor,flapFactor,roll,total,margin:rwy-total,cells};
}

function backdrop(){
  return ridges(140,45)+many(10,i=>pine(14+i*8,131,.45+.07*(i%5)))+
    hangar(257,131,.86)+hangar(289,131,1.14)+
    line(0,132,360,132,"#455873")+box(0,133,360,15,"#182c39","none",0)+
    many(15,i=>line(24*i,147,24*i+5,136,"#2a414f"));
}

// Side view. The airplane flies right in both modes. Show the fabric
// trailing downwind, with no directional cue below 3 kt. AC 150/5345-27F.
function windsock(wind) {
  const speed=Math.abs(wind);
  const x=26, y=98;
  const pole=line(x,131,x,y-2,"#a4bcd4",1.6)+line(x-4,131,x+4,131,dim,2);
  const direction=Math.sign(wind);
  const extension=speed<3?0:Math.min(1,speed/15);
  const cloth=path("M2 -4.4L23 -2V2L2 4.4Z","#fcad62",.8,"#ee7d38")+
    path("M6 -3.9L10 -3.5V3.5L6 3.9Z M14 -3L18 -2.55V2.55L14 3Z","none",0,ink)+
    path("M2 -4.4Q-1 0 2 4.4Q5 0 2 -4.4Z",ink,.65,"#8f4018");
  const angle=90+direction*90*extension;
  return pole+`<g class="wind-cone">${group(cloth,x,y,angle)}</g>`;
}

function runwayEnd(x,take,short){
  const color=short?red:ink;
  const lineEnd=line(x,129,x,151,color,2);
  if(!take)return lineEnd+box(x-6,123,12,6,"#612e30",red,1)+
    line(x-4,126,x+4,126,ink,1.4);
  // Mark the example obstacle, not a clearance prediction beyond the
  // handbook's 50 ft point. Its top is exactly on the 50 ft reference.
  return `<g class="field-obstacle">${group(pine(-7,0,1.48,"#568a8d","#142d36")+
    pine(5,0,2,"#619790","#13303c")+
    `<g transform="scale(.68 1)">${pine(0,0,62/19,short?"#cf8468":"#73b3a9","#163346")}</g>`+
    line(-6,-62,6,-62,color,1.6),x,132)}</g>`+lineEnd;
}

function profile({mode,wind,rwy,grass,flapsUp},{roll,total,margin},held){
  const take=mode==="to",zero=40,top=70,y=132;
  const scale=Math.max(total,held?.total||0)>5000?8000:5000;
  const x=ft=>zero+280*ft/scale;
  const end=x(total),limit=x(rwy),a=take?zero:x(total-roll),b=take?x(roll):end;
  const marker=take?end:zero;
  // Rotate the profile about the main tire at the 50 ft reference point.
  const span=take?66:60, plane=aircraft(-.139*span,-.15*span,span);
  const color=margin<0?red:blue;
  const ruler=scale===5000?5:4;
  const arrowHalf=wind?(12+Math.min(30,Math.abs(wind))*.97)*Math.sign(wind):0;
  const track=take?`M${b} ${y}Q${b+(end-b)*.2} ${y} ${end} ${top}`:
    `M${zero} ${top}Q${a-(a-zero)*.27} ${y} ${a} ${y}`;
  return label(13,23,take?"TAKEOFF":flapsUp?"FLAPS UP":"LANDING",ink,"start",14)+
    label(347,23,windName(wind),gold,"end",14)+
    (wind?arrow(180+arrowHalf,18,180-arrowHalf,18,gold,2.4,9):"")+
    windsock(wind)+
    line(zero,top,327,top,"#536f8a",.85,"3 5")+
    line(marker,top,marker,y,dim,1,"3 5")+
    box(zero,y+1,limit-zero,12,grass?"#285143":"#394c62",grass?green:"#98acc1",0)+
    (grass?many(Math.floor((limit-zero)/9),i=>path(`M${zero+3+i*9} 137l2 4 2 -4`,"#8bc4a1",1)):
      line(zero+3,y+8,limit-3,y+8,ink,1.3,"8 6"))+
    runwayEnd(limit,take,margin<0)+
    path(track,bg,4.5)+path(track,blue,2.5)+
    (a<limit?line(a,y,Math.min(b,limit),y,gold,5):"")+
    (b>limit?line(Math.max(a,limit),y,b,y,red,4,"5 3"):"")+
    dot(a,y,3.4,a>limit?red:gold)+dot(b,y,3.4,b>limit?red:gold)+
    (end>limit?line(limit,y+12,end,y+12,red,3,"4 3"):"")+
    dot(marker,top,2.8,blue)+group(plane,marker,top,take?-9:2)+
    label(marker+(marker>180?-42:42),top-7,take?"50 ft":flapsUp?"50 ft · 70 KIAS":"50 ft · 61 KIAS",blue,marker>180?"end":"start",14)+
    line(zero,160,end,160,color,2)+
    path(`M${zero} 155v10M${end} 155v10`,color,1.5)+
    (held?path(`M${x(held.total)} 151v20`,"#ebf1ff",2,"none","2 3"):"")+
    many(ruler+1,i=>{
      const ft=scale*i/ruler;
      return line(x(ft),169,x(ft),174,dim)+label(x(ft),190,ft?ft/1000+"k":"0 ft",dim,"middle",14);
    });
}

function explain(st,c){
  const extra=c.rate?` Add ${pct(c.rate)} of the wind-adjusted ground roll (${feet(c.extra)}) to each distance for dry grass.`:"";
  const wind=st.wind?`${st.wind>0?"Subtract":"Add"} ${pct(Math.abs(c.factor-1))} for ${windName(st.wind)}wind.`:"Calm wind leaves both distances unchanged.";
  const rows=c.cells.map(r=>`<tr><td>${feet(r.pa)}</td><td>${r.t} °C</td><td>${feet(r.roll)}</td><td>${feet(r.total)}</td></tr>`).join("");
  const how=c.cells.length===1?"Read both distances from this row.":
    `Interpolate between these cells for ${feet(st.pa)} pressure altitude at ${st.t} °C. That gives ${feet(c.baseRoll)} on the ground and ${feet(c.baseTotal)} total.`;
  const flap=c.flapFactor===1?"":" For flaps up, add 9 KIAS to the 61 KIAS approach speed and increase both distances by 35%.";
  const assume=st.mode==="to"?
    "Figure 5-5. Flaps 10°, full power before brake release, lift off at 51 KIAS, 56 KIAS at 50 feet. Follow the handbook for mixture at higher fields.":
    "Figure 5-11 starts with full flaps, power off, 61 KIAS at 50 feet and maximum braking.";
  return `<p><strong>1 · Calm, paved, level and dry</strong><br>${how}</p>
    <table aria-label="Short-field chart values"><thead><tr><th>PA</th><th>Temp</th><th>Roll</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table>
    <p><strong>2 · Wind, surface and flaps</strong><br>${wind}${extra}${flap} The wind note allows 10% less distance for each 9 knots of headwind. Add 10% for each 2 knots of tailwind, up to 10 knots.</p>
    <p><strong>3 · Compare the total</strong><br>${feet(st.rwy)} available − ${feet(c.total)} required = ${feet(st.rwy-whole(c.total))}. Assume a 50-foot obstacle at the departure end for takeoff or a 50-foot threshold crossing on landing. No safety allowance is included. Required distances display rounded up to the foot. Calculations use unrounded values.</p>
    <p class="pf-source">Cessna 172S Nav III · 2,550 lb · Short field · ${assume} Distances are scaled. The profile and height are schematic. Practice only. Use your airplane’s current handbook, procedures and a suitable margin.</p>`;
}

export function mount(host,{draft={},initial={}}={}){
  const {runways,...settings}=initial;
  const baseline={...starts,...settings,...runways?.[0]};
  const state=draft.field??={...baseline};
  const F=frame(host,{cls:"capin field-distance",heading:true,corners:{tl:"Short field · 2,550 lb",tr:"172S"}});
  F.stage.style.aspectRatio="360/202";
  const art=svg(F.stage,"0 0 360 202");
  s("g",{},art).innerHTML=backdrop();
  const live=s("g",{},art);
  const stats=h("div",{class:"viz-key pf-stats"});
  const meters=["Ground roll","Total · 50 ft","Margin"].map((k,i)=>{
    const el=h("b");
    stats.append(h("div",{class:"pf-v"+i},h("span",{},k),el));
    return el;
  });
  F.stage.after(stats);
  const controls=h("div",{class:"pf-actions"});
  const save=h("button",{type:"button",class:"chip pf-save"});
  const reset=h("button",{type:"button",class:"chip"},"Reset");
  const compare=h("div",{class:"pf-compare",role:"status"});
  const note=h("div",{class:"pf-note"});
  const math=h("div",{class:"pf-math"});
  const detail=h("details",{class:"pf-detail"},h("summary",{},"Chart and calculation"),math);
  detail.open=!!state.open;
  detail.ontoggle=()=>{state.open=detail.open; if(state.open) math.innerHTML=explain(state,shortField(state));};
  controls.append(save,reset);
  // Keep field conditions fixed while comparing the available runway and
  // wind together. The student can still change any one slider independently.
  const options=runways&&chips(F.ctrl,runways.map(({rwy,wind},i)=>[String(i),
    feet(rwy)+" · "+windName(wind)]),"0",i=>{
      Object.assign(state,runways[i]);
      for(const [key,control] of ranges)if(key in runways[i])control.set(state[key],false);
      update();
    },{label:"Compare runways"});
  const modes=chips(F.ctrl,[["to","Takeoff"],["ld","Landing"]],state.mode,v=>{state.mode=v;update();},{label:"Mode"});
  const surfaces=chips(F.ctrl,[["paved","Paved, dry"],["grass","Dry grass"]],state.grass?"grass":"paved",v=>{state.grass=v==="grass";update();},{label:"Surface"});
  const flaps=chips(F.ctrl,[["full","Full flaps"],["up","Flaps up"]],state.flapsUp?"up":"full",v=>{state.flapsUp=v==="up";update();},{label:"Landing configuration"});
  const ranges=[];
  const input=(key,label,min,max,step,fmt)=>ranges.push([key,slider(F.ctrl,{label,min,max,step,value:state[key],fmt,oninput(v){state[key]=v;update();}})]);
  input("pa","Pressure altitude",0,8000,100,feet);
  input("t","Temperature",0,40,1,v=>v+" °C");
  input("wind","Head / tail",-10,30,1,windName);
  input("rwy","Runway available",1500,5000,50,feet);
  F.ctrl.append(controls);
  F.explainEl.style.display="";
  F.explainEl.append(compare,note,detail);
  function update(){
    if(options)options.set(runways.findIndex(r=>state.wind===r.wind&&state.rwy===r.rwy));
    const c=shortField(state),held=draft.held;
    live.innerHTML=profile(state,c,held);
    const {roll,total,margin}=c;
    flaps.el.hidden=state.mode!=="ld";
    const name=modeName(state);
    meters.forEach((v,i)=>v.textContent=feet([roll,total,state.rwy-whole(total)][i]));
    stats.classList.toggle("pf-short",margin<0);
    art.setAttribute("aria-label",`${name}. ${windName(state.wind)}${state.wind?"wind":""}. ${state.mode==="to"?"50 ft obstacle at the runway end.":"50 ft at the threshold."} ${feet(roll)} ground roll. ${feet(total)} total over 50 feet. ${feet(state.rwy)} available. ${feet(state.rwy-whole(total))} margin.`);
    save.textContent=held?"Clear comparison":"Hold this case";
    compare.hidden=!held;
    if(held){
      const change=whole(total)-whole(held.total);
      compare.replaceChildren(h("strong",{},change?feet(Math.abs(change))+(change>0?" farther":" shorter"):"Same total")," · Held "+held.name+" · "+feet(held.total));
    }
    note.textContent=(margin<0?(roll>state.rwy?"Even the ground roll exceeds the runway.":"The roll fits. The full 50-foot distance exceeds the runway.")+
      " Short by "+feet(-margin)+".":margin<1?"Less than a foot to spare.":"The 50-foot calculation leaves "+feet(Math.floor(margin+1e-8))+".")+" No safety allowance included.";
    if(detail.open)math.innerHTML=explain(state,c);
  }
  save.onclick=()=>{
    draft.held=draft.held?null:{total:shortField(state).total,
      name:[modeName(state),feet(state.pa)+" PA",state.t+" °C",windName(state.wind),state.grass?"grass":"paved"].join(" · ")};
    update();
  };
  reset.onclick=()=>{
    Object.assign(state,baseline);
    draft.held=null;
    modes.set(state.mode);
    surfaces.set(state.grass?"grass":"paved");
    flaps.set(state.flapsUp?"up":"full");
    for(const [key,control] of ranges)control.set(state[key],false);
    update();
  };
  update();
  return {destroy(){F.destroy();}};
}
