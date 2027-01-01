// Small, report-specific sketches. Heights come from the practice tokens.
// A surface report supplies cloud bases, not the vertical depth of clouds.
import {mapBackground} from "./map-ink.js?v=026efb1c50";
import {valleyStrip} from "./weather-art.js?v=026efb1c50";
import {windGroup} from "./wind-math.js?v=026efb1c50";
import { s } from "../core/util.js?v=026efb1c50";
import {many,group,line,dot,path as stroke,box,poly} from "./plot.js?v=026efb1c50";
import {aircraft,compass,halo,ridges,pine,hangar,bearing} from "./drafting.js?v=026efb1c50";
const ink="#ebf4fc", blue="#a7c6e6", accent="#ffbf59", muted="#49637d";
const feet=n=>n.toLocaleString("en-US");
const selectedColor=active=>active?accent:blue;

// The five lines in this practice TAF share a single time scale. Each
// short window belongs to the preceding numbered forecast. Hours are
// offsets from 12Z on the 11th, including across midnight.
export function tafPeriods(tokens) {
  const rows=[
    ["10006KT",1,0,3], ["TEMPO",1,0,2],
    ["FM111500",2,3,12], ["FM120000",3,12,24], ["PROB30",3,14,17]
  ];
  const hour=h=>String((12+h)%24).padStart(2,"0");
  return rows.map(([code,n,from,to],i)=>({
    code,n,from,to,change:code==="TEMPO"||code==="PROB30",
    start:tokens.indexOf(code),end:i+1<rows.length?tokens.indexOf(rows[i+1][0]):tokens.length,
    time:`Day ${from>=12?12:11} · ${hour(from)}–${to===12?"24":hour(to)}Z`
  }));
}

