// Worked self-briefing in the order of AC 91-92 §7.4. The weather is an example.
import { choice, range, trial, label, line, path, box, dot, many, ink, dim, gold, blue, green, red } from "./plot.js?v=026efb1c50";

const steps=["Hazards","Synopsis","Now","En route","Arrival","Winds","NOTAMs","Decide"];
const z=h=>String(h).padStart(2,"0")+"Z";
const X=h=>80+(h-12)*21.5;

// Each plan: departure hour, and for each step [status, short, title, why].
// status 0 ok, 1 caution, 2 stop.
const plans=[14,18].map(dep=>{
  const late=dep>15, eta=dep+2;
  return {dep,eta,rows:[
    late?[2,"Tango","Turbulence advisory on the route","The 21Z G-AIRMET Tango shows moderate turbulence below 8,000 ft along the front. Assume it could begin any time after the clear 18Z snapshot. That window covers your whole flight."]
        :[1,"Watch","No advisory during your flight","The 18Z G-AIRMET shows no turbulence on the route and the 21Z snapshot does, so assume it could begin any time after 18Z. That is two hours after you plan to land. Note it in case you’re delayed."],
    late?[2,"Front","Front arrives as you depart","A cold front moving south reaches the route around 18Z, just as you depart."]
        :[1,"Front N","Cold front approaching from the north","The surface analysis and prog chart show a cold front moving south. It should reach the route around 18Z, which sets a deadline for this trip."],
    [0,"VFR","Both airports VFR now","A and B both report clear skies and 10 SM. No pilot reports along the route. Good weather now doesn’t describe the afternoon."],
    late?[2,"Low cloud","Low cloud and showers en route","The GFA shows ceilings near 1,500 ft and showers over the middle of the route at 19Z, below your 3,000 ft minimum."]
        :[0,"Clear","Route stays clear through 16Z","Step the GFA through climb, cruise and descent. Ceilings stay above 5,000 ft for the whole flight."],
    late?[2,"BKN012","Arrival inside a TEMPO","B forecasts TEMPO 2 SM in showers with a 1,200 ft ceiling from 18Z to 21Z. Your 20Z arrival and the hour on either side are affected."]
        :[1,"Margin","VFR at arrival, worse two hours later","B is VFR at 16Z and for an hour either side. Showers and a 1,200 ft ceiling are possible from 18Z, so a long delay would close the window."],
    late?[1,"Gusty","Strong, shifting wind","Winds aloft shift sharply from south to north across the front. A large shift like that marks the boundary."]
        :[0,"Light","Light crosswind from the south","Interpolate between the 3,000 and 6,000 ft levels for 5,500 ft. A light southerly wind needs only a small heading correction."],
    [1,"Runway","Short runway closed at B","A NOTAM closes B’s crosswind runway all day. The remaining runway is 27, so a strong north wind after the front would be a crosswind."],
    late?[2,"No-go","No-go for 18Z","Turbulence, low ceilings and a crosswind all stack up against this departure. Cancel, or replan for another day."]
        :[0,"Go","Go, with a deadline","Conditions meet your minimums. Set a latest departure time, pick a divert airport south of the route, and update the briefing before takeoff."],
  ]};
});
const hue=[green,gold,red];

function map(h){
  const ax=70,bx=290,y=72, fy=Math.min(90,y-(18-h)*6);
  let g=box(8,4,344,100,"#101c2b","#263b50",8);
  g+=line(ax,y,bx,y,dim,1.5,"5 4");
  g+=line(20,fy,340,fy,blue,3)+many(7,i=>path(`M${40+i*46} ${fy}l7 9 7 -9Z`,blue,1,blue));
  g+=dot(ax,y,6,ink)+dot(bx,y,6,ink)+label(ax-14,y+5,"A",ink,"end",15)+label(bx+14,y+5,"B",ink,"start",15);
  g+=label(18,21,"Cold front at "+z(h),blue,"start",13)+label(342,21,"N ↑",dim,"end",13);
  return g;
}

