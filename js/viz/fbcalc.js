// Four illustrative forecast levels. Compute wind and time in one reference
// frame, with no legal cruise-altitude recommendation implied by a row.
import {slider,row} from "./base.js?v=026efb1c50";
import {pxScene,T,L,C,P,R,planeTop,INK,GRAY} from "./kit.js?v=026efb1c50";
import {bearing,windGroup,windTriangle} from "./wind-math.js?v=026efb1c50";
import {h} from "../core/util.js?v=026efb1c50";

const levels=[[12000,"2742-03"],[9000,"2728+03"],[6000,"2615+09"],[3000,"9900"]];
const fmt=n=>n.toLocaleString("en-US");
const amber="#ffcc61",cyan="#8edaff";
export function compareLevels(course,tas){
  return levels.map(([alt,code])=>{
    const wind=windGroup(code);
    const flight=windTriangle(course,wind.direction??0,wind.knots??0,tas);
    return {alt,code,wind,...flight,minutes:3600/flight.gs};
  });
}

function component(r){
  if(r.wind.variable) return "No wind";
  if(Math.abs(r.head)<.5) return "Crosswind";
  return Math.round(Math.abs(r.head))+" kt "+(r.head<0?"tailwind":"headwind");
}

export function mount(host){
  let tc=90, tas=110;
  const S=pxScene(host,{cls:"fbc",heading:true,corners:{tl:"Practice · winds aloft",tr:"60 NM"}},draw);
  const course=slider(row(S.F.ctrl),{label:"True course",min:0,max:355,step:5,value:tc,fmt:bearing,
    oninput:x=>{tc=x;S.redraw();}});
  slider(row(S.F.ctrl),{label:"True airspeed",min:90,max:140,step:5,value:tas,fmt:x=>x+" kt",
    oninput:x=>{tas=x;S.redraw();}});
  const reverse=h("button",{type:"button",class:"chip",onclick:()=>course.set((tc+180)%360)},"Reverse course");
  row(S.F.ctrl).append(reverse,h("button",{type:"button",class:"chip",onclick:()=>course.set(0)},"Fly north"));

  function draw(g,W,H){
    const narrow=W<470, inset=narrow?11:20, right=W-inset, top=32;
    const dial=narrow?Math.round(103+W*.055):W*.48;
    const bar=dial+(narrow?32:48), span=right-bar, rh=(H-top-5)/4;
    const rows=compareLevels(tc,tas), fastest=Math.max(...rows.map(r=>r.gs));
    const best=rows.filter(r=>Math.round(r.gs)===Math.round(fastest));
    const label=(x,y,txt,sz,fill=INK,anchor="start",weight=500)=>T(g,x,y,txt,{size:sz,fill,anchor,weight,base:"middle"});
    const head=(x,txt,anchor)=>label(x,17,txt,11,GRAY,anchor);
    head(inset,"Wind from");
    head(dial,narrow?"Hdg °T":"True hdg","middle");
    head(bar,span<150?"GS":"Groundspeed");
    head(right,"Time","end");
    rows.forEach((r,i)=>{
      const y=top+rh*i, mid=y+rh/2;
      const quick=best.includes(r),accent=quick?amber:INK;
      if(quick) R(g,0,y,W,rh,{fill:"#ffe6a3",op:.05});
      L(g,0,y,W,y,{stroke:"#2b3b50",w:1});
      label(inset,mid-20,fmt(r.alt)+" ft",narrow?12:13,accent,"start",650);
      const wind=r.wind.variable?"Calm":bearing(r.wind.direction)+" "+r.wind.knots+" kt";
      label(inset,mid,wind,narrow?11:14,INK);
      if(r.wind.temp!=null){
        const diff=r.wind.temp-(15-2*r.alt/1000), temp=(r.wind.temp>0?"+":"")+r.wind.temp+" °C";
        label(inset,mid+20,narrow?temp:temp+" · ISA "+(diff>=0?"+":"")+diff,11,GRAY);
      }

      // The course always runs up the display. The airplane crabs into
      // the crosswind. The blue arrow points downwind across its rim.
      const cy=mid-9, rad=Math.min(21,rh/2-17);
      C(g,dial,cy,rad,{stroke:"#506981",sw:1,fill:"#0b1520"});
      L(g,dial,cy-rad-4,dial,cy+rad+1,{stroke:GRAY,w:1.2,dash:"3 4"});
      P(g,`M${dial-3} ${cy-rad+3}l3 -5 3 5`,{stroke:INK,w:1.2});
      planeTop(g,dial,cy,r.correction,rad*1.34,{stroke:amber,fill:"#231f19",w:1.15});
      const angle=r.angle*Math.PI/180;
      if(!r.wind.variable) {
        const x=dial+Math.sin(angle)*rad,yy=cy-Math.cos(angle)*rad;
        const arrow=P(g,"M -4 -4 L0 3 4 -4 0 -2 Z",{fill:cyan,stroke:cyan,w:.8});
        arrow.setAttribute("transform",`translate(${x} ${yy}) rotate(${r.angle})`);
      }
      label(dial,mid+24,bearing(r.heading),12,amber,"middle",600);
      label(bar,mid-18,Math.round(r.gs)+" kt",span<125?12:14,accent,"start",650);
      label(right,mid-18,Math.round(r.minutes)+(" min"),span<130?12:13,INK,"end");
      R(g,bar,mid-3,span,6,{fill:"#30435a",rx:3});
      R(g,bar,mid-3,span*r.gs/185,6,{fill:quick?amber:"#86b5d7",rx:3});
      const calmX=bar+span*tas/185;
      L(g,calmX,mid-6,calmX,mid+6,{stroke:"#0b1520",w:3.5});
      L(g,calmX,mid-6,calmX,mid+6,{stroke:INK,w:1.7});
      label(bar,mid+20,component(r),11,GRAY);
    });

    S.el.setAttribute("aria-label","True course "+bearing(tc)+". "+rows.map(r=>
      fmt(r.alt)+" ft, "+(r.wind.variable?"calm":"wind from "+bearing(r.wind.direction)+" true at "+r.wind.knots+" knots")+", "+component(r)+", heading "+bearing(r.heading)+" true, "+
      Math.round(r.gs)+" knots, "+Math.round(r.minutes)+" minutes").join(". "));
    // Compare the same forecast in both directions. Always use the
    // 12,000 ft row, even when reversing the course changes the winner.
    const first=rows[0], back=compareLevels((tc+180)%360,tas)[0];
    const turn=Math.abs(Math.round(first.correction)),calm=Math.round(3600/tas);
    const why=turn?`Point the nose ${turn}° ${first.cross>0?"right":"left"} on the outbound leg to counter drift.`:
      "The headwind costs more time than the tailwind saves.";
    S.F.caption("12,000 ft · 60 NM each way",Math.round(first.minutes)+" min out · "+Math.round(back.minutes)+" min back");
    S.F.explain(`White ticks mark calm speed, about <strong>${calm} min</strong> each way at ${tas} kt. ${why} Gold marks the fastest row. Blue arrows point downwind. We omit climb and descent. <strong>These are forecast levels.</strong> Choose a safe and legal cruising altitude separately. <span class="src">AWH 27.2 · PHAK 16</span>`);
  }
  return {destroy:()=>S.F.destroy()};
}
