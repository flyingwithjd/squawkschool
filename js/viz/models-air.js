import { curveAt } from "./powercurve.js?v=9607af86fd";
import { ink, dim, muted, fine, gold, blue, green, red, bg, rad, num, signed, many, poly, line, path, box, dot, group, label, arrow, grid, tick, choice, range, trial } from "./plot.js?v=9607af86fd";

import { metal, steel, edge, shadow, halo, tailView, yoke, aircraft, ridges, hangar, pine, badge } from "./drafting.js?v=9607af86fd";

const def = n=>n>0?"up":n<0?"down":"neutral";
function surfaces(input,fault) {
  const d=input ? -1 : 1;
  const a = fault===1 ? -d : d, b = fault===2 ? 0 : -a;
  return {art:label(180,20,"REAR VIEW",dim)+label(17,20,"L",ink,"start")+label(343,20,"R",ink,"end")+
    line(14,110,346,110,edge,1,"4 4")+
    path("M15 151L92 110H268L345 151M59 122H301M27 139H333M99 151L124 110M261 151L236 110",fine,.95)+
    tailView(180,84,0,.98,a,b)+
    [a,b].map((v,i)=>badge(i?295:65,v===1?35:110,def(v),gold,75)).join("")+
    yoke(180,169,d*-22,.77)+label(input?249:111,184,input?"Right":"Left",ink)+
    path(input?"M222 142l10 9v-6m0 6h-7":"M138 142l-10 9v-6m0 6h7",gold,2),
    desc:`Viewed from behind, yoke ${input?"right":"left"}. Left aileron ${def(a)}, right ${def(b)}.`};
}
export const aileron = {
  source:"PHAK 6 · Conventional ailerons, exaggerated travel.",
  controls:[choice("yoke","Move the yoke",["Left","Right"]),choice("rig","Linkage",["Normal","Reversed","One stuck"])],
  scene({yoke,rig}) {
    return {...surfaces(yoke,rig),title:["Free and correct? Check both sides.","Controls reversed","One surface failed to move"][rig],
      why:rig?"Stop here. A moving yoke alone can’t prove correct rigging. Resolve the discrepancy before flight.":
      `The ${yoke?"right":"left"} aileron goes up as you turn the yoke that way. The opposite aileron goes down. Check full, free and correct movement per the checklist.`};
  },
  check(n) {
    const input = n%2, fault=[0,1,2][n%3];
    const {art,desc}=surfaces(input,fault);
    const expected=`With ${input?"right":"left"} yoke, expect the ${input?"right":"left"} aileron up and the other down. Check the full range before flight.`;
    const opts=[["Direction looks correct so far","The surfaces must move in the correct directions."],["Both surfaces are reversed","A reversal swaps both responses."],["One aileron stayed neutral","A stuck surface would remain in line with the wing."]];
    return trial(art,desc,"You’re behind the airplane during a control check. What do you see?",opts[fault][0],
      expected+(fault?" Ground the airplane and have maintenance investigate.":""),...opts.filter((_,i)=>i!==fault));
  }
};

