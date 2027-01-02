// Example scored flight risk assessment. Point values and bands are invented for teaching.
import { choice, trial, label, box, line, path, ink, dim, muted, fine, gold, blue, green, red, bg } from "./plot.js?v=026efb1c50";

const MAX=14, X=v=>20+v*320/MAX;
const band=s=>s>=9?["High",red]:s>=5?["Caution",gold]:["Low",green];
// [name, points, fixed name, fixed points, fix]
const F=[
  ["Short on sleep",3,"Rested overnight",0,1],
  ["Rusty in type",3,"Instructor aboard",1,2],
  ["Night arrival",3,"Daylight arrival",1,1],
  ["Low clouds",4,"Clouds lifted",1,1],
];
function gauge(y,s,before){
  const seg=(a,b,c,t)=>box(X(a),y,X(b)-X(a)-2,24,c,"none",3)+label((X(a)+X(b))/2,y+17,t,bg,"middle",13);
  const mark=(v,c)=>path(`M${X(v)} ${y-1}l-7 -11h14z`,c,1,c);
  return seg(0,5,green,"Low 0–4")+seg(5,9,gold,"Caution")+seg(9,MAX,red,"High 9+")+
    (before!==undefined&&before!==s?mark(before,muted)+line(X(before),y-6,X(s)+8,y-6,muted,2):"")+mark(s,ink);
}
function form(rows,s,before){
  const [name,c]=band(s);
  return label(14,22,"Example points",dim,"start",13)+label(346,22,before!==s?`${before} → ${s} ${name}`:`${s} ${name}`,c,"end",15)+
    gauge(44,s,before)+
    rows.map((r,i)=>{const y=100+i*34;
      return line(12,y-21,348,y-21,fine)+box(14,y-13,15,15,r.on?(r.fixed?green:gold):"none",r.on?"none":muted,3)+
        label(40,y,r.t,r.on?(r.fixed?green:ink):muted,"start",14)+
        label(346,y,r.on?(r.fixed?`${r.was} → ${r.pts}`:r.pts):"–",r.on?(r.fixed?green:gold):muted,"end",14);}).join("")+
    line(12,215,348,215,muted)+label(14,240,"Total",ink,"start",15)+label(346,240,s,c,"end",16);
}
function card(rows,foot){
  return box(10,14,340,232,"#13263a",muted,8)+label(180,42,"Example risk form",gold,"middle",15)+
    rows.map(([k,v],i)=>line(24,56+i*32,336,56+i*32,fine)+label(26,78+i*32,k,ink,"start",14)+label(334,78+i*32,v,gold,"end",14)).join("")+
    label(180,200,foot[0],blue,"middle",13)+label(180,224,foot[1],dim,"middle",13);
}
export default {
  name:"Score a flight and reduce the risk",
  source:"RMH 3 · RMH 4 · PHAK 2 Fig 2-6 · Point values and score ranges are an example.",
  height:256,
  controls:[choice("p","Pilot factors",["None","Short sleep","Rusty","Both"],1),
    choice("e","Conditions",["None","Night","Low clouds","Both"],1),
    choice("m","Mitigation",["None","Fly tomorrow","Instructor","Both fixes"])],
  scene({p,e,m}){
    const on=[p&1,p&2,e&1,e&2];
    const rows=F.map(([t,pts,ft,fp,fix],i)=>{
      const fixed=!!on[i]&&!!(m&fix);
      return {on:!!on[i],fixed,t:fixed?ft:t,was:pts,pts:fixed?fp:pts};
    });
    const before=rows.reduce((a,r)=>a+(r.on?r.was:0),0), s=rows.reduce((a,r)=>a+(r.on?r.pts:0),0);
    const [name]=band(s);
    const act={Low:"Low risk. The flight is a go on this form.",Caution:"Caution range. Reduce a factor before you go.",High:"High range. Don’t go as planned."}[name];
    let how="";
    if(m&&before===s)how=" That fix doesn’t address any factor selected here.";
    else if(m){
      const ch=[[p&1&&m&1,"a full night’s sleep"],[e&1&&m&1,"a daylight arrival"],[e&2&&m&1,"lifted clouds"],[p&2&&m&2,"an instructor aboard"]].filter(x=>x[0]).map(x=>x[1]);
      const list=ch.length>1?ch.slice(0,-1).join(", ")+" and "+ch[ch.length-1]:ch[0];
      how=` With ${list}, the total drops from ${before} to ${s}.`;
    } else if(rows.filter(r=>r.on).length>1)how=" No single factor reaches the caution range. Together they "+(s>=9?"reach the high range.":"do.");
    else if(s)how=" One moderate factor stays in the low range on this form.";
    return {art:form(rows,s,before),
      desc:(before?rows.filter(r=>r.on).map(r=>`${r.t} ${r.pts}`).join(", "):"No factors selected")+`. Total ${s}, ${name} range. Low is 0 to 4, caution 5 to 8, high 9 or more.`,
      title:`${s} point${s===1?"":"s"}: ${name.toLowerCase()}`,why:act+how};
  },
  check(n){
    const scale=["Low 0–5 · Caution 6–10 · High 11+","Example points"];
    const [rows,foot,...rest]=[
      [[["Long workday",3],["Unfamiliar airport",4],["Gusty crosswind",5]],scale,"Where does this flight land on the example form?","High, at 12 points","3 + 4 + 5 = 12. Each factor is moderate, and together they reach the high range.",["Low, since each is 5 or less","The form judges the total of all factors."],["Caution, at 9 points","Add all three rows: 3 + 4 + 5 = 12."]],
      [[["Night flight",4],["Short runway",4],["Busy airspace",3]],["Total 11 · Low 0–5 · High 11+","Leaving earlier: night 4 → 1"],"Leaving earlier turns the night flight into a day flight. What is the new total?","8 points","The change removes 3 points: 1 + 4 + 3 = 8.",["7 points","The day flight still scores 1 point, so only 3 come off."],["10 points","Subtract the 3-point difference between night and day."]],
      [[["Thunderstorms on route",4],["Everything else",0]],["Total 4 · Low 0–5","Example points"],"The total is low, but storms sit on your route. How should you treat that?","Assess the storms on their own","A low total can hide one serious hazard. Rate its likelihood and severity separately.",["Go, because the total is low","A low overall score is exactly where one hazard gets overlooked."],["Average the two rows","Averaging shrinks the number and leaves the storms where they are."]],
      [[["Rushed planning",4],["Poor sleep",4],["Tight fuel reserve",4]],["Total 12 · Low 0–5 · High 11+","Example points"],"Which change actually lowers this score?","Add a fuel stop and rescore","A real change to the plan removes points. Then total the form again.",["Lower each row by 2 points","Editing the numbers leaves every hazard in place."],["Raise the high cutoff to 13","Moving the cutoff to fit the flight defeats the form."]],
      [[["Haze",3],["New avionics",3],["Tight deadline",3]],["Total 9 · Caution 6–10","Example points"],"The total is in the caution range. What is the best next step?","Reduce one or more factors","Caution calls for mitigation, such as a more familiar airplane or waiting for the haze to clear.",["Go, since it isn’t high","The middle range is a prompt to act on the hazards you found."],["Drop the smallest row","Leaving a row off the form doesn’t remove the hazard."]],
    ][n%5];
    return trial(card(rows,foot),rows.map(r=>r.join(" ")).join(", ")+". "+foot.join(". ")+".",...rest);
  }
};