const drills=[
  ["You open your briefing for a flight in two hours.","What do you look at first?","Advisories and other hazards","Adverse conditions come first because they can cancel or change the plan.",["Winds aloft for cruise","Winds come later, once you know the flight is feasible."],["The destination METAR alone","One report can hide hazards along the route."]],
  ["Your arrival is planned for 1700Z.","Which span of the destination forecast do you review?","1600Z to 1800Z","AC 91-92 includes significant changes within an hour before and after arrival.",["1700Z exactly","Weather can arrive early or you can arrive late."],["1700Z to 2000Z","Include the hour before arrival too, in case weather comes early."]],
  ["Your standard briefing is 90 minutes old at engine start.","What does AC 91-92 recommend?","Get an abbreviated update","Update just before takeoff when the briefing is an hour or more old.",["Rely on it until two hours pass","The guidance is one hour."],["Skip it if the sky looks clear","Advisories and flight restrictions can change without a visible sign."]],
  ["Departure is five hours away.","Which briefing item may you leave out for now?","Current conditions","Current conditions may be omitted when departure is more than two hours away.",["The synopsis","The synopsis drives the forecast you’ll fly in."],["Adverse conditions","Hazards belong in every briefing."]],
  ["Stations along the route report 14/12 and falling temperatures.","What risk does that suggest?","Fog may form","A spread of 3 °C or less calls for extra caution.",["Strong thermals","A narrow spread with cooling points toward saturation."],["Improving visibility","Cooling toward the dew point usually lowers visibility."]],
  ["You only want a quick update on destination weather.","What else belongs in that update?","New hazards and restrictions","Even a narrow update should cover changes in adverse conditions and flight restrictions.",["Nothing beyond that report","AC 91-92 lists items to check even for a narrow update."],["A complete new standard briefing","An abbreviated update is enough if it covers those changes."]],
];

export default {
  name:"Work through a self-briefing",
  source:"AC 91-92 §7.4 · Example flight, weather and minimums.",
  height:262,
  controls:[choice("plan","Departure",["14Z","18Z"]),range("s","Step",1,8,1,1,v=>v+". "+steps[v-1])],
  scene({plan,s}){
    const {dep,eta,rows}=plans[plan], k=s-1, [st,,title,why]=rows[k];
    let art=map(k===2?Math.min(dep,16):k>=3?eta:dep);
    art+=line(X(12),132,X(24),132,dim,1.5)+[12,16,20,24].map(h=>label(X(h),152,z(h%24),dim,"middle",13)).join("");
    art+=box(X(18),124,X(21)-X(18),16,red+"55","none",2)+label(X(19.5),119,"Hazard",red,"middle",13)+label(10,137,"Time",dim,"start",13);
    art+=box(X(dep),127,X(eta)-X(dep),10,gold,"none",3);
    rows.forEach(([r,short],i)=>{
      const x=8+(i%4)*87, y=166+Math.floor(i/4)*46, seen=i<=k;
      art+=box(x,y,83,40,seen?hue[r]+"26":"#101c2b",i===k?ink:seen?hue[r]:"#263b50",5);
      art+=label(x+41,y+16,steps[i],seen?ink:dim,"middle",13)+label(x+41,y+33,seen?short:"·",seen?hue[r]:dim,"middle",13);
    });
    return {art,desc:`Departure ${z(dep)}, arrival ${z(eta)}. Step ${s}, ${steps[k]}: ${title}.`,title,why};
  },
  check(n){
    const [setup,ask,a,why,...wrong]=drills[n%drills.length];
    const words=setup.split(" "), lines=[""];
    for(const w of words){ if((lines.at(-1)+" "+w).trim().length>30) lines.push(w); else lines[lines.length-1]=(lines.at(-1)+" "+w).trim(); }
    const art=box(16,40,328,170,"#101c2b","#405e7e",10)+label(180,72,"SELF-BRIEFING",gold,"middle",14)+
      lines.map((l,i)=>label(180,112+i*26,l,ink,"middle",16)).join("");
    return trial(art,setup,ask,a,why,...wrong);
  },
};