function flightPath(p,g) {
  const ray = (a,r)=>[r*Math.cos(rad(a)),-r*Math.sin(rad(a))];
  const [x,y]=ray(g,147);
  return {art:label(12,20,`Chord ${signed(p)}°`,gold,"start")+label(348,20,`Path ${signed(g)}°`,blue,"end")+
    line(12,100,348,100,muted,1,"5 4")+
      group(group(many(6,i=>{
        const yy=[-43,-33,-23,20,32,43][i], q=i<3?-1:1;
        return path(`M155 ${yy}C79 ${yy} 82 ${yy+q*8} 35 ${yy+q*10}S-70 ${yy} -149 ${yy}`,"#2e506e",1)+
        arrow(-128,yy,-147,yy,steel,1,4);
      }),0,0,-g)+
      group(path("M118 0C118 -19 83 -26 45 -22Q-5 -18 -119 0Q32 8 89 10Q118 10 118 0Z",metal,1.45,"#18293d")+
        path("M113 -2Q111 -20 62 -19Q12 -17 -69 -5L-66 0Q66 7 96 7T113 -2ZM-55 -8V3M48 -22V8M55 -22V8M-15 -14V5M-9 -15V6",edge,.85)+
        many(7,i=>dot(-39+i*21,[-4,-6,-7,-8,-9,-8,-7][i],i<2?2:3,"#0d1c2c",steel,.7))+
        path("M-119 0L-66 -8 -63 2Z",steel,1,"#253e55")+
        line(-138,0,138,0,gold,2),0,0,-p)+
      arrow(-x,-y,x,y,blue,2)+path(poly(Array.from({length:31},(_,i)=>ray(g+(p-g)*i/30,95))),ink,3)+
      tick(0,0,5,ink),180,100)+group(arrow(21,0,-21,0,blue,1.65),73,181,-g)+label(188,186,"Relative wind",dim),
    desc:`Horizontal reference. Wing chord ${signed(p)}°, flight path ${signed(g)}°.`};
}
export const angle = {
  source:"PHAK 5 · Wing chord, zero incidence for this sketch. Still air.",
  controls:[range("chord","Chord above horizon",-6,14,1,4,v=>signed(v)+"°"),range("path","Flight path angle",-12,10,1,-4,v=>signed(v)+"°")],
  scene({chord:p,path:g}){
    return {...flightPath(p,g),title:`Angle of attack  ${p-g}°`,
      why:`${p}° − (${g}°) = ${p-g}°. Hold the chord steady and steepen the descent. The relative wind now meets the wing at a higher angle. The critical angle depends on the wing and configuration.`};
  },
  check(n) {
    const p = [3,6,-2,4,-3,5][n%6],g=[-7,2,-8,-5,-6,3][n%6];
    const {art,desc}=flightPath(p,g);
    return trial(art,desc,"What is the angle of attack in still air?",(p-g)+"°",
      `Use chord angle minus flight path angle, ${p}° − (${g}°) = ${p-g}°. A descending wing can have positive angle of attack even nose low.`,
      [p+"°","That measures against the horizon."],[(p+g)+"°","Check the sign of the flight path."]);
  }
};

function rolling(wind,height,show=true) {
  const d = wind ? -1 : 1, y=108-height*52;
  const phrase = height===1?"above":height===0?"through":"below";
  return {art:label(180,19,`Air from the ${wind?"right":"left"}`,blue)+
    line(180,32,180,174,muted,1,"4 4")+
    line(9,96,351,96,edge,1,"5 4")+
    (show&&height?path((d*height>0?"M292 68Q318 78 327 114l-7 -6m7 6 4 -9":"M68 68Q42 78 33 114l7 -6m-7 6 -4 -9"),gold,1.75):"")+
    tailView(180,108,show?height*d*8:0,.87)+
    [-9,0,9].map(o=>arrow(180-(147-Math.abs(o)*2)*d,y+o,180-(o?39:7)*d,y+o,o?steel:blue,o?1.15:2.7,o?6:9)).join("")+
    (height?line(180,y,180,108,gold,2.3,"4 3")+dot(180,y,3,blue):"")+
    dot(180,108,7,bg,gold,1.5)+path("M173 108A7 7 0 0 0 180 115V101A7 7 0 0 1 187 108Z",gold,.5,gold)+
    path("M187 111L220 136H244",gold,.9)+label(249,141,"CG",gold,"start")+label(180,191,`Force acts ${phrase} CG height`,ink),
    desc:`From behind. Air from the ${wind?"right":"left"}, side force ${phrase} CG height.`};
}
export const keel = {
  source:"PHAK 5 · Isolated rolling moment in a sideslip. Other effects held out.",
  controls:[choice("wind","Relative wind from",["Left","Right"]),choice("area","Center of side force",["Above CG","At CG","Below CG"])],
  scene({wind,area}){
    const h=1-area, low=(wind?-h:h)>0?"Right":"Left";
    return {...rolling(wind,h), title:h?low+" wing tends to drop":"No roll from this force",
      why:h?`The sideways push acts ${h>0?"above":"below"} the center of gravity. ${h>0?"It tends to lift the low wing in a slip toward that wing.":"Moving the force below the pivot reverses that rolling effect."} The fin also has a separate yawing effect.`:
      "The force passes through the center of gravity. With no vertical lever arm it can push the airplane sideways without rolling it."};
  },
  check(n) {
    const d=n%2, h=1-n%3, effect=d?-h:h, {art,desc}=rolling(d,h,false);
    const options=[["Left wing down","Picture the force pushing sideways around the gold pivot."],["No rolling moment","That only works at zero vertical separation here."],["Right wing down","Start with the direction of the push, then locate the pivot."]];
    return trial(art,desc,"Ignore yaw and dihedral. Which way does this side force alone tend to roll the airplane?",options[effect+1][0],
      h?`A force to the ${d?"left":"right"} applied ${h>0?"above":"below"} the CG tends to lower the ${effect>0?"right":"left"} wing.`:"There is no vertical lever arm when the line of force passes through the CG.",
      ...options.filter((_,i)=>i!==effect+1));
  }
};


