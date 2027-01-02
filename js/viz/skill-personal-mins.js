// RMH Fig 2-9: per factor add 500 ft ceiling, 1/2 mile visibility, 500 ft runway, subtract 5 kt wind.
import { choice, range, trial, label, box, line, many, num, cloud, side, ink, dim, muted, fine, gold, blue, green, red, bg } from "./plot.js?v=026efb1c50";

const base={c:3000,v:6,w:15,r:2500};
const today={v:7,w:8,r:3300};
const others=[[],["new avionics"],["a new airport"],["new avionics","a new airport"]];
const adjust=n=>({c:base.c+500*n,v:base.v+.5*n,w:base.w-5*n,r:base.r+500*n});

function sky(ceil,limit){
  const g=112, y=h=>g-h/7000*96, yc=y(ceil), yl=y(limit);
  const tag=(yy,x,t,c,a)=>{const ty=Math.min(Math.max(yy+5,20),100);return box(a==="start"?x-5:x-113,ty-14,118,19,bg,c,3)+label(x,ty,t,c,a,13);};
  return `<clipPath id="pm-sky"><rect x="8" y="4" width="344" height="116" rx="6"/></clipPath><g clip-path="url(#pm-sky)">`+
    box(8,4,344,116,"#13263a","none",0)+
    many(8,i=>cloud(20+i*46,yc-4,.8,"#3a4d63","#3a4d63"))+box(8,4,344,yc-6,"#3a4d63","none",0)+
    box(8,g,344,8,"#2f4a3c","none",0)+line(8,yc,352,yc,blue,2)+
    (limit!==base.c?line(8,y(base.c),352,y(base.c),dim,1.2,"4 4"):"")+line(8,yl,352,yl,gold,2.5)+`</g>`+
    side(180,g-8,0,.5,ink)+
    tag(yc,18,"Cloud "+num(ceil),blue,"start")+tag(yl,342,"Need "+num(limit),gold,"end");
}
function table(a,c){
  const rows=[["Ceiling ft",num(base.c),num(a.c),num(c),c>=a.c],["Visibility SM",base.v,a.v,today.v,today.v>=a.v],
    ["Wind kt",base.w,a.w,today.w,today.w<=a.w],["Runway ft",num(base.r),num(a.r),num(today.r),today.r>=a.r]];
  return label(196,142,"Base",dim,"end",13)+label(272,142,"Adjusted",gold,"end",13)+label(350,142,"Today",blue,"end",13)+
    rows.map(([k,o,n,t,ok],i)=>{const y=170+i*28;return line(10,y-19,350,y-19,fine)+label(10,y,k,ink,"start",13)+
      label(196,y,o,dim,"end",14)+label(272,y,n,gold,"end",14)+label(350,y,(ok?"✓ ":"× ")+t,ok?green:red,"end",14);}).join("");
}
function card(rows){
  const o=rows.length*18; return `<g transform="translate(0 ${100-o-40})">`+box(12,40,336,64+rows.length*36,"#13263a",muted,8)+label(180,72,"Personal minimums",gold,"middle",16)+
    rows.map(([k,v],i)=>line(26,88+i*36,334,88+i*36,fine)+label(28,112+i*36,k,dim,"start",14)+label(332,112+i*36,v,ink,"end",14)).join("")+`</g>`;
}
export default {
  name:"Adjust your minimums for today",
  source:"RMH 2 Fig 2-9 · Example baseline. Each factor adds 500 ft of ceiling, 0.5 SM of visibility and 500 ft of runway, and subtracts 5 kt of wind.",
  height:270,
  controls:[choice("p","Pilot",["Rested","Tired"]),choice("o","Airplane and airport",["Familiar","New avionics","New airport","Both new"]),
    range("c","Forecast ceiling",1500,6500,500,3500,v=>num(v)+" ft")],
  scene({p,o,c}){
    const f=[...(p?["fatigue"]:[]),...others[o]], n=f.length, a=adjust(n);
    const miss=[c<a.c&&"ceiling",today.v<a.v&&"visibility",today.w>a.w&&"wind",today.r<a.r&&"runway length"].filter(Boolean);
    const list=n>2?f.slice(0,-1).join(", ")+" and "+f[n-1]:f.join(" and ");
    const how=n?`Adjusting for ${list} adds ${num(500*n)} ft to ceiling and runway, adds ${.5*n} SM to visibility and takes ${5*n} kt off the wind limit.`:"Nothing unusual applies, so the baseline stands.";
    return {art:sky(c,a.c)+table(a,c),
      desc:`Adjusted minimums: ceiling ${num(a.c)} ft, visibility ${a.v} SM, wind ${a.w} kt, runway ${num(a.r)} ft. Today: ceiling ${num(c)} ft, visibility ${today.v} SM, wind ${today.w} kt, runway ${num(today.r)} ft.`,
      title:miss.length?"Outside your limits: "+miss.join(", "):"Within your minimums",
      why:how+" "+(miss.length?"Wait for better conditions, remove a factor, or choose another airport.":"Every condition meets the limit for this flight.")};
  },
  check(n){
    const [rows,...rest]=[
      [[["Base ceiling","2,000 ft"],["Today","Mountain terrain"]],"You’ve never flown over mountains. Using the FAA sample adjustment, what ceiling do you need today?","2,500 ft","Add at least 500 ft for the unfamiliar terrain.",["2,000 ft","Different terrain is one of the conditions that calls for extra margin."],["1,500 ft","Extra margin raises the ceiling you require."]],
      [[["Base visibility","5 SM"],["Today","Stressed + deadline"]],"Applying one sample adjustment for each factor, what visibility do you need?","6 SM","Two factors at half a mile each add one mile.",["5.5 SM","That covers only one of the two factors."],["7 SM","Each sample adjustment is half a mile."]],
      [[["Base wind","18 kt"],["Today","Unfamiliar airplane"]],"Using the FAA sample adjustment, what is your wind limit today?","13 kt","Subtract at least 5 knots from wind limits.",["23 kt","A higher wind limit would shrink your margin."],["18 kt","An unfamiliar airplane calls for an adjustment."]],
      [[["Base runway","3,200 ft"],["Today","Rusty + new airspace"]],"With one sample adjustment per factor, how much runway do you want?","4,200 ft","Two factors at 500 ft each add 1,000 ft.",["3,700 ft","That counts a single factor."],["2,200 ft","More margin means requiring more runway."]],
      [[["Base ceiling","4,000 ft"],["Forecast","3,500 ft"],["Passengers","Eager to leave"]],"Your passengers are pushing to leave. What should happen to your ceiling minimum?","Raise it for the pressure","Passenger pressure is itself a reason to add margin. Minimums aren’t loosened to complete a specific flight.",["Lower it to 3,500 ft once","Adjusting a limit to fit one flight defeats its purpose."],["Lower it halfway to legal","Moving toward the legal minimum gives up the margin you set for your skill."]],
    ][n%5];
    return trial(card(rows),rows.map(r=>r.join(": ")).join(". ")+".",...rest);
  }
};