// Draw eight sky sectors in plan order. The amount through each higher
// level includes the sectors already obscured. Positions are illustrative.
function cloudStrip(x,y,right,code,color,count={SCT:3,BKN:6,OVC:8}[code]) {
  const width=(right-x)/8;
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
    valleyStrip(x,y,y+32,true,106);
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
    const pilotWind=!challenge&&kind==="pirep"&&t.startsWith("/WV ");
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
    if(forecast||wind||pilotWind){
      // Each station is followed by its level and code. Keep those three
      // selections together, including the two special coding examples.
      const end=index>0?3*Math.ceil(index/3):tokens.indexOf("2321-04");
      const tok=forecast?tokens[end]:pilotWind?t.slice(4):tokens.find(x=>/^\d{5}(?:G\d+)?KT$/.test(x));
      const range=tokens.find(x=>/^\d{3}V\d{3}$/.test(x));
      const gust=+(tok.match(/G(\d+)KT/)?.[1]||0);
      const {direction,knots,variable,temp}=forecast?windGroup(tok):{direction:+tok.slice(0,3),knots:+tok.slice(3,5)};
      const cx=Math.min(w*.31,106), cy=H*.54, radius=Math.min(w*.206,58);
      label(12,18,"WIND FROM");label(w-14,18,pilotWind?"MAGNETIC":"TRUE",blue,"end");
      const masked=challenge&&(!forecast||tok!==t);
      svg.setAttribute("aria-label",masked?"Compass referenced to true north. Select a code to check the wind.":variable?"Light and variable.":`Wind from ${direction} degrees ${pilotWind?"magnetic":"true"} at ${knots} knots.${range?" Direction varies from 190 to 270 degrees.":gust?" Gusts to "+gust+" knots.":""}`);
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
    }else if(kind.startsWith("metar")){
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
        // Two broken groups can still have different cumulative coverage.
        const lowerBroken=x===low&&code==="BKN"&&high.startsWith("BKN");
        paint(cloudStrip(12,y,w-57,code,color,lowerBroken?5:undefined));
        label(w-10,y+4,feet(alt(x)),color,"end");
      }
      label(12,base+22,"Field",blue);
    }else if(kind==="taf"){
      // Prevailing intervals and changes in this 24-hour sample. Put short
      // events on their own row, all aligned to the same UTC scale.
      const x=h=>17+(w-34)*h/24;
      const periods=tafPeriods(tokens);
      const active=!challenge&&periods.find(p=>index>=p.start&&index<p.end);
      const valid=!challenge&&index===3;
      const arrival=!challenge&&!valid&&(!active||active.n===1);
      svg.setAttribute("aria-label",challenge?"A 24-hour terminal forecast. Pick a group to check its time.":
        "UTC. Forecast starts day 11 at 12Z. Prevailing changes at 15Z and midnight. Temporary window until 14Z and a probability window on day 12 from 02Z to 05Z."+
        (arrival?" The 13Z arrival falls in both period 1 and the temporary window.":""));
      label(15,18,"DAY 11");label(w-16,18,"DAY 12 · UTC",blue,"end");
      for(const h of [0,3,6,12,18,24]){
        const tick=String((h+12)%24).padStart(2,"0")+"Z";
        label(x(h),40,tick,h===12?ink:blue,"middle",11);
        path(`M${x(h)} 46V88M${x(h)} 111V150`,h===12?blue:muted,1,h===12?"":"2 5");
      }
      for(const p of periods){
        const on=p===active||!p.change&&(valid||active?.n===p.n);
        const color=selectedColor(on),y=p.change?116:57;
        block(x(p.from)+1,y,x(p.to)-x(p.from)-2,26,color,on);
        if(p.change)label(x(p.from),163,p.code,color);
        else label((x(p.from)+x(p.to))/2,y+17,p.n===1?"1":p.n+" · FM",color,"middle",12);
      }
      if(arrival){
        const eta=x(1);
        paint(line(eta,83,eta,116,accent,2)+dot(eta,83,3,accent)+dot(eta,116,3,accent));
        label(eta+10,104,"13Z arrival",accent,"start",13);
      }else if(valid){
        label(x(0),104,"Full forecast · 24 hours",accent);
      }else if(active?.change){
        const base=periods.find(p=>p.n===active.n&&!p.change);
        label(x(0),104,"Wind stays "+tokens.slice(base.start,base.end).find(t=>t.endsWith("KT")),ink);
      }else label(x(0),104,"Prevailing conditions",ink);
    }else if(kind==="pirep"&&!challenge&&/^\/(OV|TM) /.test(t)){
      // This sample gives a position, not a course or a current aircraft track.
      // Keep the two parts of ABC090020 on the line they actually describe.
      const timed=t.startsWith("/TM");
      const point=tokens.find(x=>x.startsWith("/OV ")).slice(4);
      const id=point.slice(0,3),radial=point.slice(3,6),nm=Number(point.slice(6));
      const when=tokens.find(x=>x.startsWith("/TM ")).slice(4);
      const clock=+when.slice(0,2)*60+Number(when.slice(2));
      const elapsed=17*60+15-clock;
      const left=w*.245,right=w-left,cy=102,r=Math.min(left-9,55);
      const main=selectedColor(!timed),time=selectedColor(timed);
      svg.setAttribute("aria-label",`At ${when} UTC, the observation was ${nm} nautical miles from the ${id} VOR on the ${radial}° radial. ${timed?`At 1715 UTC it would be ${elapsed} minutes old.`:""}`);
      paint(`<g opacity=".45" transform="scale(${w/360} 1)">${mapBackground()}</g>`+
        box(0,0,w,29,"#0b1623")+box(0,174,w,39,"#0b1623")+
        compass(left,cy,r,10)+
        stroke(`M${left} ${cy-r+12}V${cy+r-11}M${left-r+11} ${cy}H${left}`,muted,1)+
        line(left,cy,right,cy,main,2.4)+
        group(stroke("M-9 0L-4.5 -8H4.5L9 0 4.5 8H-4.5Z",ink,1.5,"#13273c")+dot(0,0,2.1,ink),left,cy)+
        dot(right,cy,12,"#0c1b2d",main,1.6)+halo(right,cy,21,accent)+
        box(w/2-43,cy-26,86,21,"#091522ec")+box(w/2-25,cy+6,50,20,"#091522ec")+
        box(right-31,cy+17,62,22,"#0a1423f7"));
      label(12,19,"PILOT REPORT");label(w-12,19,when+"Z",time,"end",14);
      label(left,cy-r-5,"N",ink,"middle",11);
      label(left,cy+29,id,ink,"middle",14);
      label(w/2,cy-11,radial+"° radial",main,"middle",12);
      label(w/2,cy+20,nm+" NM",main,"middle",12);
      label(right,cy+32,"Report",ink,"middle",13);
      label(12,198,timed?"At 1715Z":id+" VOR",ink);
      label(w-12,198,timed?elapsed+" min old":point,accent,"end",14);
    }else if(kind==="pirep"){
      // Keep one MSL scale for the flight and both reported layers.
      // The proposed crossing belongs to the lesson, not the reporting pilot.
      const key=challenge?"":t.slice(0,3);
      const crossing=["/TB","/SK","/FL"].includes(key);
      const sky=selectedColor(key==="/SK"),ride=selectedColor(key==="/TB");
      const encounter=selectedColor(["/FL","/TP"].includes(key));
      const detail={
        "/IC":"No icing on this descent","/TA":"Outside air · 8 °C",
        "/WX":"In haze · 5 SM in flight","/TP":"Cessna 172",
        "/RM":"Smooth above 7,000 ft"
      }[key];
      const y=alt=>47+(6500-alt)*.042;
      const right=w-58,mid=(right+12)/2;
      svg.setAttribute("aria-label","Initial encounter at 6,500 ft MSL. Broken layer from 3,500 to 5,500. Light to moderate turbulence from 4,000 to 6,000."+
        (crossing?" The proposed 5,000 ft crossing is within both altitude ranges.":detail?" "+detail+".":""));
      label(12,18,"PILOT REPORT");label(w-12,18,"FT MSL",blue,"end");
      paint(aircraft(60,42,98,1));
      path(`M111 47H${right}`,encounter,1.4);
      if(key==="/FL")label(113,40,t,encounter);
      for(const ft of [6500,6000,5500,5000,4000,3500]){
        if(ft===5000&&!crossing)continue;
        const color=ft===6500?encounter:ft===5000?ink:ft%1000?sky:ride;
        label(w-12,y(ft)+4,feet(ft),color,"end");
        if(ft!==5000&&ft!==6500)path(`M12 ${y(ft)}H${right}`,muted,.92,"3 4");
      }
      block(12,y(5500),mid-16,y(3500)-y(5500),sky,key==="/SK");
      block(mid+4,y(6000),right-mid-4,y(4000)-y(6000),ride,key==="/TB");
      paint(cloudStrip(14,y(5500)+15,mid-6,"BKN",sky));
      label((mid+right)/2,y(6000)+21,"LGT–MOD",ride,"middle");
      label((mid+12)/2,144,"Broken",sky,"middle");
      const x=(mid+right)/2;
      path(`M${x-28} 134l9 -1 8 -5 6 10 7 -12 6 7h19`,ride,1.8);
      if(crossing){
        paint(line(12,y(5000),right,y(5000),ink,1.8,"6 3")+dot(mid,y(5000),4.1,ink,"#0a1727",1.5));
        paint(box(9,182,w-18,25,"#152338","#637f9a"));
        label(w/2,199,"Your plan · 5,000 ft",ink,"middle",13);
      }else{
        label(w/2,199,detail||"Compare the two layers",detail?accent:blue,"middle",13);
      }
    }
  }
  const ro=new ResizeObserver(()=>{if(host.clientWidth!==lastWidth)redraw()});
  ro.observe(host);
  return {show,destroy:()=>ro.disconnect()};
}