const pmin=3**(-.25);
function polar(v,scale) {
  const x=u=>22+(u-.55)*400, y=q=>155-(q-.84)*116;
  const lineFor=key=>poly(Array.from({length:77},(_,i)=>{
    const u=.55+i/100;
    return [x(u),y(curveAt(u)[key])];
  }));
  const speed=u=>Math.round(scale*u)+" kt";
  const trace= (u,k,c)=>tick(x(u),y(curveAt(u)[k]),5,c)+label(x(u),186,speed(u),c);
  return {art:box(22,35,304,126,"#0b1524",edge,0)+
      box(22,35,x(pmin)-22,126,"#ffbb5c10","none",0)+
      many(8,i=>line(23+i*5,161,23+i*5+43,36,"#b9804226",.7))+
      grid(22,35,304,126,8,4)+line(x(pmin),35,x(pmin),161,gold,1,"3 4")+
      line(x(1),35,x(1),161,blue,1,"3 4")+
      many(39,i=>line(22+8*i,161,22+8*i,161-(i%5?3:6),steel,.85))+
      label(18,20,"Power",gold,"start")+label(342,20,"Drag",blue,"end")+
      path(lineFor("drag"),blue,2.1)+path(lineFor("power"),gold,2.1)+trace(pmin,"power",gold)+trace(1,"drag",blue)+
      line(x(v),36,x(v),161,ink,1.5,"4 3")+badge(180,19,speed(v),ink)+
      [dot(x(v),y(curveAt(v).power),4,gold,bg,1.4),dot(x(v),y(curveAt(v).drag),4,blue,bg,1.4)].join("")+
      path(`M${x(v)-4} 29h8l-4 6Z`,ink,1,ink),
    desc:`At ${speed(v)}. Minimum required power at ${speed(pmin)}, minimum drag at ${speed(1)}.`};
}
export const power = {
  source:"PHAK 5 & 11 · Idealized level flight, scaled curves. Illustrative speeds only.",
  controls:[range("u","Airspeed",55,130,1,90,v=>v+" kt")],
  scene({u}) {
    return {...polar(u/100,100),title:u<76?"Slower needs more power":u===76?"Near minimum power":u<100?"Less power, more drag as you slow":u===100?"Minimum drag":"Slowing reduces both",
      why:"Power required equals drag times speed. From 100 to about 76 kt, drag rises as you slow while required power still falls. Below the power minimum, holding altitude at a slower speed takes more power."};
  },
  check(n) {
    const scale = [90,100,80,110][n%4], u=[.68,.92,1.20][n%3];
    const {art,desc}=polar(u,scale);
    const opts=[["Both increase","The two curves only rise together to the left of both minima when slowing."],
      ["Drag increases, power decreases","The curves move oppositely between the minima."],
      ["Both decrease","Check whether you’ve passed either minimum."]];
    return trial(art,desc,`You slow by 3 kt from ${Math.round(u*scale)} kt without descending. What happens to drag and required power?`,opts[n%3][0],
      `Trace left from the white line. Minimum power comes at about ${Math.round(scale*pmin)} kt. Drag bottoms out at ${scale} kt.`,
      ...opts.filter((_,i)=>i!==n%3));
  }
};

