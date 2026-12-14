// Small, report-specific sketches. Heights come from the practice tokens.
// A surface report supplies cloud bases, not the vertical depth of clouds.
import { s } from "../core/util.js?v=48b0a45472";
const ink="#ebf4fc", blue="#a7c6e6", accent="#ffb348", muted="#49637d";
const aircraft=new URL("../../assets/skyhawk-side.png",import.meta.url).href;
const feet=n=>n.toLocaleString("en-US");
const selectedColor=active=>active?accent:blue;

export function weatherStrip(host){
  const svg=s("svg",{role:"img"},host);
  let state,lastWidth=0;
  function show(kind,tokens,index,challenge){
    state={kind,tokens,index,challenge};
    redraw();
  }
  function redraw(){
    const w=host.clientWidth;
    if(!state||w<1)return;
    const {kind,tokens,index,challenge}=state;
    const t=tokens[index]||"";
    lastWidth=w;
    const H=kind==="pirep"?213:178;
    svg.replaceChildren();
    svg.setAttribute("viewBox",`0 0 ${w} ${H}`);
    svg.style.height=H+"px";
    const g=s("g",{},svg);
    function label(x,y,value,color=blue,anchor="start",size=12){
      s("text",{x,y,"text-anchor":anchor,fill:color,"font-family":"var(--mono)","font-weight":500,"font-size":size},g).textContent=value;
    }
    const path=(d,stroke=muted,width=1,dash="")=>s("path",{d,fill:"none",stroke,"stroke-width":width,
      "stroke-linecap":"round","stroke-linejoin":"round","stroke-dasharray":dash},g);
    const block=(x,y,width,height,color,on=false)=>s("rect",{x,y,width,height,rx:3,fill:color,
      "fill-opacity":on ? .22 : .1,"stroke-width":on?1.9:1,stroke:color},g);
    function layer(x,y,right,portions,color){
      // Eighths are schematic examples of the indicated coverage.
      const unit=(right-x)/8;
      for(let i=0;i<8;i++){
        const filled=i<portions;
        const k=([1,4,6,3,7,2,0,5][i])*unit+x;
        const el=block(k,y-7,unit-3,11,color,filled);
        if(!filled){el.setAttribute("stroke",muted);el.setAttribute("stroke-dasharray","2 3");}
      }
    }
    if(kind==="metar"||kind==="metar2"){
      const layers=tokens.filter(x=>/^(BKN|SCT|OVC)\d{3}$/.test(x));
      const [low,high]=layers, alt=x=>Number(x.slice(3))*100;
      const ceiling=layers.find(x=>!x.startsWith("SCT"));
      const base=151,Y=x=>base-(base-53)*alt(x)/alt(high);
      svg.setAttribute("aria-label",`Cloud bases ${feet(alt(low))} and ${feet(alt(high))} feet above ground. Ceiling ${feet(alt(ceiling))} feet.`);
      label(11,18,"CLOUD BASES");label(w-11,18,"FT AGL",blue,"end");
      if(challenge)svg.setAttribute("aria-label","Heights of both cloud layers in feet above the field.");
      for(const x of layers){
        const on=!challenge&&x===(layers.includes(t)?t:ceiling), y=Y(x);
        const color=selectedColor(on);
        const code=x.slice(0,3);
        const name=code==="OVC"?"Overcast":code==="SCT"?"Scattered":"Broken";
        label(12,y-11,!challenge&&x===ceiling?name+" · ceiling":name,color);
        layer(12,y,w-56,{SCT:3,BKN:6,OVC:8}[code],color);
        label(w-10,y+3,feet(alt(x)),color,"end");
      }
      // Runway in perspective at ground level.
      path(`M12 ${base}H${w-12}`,muted,1.3);
      const mid=w*.5;
      path(`M${mid-9} ${base}l-38 27M${mid+9} ${base}l38 27`,blue,1.4);
      path(`M${mid} ${base}v29`,ink,1.7,"5 4");
      for(let n=0;n<4;n++){
        const f=n*n/12;
        for(const sign of [1,-1])s("circle",{cx:mid+sign*(11+40*f),cy:base+26*f,r:1+f,fill:accent},g);
      }
      label(12,base+17,"Field",blue);
    }else if(kind==="taf"){
      // Prevailing intervals and changes in this 24-hour sample. Put short
      // events on their own row, all aligned to the same UTC scale.
      const x=h=>17+(w-34)*h/24;
      const tempo=tokens.indexOf("TEMPO"), prob=tokens.indexOf("PROB30");
      const fm1=tokens.indexOf("FM111500"), fm2=tokens.indexOf("FM120000");
      svg.setAttribute("aria-label","UTC. Forecast starts day 11 at 12Z. Prevailing changes at 15Z and midnight. Temporary window through 14Z and a probability window on day 12 from 02Z to 05Z.");
      label(15,18,"DAY 11");label(w-16,18,"DAY 12 · UTC",blue,"end");
      for(const h of [0,3,6,12,18,24]){
        const tick=String((h+12)%24).padStart(2,"0")+"Z";
        label(x(h),40,tick,h===12?ink:blue,"middle",11);
        path(`M${x(h)} 46V88M${x(h)} 111V150`,h===12?blue:muted,1,h===12?"":"2 5");
      }
      function bar(a,b,y,name,on){
        const color=selectedColor(on);
        block(x(a)+1,y,x(b)-x(a)-2,26,color,on);
        if(name)label((x(a)+x(b))/2,y+17,name,color,"middle",11);
      }
      bar(0,3,57,"1",index>=4&&index<tempo);
      bar(3,12,57,"2 · FM",index>=fm1&&index<fm2);
      bar(12,24,57,"3 · FM",index>=fm2&&index<prob);
      label(x(0),102,"Prevailing conditions",ink);
      const a=index>=tempo&&index<fm1,b=index>=prob;
      bar(0,2,116,"",a);bar(14,17,116,"",b);
      label(x(0),163,"TEMPO",selectedColor(a));
      label(x(14),163,"PROB30",selectedColor(b));
    }else if(kind==="pirep"){
      const sky=t.startsWith("/SK"),ride=t.startsWith("/TB");
      const x=w-20;
      svg.setAttribute("aria-label","Altitude in feet MSL. Aircraft at 6,500. Broken layer 3,500 to 5,500. Light to moderate turbulence from 4,000 to 6,000.");
      label(12,18,"PILOT REPORT");label(x,18,"FT MSL",blue,"end");
      const y=h=>187-(h-3500)*.041;
      const Y=y(6500);
      const color=selectedColor(!t||t.startsWith("/FL")||t.startsWith("/TP"));
      for(const alt of [3500,5500,6500]){
        path(`M12 ${y(alt)}H${x-41}`,muted,1,"4 4");
        label(x,y(alt)+4,feet(alt),alt===6500?color:selectedColor(sky),"end");
      }
      block(13,y(5500),w*.39,y(3500)-y(5500),selectedColor(sky),sky);
      for(let i=0;i<4;i++){
        path(`M17 ${y(5500)+7+i*6}h${w*.39-8}`,muted,.9,"3 4");
      }
      label(20,y(4500)+7,"Broken",selectedColor(sky));
      layer(18,y(3500)-14,w*.39+10,6,selectedColor(sky));
      const X=w*.5;
      path(`M${X} ${y(6000)}H${X-5}V${y(4000)}h5`,selectedColor(ride),1.8);
      label(X+3,y(6000)+10,"6,000",selectedColor(ride),"start",11);
      label(X+3,y(4000),"4,000",selectedColor(ride),"start",11);
      label(X+3,y(4800),"LGT–MOD",selectedColor(ride),"start",11);
      s("image",{href:aircraft,x:15,y:Y-32,width:104,height:52},g);
      path(`M117 ${Y}H${x-43}`,color,1.4);
    }else{
      // Only the forecast groups shown in EX.fb have a directional arrow.
      const tok=/^\d{4}(?:-\d{2}|\d{2})?$/.test(t)&&!t.endsWith("000")?t:tokens.indexOf("AMA")<=index&&index<=tokens.indexOf("2714")?"2714":"2321-04";
      const wind=windGroup(tok);
      const {direction,knots}=wind;
      const cx=Math.min(w*.31,97), cy=98, radius=Math.min(w*.21,56);
      label(12,18,"WIND FROM");label(w-14,18,"TRUE",blue,"end");
      svg.setAttribute("aria-label",wind.variable?"Light and variable.":`Wind from ${direction} degrees true at ${knots} knots.`);
      s("circle",{cx,cy,r:radius,stroke:muted,fill:"none"},g);
      for(let n=0;n<36;n++){
        const r=n%9===0?9:n%3===0?6:3;
        path(`M${cx} ${cy-radius}v${r}`,blue,n%9===0?1.6:.85).setAttribute("transform",`rotate(${n*10} ${cx} ${cy})`);
      }
      label(cx,cy-radius-7,"N",ink,"middle",11);
      label(cx+radius+10,cy+4,"E",ink,"middle",11);
      label(cx,cy+radius+16,"S",ink,"middle",11);
      label(cx-radius-10,cy+4,"W",ink,"middle",11);
      if(!wind.variable){
        const arrow=s("g",{transform:`translate(${cx} ${cy}) rotate(${direction})`},g);
        s("path",{d:`M0 ${-radius+4}V${radius-9}m-6 -12 6 12 6 -12`,fill:"none",stroke:accent,"stroke-width":2.3,"stroke-linecap":"round","stroke-linejoin":"round"},arrow);
        s("circle",{cx:0,cy:-radius+4,r:4,fill:accent},arrow);
      }
      const x=cx+radius+27;
      label(x,73,challenge?"Forecast":tok,blue);
      label(x,101,wind.variable?"Variable":direction+"°",accent,"start",w<300?16:20);
      label(x,125,wind.variable?"< 5 kt":knots+" kt",ink);
      if(wind.temp!=null)label(x,148,wind.temp+" °C",ink);
    }
  }
  const ro=new ResizeObserver(()=>{if(host.clientWidth!==lastWidth)redraw()});
  ro.observe(host);
  return {show,destroy:()=>ro.disconnect()};
}

export function windGroup(code){
  const direction=+code.slice(0,2), fast=direction>36, tail=code.slice(4);
  return {direction:code.startsWith("9900")?null:(direction-(fast?50:0))*10,
    variable:code.startsWith("9900"),knots:code.startsWith("9900")?null:+code.slice(2,4)+(fast?100:0),
    temp:tail?(tail.match(/^[+-]/)?Number(tail):-Number(tail)):null};
}
