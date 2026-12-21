// Small, report-specific sketches. Heights come from the practice tokens.
// A surface report supplies cloud bases, not the vertical depth of clouds.
import { s } from "../core/util.js?v=c7741bf882";
import {many,group,line,dot,path as stroke,box,poly} from "./plot.js?v=c7741bf882";
import {aircraft,compass,halo,ridges,pine,hangar,bearing} from "./drafting.js?v=c7741bf882";
const ink="#ebf4fc", blue="#a7c6e6", accent="#ffbf59", muted="#49637d";
const feet=n=>n.toLocaleString("en-US");
const selectedColor=active=>active?accent:blue;

// Draw eight sky sectors in plan order. The amount through each higher
// level includes the sectors already obscured. Positions are illustrative.
function cloudStrip(x,y,right,code,color) {
  const width=(right-x)/8, count={SCT:3,BKN:6,OVC:8}[code];
  return many(8,i=>{
    const X=x+width*i, filled=[6,1,4,0,2,7,3,5][i]<count;
    const tick=line(X,y+1,X+width-2,y+1,filled?color:muted,filled?1.5:1,filled?"":"3 3");
    if(!filled)return tick;
    const h=code==="OVC"?9:11+Math.cos(i*3.7)*2;
    const widthHere=code==="OVC"?width+.5:width-1;
    const outline=code==="OVC"?"M0 0V-6L20 -8L35 -7L59 -10L87 -9L100 -6V0Z":
      "M0 0Q1 -5 18 -5Q28 -9 42 -8C56 -12 74 -10 78 -6Q98 -6 100 0Z";
    return tick+`<g transform="translate(${X} ${y}) scale(${widthHere/100} ${h/10})">`+
      `<path d="${outline}" fill="${color}" fill-opacity=".23" stroke="${color}" stroke-width=".85" vector-effect="non-scaling-stroke"/>`+
      stroke("M14 -2L28 -5L41 -3L65 -6L89 -2Z","none",0,color+"40")+"</g>";
  });
}
function field(w,y){
  const x=w/2;
  return `<g transform="translate(0 ${y}) scale(${w/360} 1)">${ridges(0,16)}</g>`+
    many(4,i=>pine(12+9*i,y,.38+.26*Math.sin(i*2.4)**2))+
    hangar(w-48,y,.84)+pine(w-12,y,.6)+
    stroke(`M0 ${y}H${w}v32H0Z`,"none",0,"#152638")+
    group(stroke("M-54 32L-9 0H9L54 32Z","#7996b2",1.2,"#101b2b")+
      many(4,i=>line(0,1+i*i*2.2,0,2+i*i*2.2+i,ink,.85+i*.45))+
      many(5,i=>[-1,1].map(side=>halo(side*(12+i*i*2.55),i*i*1.83,3+.95*i,i?accent:"#8feab9")).join("")),x,y);
}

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
    const forecast=kind==="fb";
    const wind=!challenge&&kind.startsWith("metar")&&/^(?:\d{5}(?:G\d+)?KT|\d{3}V\d{3})$/.test(t);
    const H=kind==="pirep"?213:kind.startsWith("metar")?208:184;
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
    function paint(markup) { s("g",{},g).innerHTML=markup; }
    // Show the data attached to a tap. In Find it, never plot the target
    // before the student has identified it, even in the accessible name.
    if(forecast||wind){
      // Each station is followed by its level and code. Keep those three
      // selections together, including the two special coding examples.
      const end=index>0?3*Math.ceil(index/3):tokens.indexOf("2321-04");
      const tok=forecast?tokens[end]:tokens.find(x=>/^\d{5}(?:G\d+)?KT$/.test(x));
      const range=tokens.find(x=>/^\d{3}V\d{3}$/.test(x));
      const gust=+(tok.match(/G(\d+)KT/)?.[1]||0);
      const {direction,knots,variable,temp}=forecast?windGroup(tok):{direction:+tok.slice(0,3),knots:+tok.slice(3,5)};
      const cx=Math.min(w*.31,106), cy=H*.54, radius=Math.min(w*.206,58);
      label(12,18,"WIND FROM");label(w-14,18,"TRUE",blue,"end");
      const masked=challenge&&(!forecast||tok!==t);
      svg.setAttribute("aria-label",masked?"Compass referenced to true north. Select a code to check the wind.":variable?"Light and variable.":`Wind from ${direction} degrees true at ${knots} knots.${range?" Direction varies from 190 to 270 degrees.":gust?" Gusts to "+gust+" knots.":""}`);
      paint(compass(cx,cy,radius)+stroke(`M${cx} ${cy-radius+15}V${cy+radius-15}M${cx-radius+15} ${cy}H${cx+radius-15}`,"#243b52",1));
      label(cx,cy-radius-6,"N",ink,"middle",11);
      label(cx+radius+10,cy+4,"E",ink,"middle",11);
      label(cx,cy+radius+15,"S",ink,"middle",11);
      label(cx-radius-10,cy+4,"W",ink,"middle",11);
      if(!masked&&!variable){
        if(range) {
          const [from,to]=range.split("V").map(Number);
          const pts=Array.from({length:17},(_,i)=>bearing(cx,cy,from+(to-from)*i/16,radius-8));
          paint(stroke(poly(pts)+`L${cx} ${cy}Z`,"#77caea",1,"#76c9e833"));
        }
        paint(group(stroke(`M0 ${-radius+5}V${radius-6}`,accent,2.2)+
          dot(0,-radius+5,4.5,accent,"#142130",1.35)+
          stroke(`M0 ${radius-6}l-6 -12 6 3 6 -3Z`,accent,1,accent),cx,cy,direction));
      }
      const x=cx+radius+24;
      if(masked){label(x,cy-4,"Choose a");label(x,cy+14,"group");return}
      label(x,cy-30,tok,blue);
      label(x,cy,variable?"Variable":direction+"°",accent,"start",w<300?16:20);
      label(x,cy+23,variable?"< 5 kt":knots+" kt",ink);
      if(range||gust||temp!=null)label(x,cy+44,range?range.replace("V","°–")+"°":gust?"Gust "+gust+" kt":temp+" °C",range?"#87d7ef":ink);
    }else if(kind==="metar"||kind==="metar2"){
      const layers=tokens.filter(x=>/^(BKN|SCT|OVC)\d{3}$/.test(x));
      const [low,high]=layers, alt=x=>Number(x.slice(3))*100;
      const ceiling=layers.find(x=>!x.startsWith("SCT"));
      const base=176,Y=x=>base-(base-63)*alt(x)/alt(high);
      svg.setAttribute("aria-label",`Cloud bases ${feet(alt(low))} and ${feet(alt(high))} feet above ground. Ceiling ${feet(alt(ceiling))} feet.`);
      label(11,18,"CLOUD BASES");label(w-11,18,"FT AGL",blue,"end");
      if(challenge)svg.setAttribute("aria-label","Heights of both cloud layers in feet above the field.");
      paint(field(w,base));
      for(const x of layers){
        const on=!challenge&&x===(layers.includes(t)?t:ceiling), y=Y(x);
        const color=selectedColor(on);
        const code=x.slice(0,3);
        const name=code==="OVC"?"Overcast":code==="SCT"?"Scattered":"Broken";
        label(12,y-19,!challenge&&x===ceiling?name+" · ceiling":name,color);
        paint(cloudStrip(12,y,w-57,code,color));
        label(w-10,y+4,feet(alt(x)),color,"end");
      }
      label(12,base+22,"Field",blue);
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
      const a=index>=tempo&&index<fm1,b=index>=prob;
      // The shorter window only changes the elements it names.
      bar(0,3,57,"1",index>=4&&index<fm1);
      bar(3,12,57,"2 · FM",index>=fm1&&index<fm2);
      bar(12,24,57,"3 · FM",index>=fm2);
      label(x(0),102,"Prevailing conditions",ink);
      bar(0,2,116,"",a);bar(14,17,116,"",b);
      label(x(0),163,"TEMPO",selectedColor(a));
      label(x(14),163,"PROB30",selectedColor(b));
    }else if(kind==="pirep"){
      const sky=t.startsWith("/SK"),ride=t.startsWith("/TB");
      const x=w-20;
      svg.setAttribute("aria-label","Altitude in feet MSL. Reported encounter at 6,500. Broken layer 3,500 to 5,500. Light to moderate turbulence from 4,000 to 6,000.");
      label(12,18,"PILOT REPORT");label(x,18,"FT MSL",blue,"end");
      const y=h=>187-(h-3500)*.041;
      const Y=y(6500);
      const color=selectedColor(!t||t.startsWith("/FL")||t.startsWith("/TP"));
      for(const alt of [3500,5500,6500]){
        path(`M12 ${y(alt)}H${x-41}`,muted,1,"4 4");
        label(x,y(alt)+4,feet(alt),alt===6500?color:selectedColor(sky),"end");
      }
      const edge=w*.4, cover=selectedColor(sky);
      // Pilot observations include both base and top, unlike a METAR.
      paint(box(13,y(5500),edge,y(3500)-y(5500),"#243b51",cover,3)+
        cloudStrip(15,y(5500)+13,edge+11,"BKN",cover)+
        many(6,i=>line(18+(i%3)*9,y(5000)+i*8,edge+5-i*2,y(5000)+i*8,"#507394",.75,"3 4")));
      paint(box(16,y(4500)-11,edge-6,22,"#132436"));
      label(13+edge*.5,y(4500)+4,"Broken",cover,"middle");
      const X=w*.5, turbulence=selectedColor(ride);
      path(`M${X} ${y(6000)}H${X-5}V${y(4000)}h5`,turbulence,1.8);
      label(X+3,y(6000)+10,"6,000",turbulence,"start",11);
      label(X+3,y(4000),"4,000",turbulence,"start",11);
      label(X+3,y(4800),"LGT–MOD",turbulence,"start",11);
      const j=Math.min(74,w*.26);
      paint(stroke(`M${X+2} ${y(4800)+14}l${j*.2} 1 ${j*.18} -5 ${j*.12} 9 ${j*.13} -11 ${j*.13} 6 h${j*.21}`,turbulence,1.65));
      paint(aircraft(64,Y-5,105,1));
      path(`M117 ${Y}H${x-43}`,color,1.4);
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