const balance = (cg,arm,burn)=> (2400*cg-burn*arm)/(2400-burn);
function envelope(cg,arm,burn) {
  const toX=c=>68+(c-34)*16, toY=w=>87+(2400-w)*.23, end=balance(cg,arm,burn);
  const start=toX(cg),last=toX(end), y=toY(2400-burn);
  const station=v=>153+(v-40)*1.2, t=station(arm), c=station(end);
  return {art:aircraft(170,36,206,0,false)+
    line(c,7,c,62,steel,1,"3 3")+dot(c,36,4,bg,ink,1.4)+
    (arm===30?path(`M${t} 39L88 22H78`,gold,1.2):path(`M${t} 39L267 18H281`,gold,1.2))+
    halo(t,39,11,gold)+label(arm===30?74:286,24,arm+" in",gold,arm===30?"end":"start")+
    line(12,70,348,70,edge)+
    box(68,82,272,91,shadow,edge,0)+grid(68,82,272,91,17,6)+
    box(toX(38),82,16*9,91,"#8fe3bf1b",green,1)+
    many(8,i=>line(toX(38)+i*17,173,toX(38)+i*17+22,82,"#90d4b51a",.75))+
    [38,47].map(c=>label(toX(c),193,c+" in",green)).join("")+
    line(start,87,last,y,gold,2.4)+tick(start,87,4,ink)+halo(last,y,14)+tick(last,y,5.5,gold)+
    label(8,93,"2,400",dim,"start")+label(8,171,"2,040",dim,"start")+
    label(8,132,"lb",dim,"start"),
    desc:`Sample balance limits 38 to 47 inches from 2,040 to 2,400 lb. From ${cg} in, remove ${burn} lb at station ${arm}.`};
}
export const moment = {
  source:"PHAK 10 · Fictional trainer, CG limits 38–47 in for these weights. Check the actual aircraft’s envelope.",
  controls:[choice("tank","Fuel station",["30 in","60 in"],1),range("cg","Starting CG at 2,400 lb",38,47,.5,39,v=>v+" in"),range("burn","Fuel burned",0,360,30,150,v=>v+" lb")],
  scene({tank,cg,burn}) {
    const arm=tank?60:30, end=balance(cg,arm,burn);
    return {...envelope(cg,arm,burn),title:`${end.toFixed(2)} in · ${end<38?"too far forward":end>47?"too far aft":"inside limits"}`,
      why:!burn?"Both points coincide before fuel burn. Increase the amount burned and follow the gold point. Does the balance move toward the fuel station or away from it?":`Remove ${num(burn*arm)} lb-in of moment. Divide ${num(cg*2400-burn*arm)} lb-in by ${num(2400-burn)} lb. Burning fuel ${tank?"aft of":"ahead of"} the CG shifts it ${tank?"forward":"aft"}.`};
  },
  check(n){
    const cg=[39,46,42,44][n%4], arm=n%2?30:60, burn=[180,240,300][n%3];
    const end=balance(cg,arm,burn), start=cg*2400, rem=start-arm*burn;
    const opt=c=>c.toFixed(2)+" in · "+(c<38?"forward of limit":c>47?"aft of limit":"within limits");
    const art=label(16,22,"LOAD SHEET",gold,"start")+label(344,22,"lb     arm (in)",dim,"end")+
      box(10,40,340,48,"#1b293a")+label(21,70,"Departure",ink,"start")+label(333,70,`2,400   ${cg}.0`,ink,"end")+
      label(21,116,"Fuel burned",dim,"start")+label(333,116,`−${burn}   ${arm}.0`,gold,"end")+
      line(19,135,341,135)+label(180,173,"CG limits    38.0 to 47.0 in",green);
    return trial(art,`2,400 lb at ${cg} in. Burn ${burn} lb from station ${arm}. Limits 38 to 47 in.`,"Where will the CG be after the burn?",opt(end),
      `Subtract ${num(burn*arm)} from ${num(start)} lb-in. Divide ${num(rem)} by the remaining ${num(2400-burn)} lb. The CG moves away from the tank.`,
      [opt(cg),"The fuel is away from the CG, so removing it shifts the balance."],[opt(rem/2400),"You removed its moment but kept its weight."]);
  }
};

function climb(rate,gs,rise) {
  const gained=rate*60/gs*2;
  const px=h=>164-h*.071;
  const c=gained>rise?gold:red;
  return {art:label(15,22,`${gs} kt GS`,blue,"start")+label(345,22,`${rate} ft/min`,ink,"end")+
    grid(24,37,312,127,8,4)+ridges(172,58)+
    path(`M9 172L44 164 62 165 75 163 97 164 108 160 121 157 146 156 157 149 166 151 178 148 188 145 198 142 218 140 226 133 233 134 248 124 258 122 272 112 286 ${px(rise)} 290 109 307 111 312 114 324 118 334 119 351 128V175H9Z`,steel,1.15,"#102337")+
    path("M130 170L169 164 203 155 224 153 243 146 269 122 286 107 266 136 248 158 204 173M286 107L309 133 345 149M306 112L321 129 348 138M244 128L222 147 198 150",edge,.85)+
    [[156,151,.62],[169,150,.54],[177,148,.7],[218,140,.45],[321,117,.51],[330,118,.65]].map(t=>pine(...t)).join("")+
    line(24,164,286,164,steel,.85,"3 3")+line(286,37,286,164,steel,1,"3 3")+
    line(24,164,286,px(gained),c,2,"6 3")+aircraft(94,px(gained*70/262)-17,95,10)+
    line(286,px(rise),286,px(gained),ink,2)+tick(286,px(gained),4.5,c)+
    label(18,193,"Start",dim,"start")+label(342,193,`+${num(rise)} ft at 2 NM`,dim,"end"),
    desc:`Ridge ${num(rise)} feet higher, two nautical miles ahead. ${rate} feet per minute up at ${gs} knots over ground.`};
}
export const gradient = {
  source:"PHAK 11 · Already climbing. Constant conditions, no safety buffer or downdraft modeled.",
  controls:[range("rate","Climb rate",200,750,50,550,v=>v+" ft/min"),range("gs","Groundspeed",60,120,5,90,v=>v+" kt")],
  scene({rate,gs}) {
    const per=rate*60/gs, gap=per*2-800;
    return {...climb(rate,gs,800),title:`${Math.round(per)} ft/NM · ${Math.round(Math.abs(gap))} ft ${gap>0?"above ridge":gap<0?"short":"clearance"}`,
      why:`${rate} × 60 ÷ ${gs} gives feet per mile. More groundspeed leaves less time to climb. ${gap>0?"A positive number alone gives no assurance of a safe margin.":"Change the route or conditions before committing."}`};
  },
  check(n) {
    const gs=[75,90,100,120][n%4], rate=[400,500,600][n%3], miles=3+(n%2), gain=rate*60/gs*miles;
    const grounds=gs-15, target=Math.round(gain/100)*100+(n%2?-200:200);
    const art=label(180,25,"CLIMB CHECK   •   STEADY WIND")+line(15,40,345,40)+
      [[`Climb  ${rate} ft/min`,`Ridge  ${miles} NM`],[`TAS  ${grounds} kt`,"Tailwind  15 kt"],["Ridge above you",num(target)+" ft"]].map(([a,b],i)=>
        label(18,73+i*46,a,dim,"start")+label(342,73+i*46,b,ink,"end")).join("");
    const format=h=>Math.abs(h-target)<.5?"Level with ridge":num(Math.round(Math.abs(h-target)))+" ft "+(h>target?"above":"below");
    return trial(art,`Ridge ${miles} NM away and ${target} ft higher. Climbing ${rate} ft/min at ${grounds} kt TAS with a 15 kt tailwind.`,
      "If the climb stays steady, where does it put you at the ridge? Round to a foot.",format(gain),
      `Groundspeed is ${gs} kt. Gain is ${rate} × 60 × ${miles} ÷ ${gs} = ${num(gain)} ft. Compare that with ${num(target)} ft, then allow for uncertainty and an escape route.`,
      [format(rate*60/grounds*miles),"Using airspeed ignores the tailwind."],[format(rate*60/(grounds-15)*miles),"A tailwind adds to groundspeed."]);
  }
};
function reach(alt,rate,wind) {
  const range=alt/rate*(70+wind)/60;
  const x=r=>48+r*31.5, y=157-alt*.029, c=wind?blue:dim;
  return {art:grid(48,46,283.5,111,9,4)+ridges(157,27)+
    [3,6,9].map(r=>hangar(x(r)+10,157,.53)+pine(x(r)-24,157,.63)+pine(x(r)-16,157,.46)+
      box(x(r)-10,156,20,4,green)+label(x(r),190,`${r} NM`,green)).join("")+
    line(6,160,354,160,steel,1)+line(48,y,48,166,dim,1,"2 5")+
    many(10,i=>line(x(i),162,x(i),i%3?167:171,i%3?edge:ink,1))+
    label(48,190,"0",ink)+label(12,21,`${num(alt)} ft above fields`,ink,"start")+
    label(347,21,`${70+wind} kt GS`,c,"end")+
    label(346,48,wind?`${Math.abs(wind)} kt ${wind<0?"head":"tail"}`:"Calm",c,"end")+
    (wind?arrow(wind<0?231:137,43,wind<0?137:231,43,c,2):"")+
    path(`M48 ${y}L${x(range)} 157H48Z`,"none",0,"#fbbe540e")+
    line(48,y,x(range),157,"#101b29",4)+line(48,y,x(range),157,gold,2.2,"5 3")+
    aircraft(47,y-5,87,-4)+tick(x(range),157,5),
    desc:`Fields at 3, 6 and 9 nautical miles, ${alt} feet below. Groundspeed ${70+wind} knots, sink ${rate} feet per minute. The gold track reaches ${range.toFixed(1)} NM.`};
}
export const glide = {
  source:"Airplane Flying Handbook 18 · Training estimate at 70 kt TAS and 700 ft/min, straight flight in smooth air.",
  controls:[range("alt","Height above fields",1000,3500,250,3000,v=>num(v)+" ft"),
    range("wind","Along-track wind",-30,30,5,0,v=>v?Math.abs(v)+" kt "+(v<0?"head":"tail"):"Calm")],
  scene({alt,wind}) {
    const mins=alt/700, distance=mins*(70+wind)/60;
    const shown=Number(distance.toFixed(1));
    const margin=shown===3||shown===6?`The ${shown} NM site is right at the limit.`:shown>6?"Both 3 and 6 NM are inside the estimate.":shown>3?"Only 3 NM is inside the estimate.":"All three fields lie beyond the estimate.";
    return {...reach(alt,700,wind),title:`${distance.toFixed(1)} NM to ground level`,
      why:`${num(alt)} ÷ 700 gives ${mins.toFixed(1)} min. Multiply by ${70+wind} kt and divide by 60. ${margin} Keep extra height for turns, obstacles and landing.`};
  },
  check(n) {
    const head=[10,20,25][n%3], t=[4,5][n%2], alt=t*700, gs=70-head;
    const which=n%3;
    const far=t*gs/60+[.75,-1,2][which], near=t*gs/60+[-1.5,-2,.75][which];
    const art=label(180,24,`${num(alt)} ft above both fields`,ink)+ridges(142,45)+aircraft(68,79,120,-5)+
      arrow(310,63,165,63,blue,2)+label(238,49,`${head} kt`,blue)+
      line(12,142,348,142,muted,2)+hangar(86,141,.75)+hangar(233,141,.7)+pine(54,142,.9)+pine(63,142,.65)+pine(180,142,.67)+pine(194,142,.92)+[near,far].map((r,i)=>box(108+167*i,138,55,7,green)+
        label(135+167*i,174,`${"AB"[i]}  ${r.toFixed(1)} NM`,green)).join("");
    const decisions=[["A only","Think through both distances."],["Either field","Both must be inside the wind-adjusted reach."],["Neither field","Compare the closest option with the estimated range."]];
    return trial(art,`Altitude ${alt} ft above both. Headwind ${head} kt. Field A ${near.toFixed(1)} NM. B ${far.toFixed(1)} NM.`,
      "Same surface and alignment, no obstacles. At 70 kt TAS and 700 ft/min down, which fields are closer than your estimated straight glide distance?", decisions[which][0],
      `You have ${t} minutes. At ${gs} kt over the ground that’s ${(gs*t/60).toFixed(1)} NM to ground level. Keep a margin and keep reassessing.`,
      ...decisions.filter((_,i)=>i!==which));
  }
};
