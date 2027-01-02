import { curveAt } from "./powercurve.js?v=c2f8d58401";
import { ink, dim, muted, fine, gold, blue, green, red, bg, rad, num, signed, many, poly, line, path, box, dot, group, label, arrow, grid, tick, choice, range, trial } from "./plot.js?v=c2f8d58401";
import { metal, steel, edge, shadow, halo, tailView, yoke, aircraft, ridges, hangar, pine, badge } from "./drafting.js?v=c2f8d58401";

const def = n=>n>0?"up":n<0?"down":"neutral";
const sides = ["left","right"];
function surfaces(input,fault) {
  const d=input ? -1 : 1;
  const a=fault===1?-d:fault===3?0:d, b=fault===1?d:fault===2?0:-d;
  return {art:label(180,19,"REAR VIEW",dim)+label(11,19,"L",ink,"start")+label(349,19,"R",ink,"end")+
    line(14,119,346,119,edge,1,"4 4")+
    path("M15 151L92 119H268L345 151M59 129H301M27 143H333M99 151L124 119M261 151L236 119",fine,.95)+
    tailView(180,83,0,.98,a,b)+
    [a,b].map((v,i)=>badge(i?295:65,v===1?33:119,def(v),gold,75)).join("")+
    yoke(180,169,d*-22,.77)+label(input?276:84,182,input?"Yoke right":"Yoke left",ink)+
    path(input?"M222 142l10 9v-6m0 6h-7":"M138 142l-10 9v-6m0 6h7",gold,2),
    desc:`Rear view, yoke ${sides[input]}. Left aileron ${def(a)}, right aileron ${def(b)}.`};
}
function expectAilerons(input) {
  return `With ${sides[input]} yoke, the ${sides[input]} aileron should go up and the ${sides[1-input]} one down.`;
}
export const aileron = {
  source:"PHAK 6 · AFH 2 · Conventional ailerons with exaggerated travel.",
  controls:[choice("yoke","Move the yoke",["Left","Right"]),choice("rig","Linkage",["Normal","Reversed","One stuck"])],
  scene({yoke,rig}) {
    return {...surfaces(yoke,rig),title:["Both match the yoke input","Both move in reverse","The right aileron stays neutral"][rig],
      why:expectAilerons(yoke)+(rig?" Stop here. Have maintenance resolve the discrepancy before flight.":
        ` The raised aileron reduces lift on the ${sides[yoke]} wing in flight and starts a roll that way. Check for full, free and correct travel in both directions.`)};
  },
  check(n) {
    // Both wings can fail the check independently. On a replay, vary the
    // alternatives too, so an omitted wing never identifies the answer.
    const [input,fault]=[[0,0],[1,2],[0,1],[1,3],[1,0],[0,3],[1,1],[0,2]][n%8];
    const {art,desc}=surfaces(input,fault);
    const opts=["Both ailerons","Neither aileron","Left aileron only","Right aileron only"];
    const other=opts.filter((_,i)=>i!==fault);
    other.splice(Math.floor(n/8)%3,1);
    const why=["Check the full range in both directions. One position can’t prove free movement.",
      "Both move in reverse.","The right one stays neutral.","The left one stays neutral."][fault];
    return trial(art,desc,`${desc} During the control check, which ailerons move in the expected direction?`,opts[fault],
      expectAilerons(input)+" "+why+(fault?" Stop and have maintenance resolve this before flight.":""),
      ...other.map(t=>[t,"Check the trailing edge on each side."]));
  }
};

const degrees=n=>signed(n).replace("-","−")+"°";
function flightPath(p,g,measure=false) {
  const ray=(a,r)=>[r*Math.cos(rad(a)),-r*Math.sin(rad(a))];
  // Put the angular scale just beyond the leading edge, where even
  // small changes clear the outline of the airfoil. Hide its value in a check.
  const arc=poly(Array.from({length:15},(_,i)=>ray(g+(p-g)*i/14,128).map(v=>v.toFixed(2))));
  const [ax,ay]=ray(Math.max(p,g),128);
  const callout=measure?
    path(`M225 19H245L${180+ax} ${92+ay}`,green,1.15)+
    box(127,6,101,26,"#102729",green+"7a",6)+label(177,24,`AOA ${degrees(p-g)}`,green,"middle",15):"";
  // Free-stream arrows stay upstream of the leading edge. This is a
  // geometry sketch, including at angles beyond a wing's stall.
  return {art:label(12,21,`Chord ${degrees(p)}`,gold,"start")+label(348,21,`Path ${degrees(g)}`,blue,"end")+
    line(10,99,350,99,steel,1,"5 4")+
    group(
      group(path("M118 0C118 -19 83 -26 45 -22Q-5 -18 -119 0Q32 8 89 10Q118 10 118 0Z",metal,1.45,"#18293d")+
        path("M113 -2Q111 -20 62 -19Q12 -17 -69 -5L-66 0Q66 7 96 7T113 -2ZM-55 -8V3M48 -22V8M55 -22V8M-15 -14V5M-9 -15V6",edge,.85)+
        many(7,i=>dot(-39+i*21,[-4,-6,-7,-8,-9,-8,-7][i],i<2?2:3,"#0d1c2c",steel,.7))+
        path("M-119 0L-66 -8 -63 2Z",steel,1,"#253e55")+
        line(-140,0,140,0,gold,2.4),0,0,-p)+
      group(line(-162,0,143,0,blue,2.3,"9 4")+arrow(143,0,162,0,blue,2.3)+
        [-28,-16,16,28].map(h=>arrow(168,h,145,h,steel,1.35,5)).join(""),0,0,-g)+
      (p===g?dot(ax,ay,3,green):
        path(arc+"L0 0Z","none",0,"#8fe3bf38")+path(arc,green,3.4)+
        dot(...ray(p,128),3,gold,bg,1)+dot(...ray(g,128),3,blue,bg,1))+
      tick(0,0,4.5,ink),180,99)+
    callout+
    line(12,181,49,181,steel,1.3,"5 4")+label(57,186,"Horizon",dim,"start")+
    group(arrow(21,0,-21,0,blue,1.8),190,181,-g)+label(223,186,"Relative wind",blue,"start"),
    desc:`From the horizon, wing chord ${signed(p)}°, flight path ${signed(g)}°. The relative wind blows opposite the flight path.`};
}
function angleMath(p,g) {
  return `${degrees(p)} − (${degrees(g)}) = ${degrees(p-g)}.`;
}
export const angle = {
  source:"PHAK 4–5 · AFH 5 · Still air. In this sketch the wing chord lines up with the airplane’s pitch reference.",
  controls:[range("chord","Chord angle",-6,14,1,4,degrees),range("path","Flight path angle",-12,10,1,-4,degrees)],
  scene({chord:p,path:g}){
    const insight=p===g?"The chord and path line up. A cambered wing can still make lift here.":
      p<g?"The path points higher than the chord, so the angle is negative.":
      p<=0?"The chord points above the path even with the nose at or below the horizon.":
      "Hold the chord steady. Lower the flight path by 1° and the angle of attack increases by 1°.";
    return {...flightPath(p,g,true),title:`Angle of attack ${degrees(p-g)}`,
      why:`${angleMath(p,g)} ${insight} A wing stalls when it exceeds its critical angle of attack, even in a descent.`};
  },
  check(n) {
    // Ten flight paths per angle. Stay in the slider range and avoid
    // two zero inputs, where the usual sign errors all give zero too.
    const alpha=[3,6,-2,4,-3,5,7,0,8,-1,2,1][n%12], row=n+Math.floor(n/12);
    const g=[alpha>0?-7:1,4,-2,3,6,-1,2,alpha===0?-5:0,-3,5][row%10], p=alpha+g;
    const {art,desc}=flightPath(p,g);
    const errors=[[p,"The chord angle uses the horizon as its reference."],
      [p+g,"Check the sign of the flight path angle."],
      [g-p,"Reversing the two angles reverses the sign."],
      [-g,"That would fit a chord parallel to the horizon."],
      [g,"The blue path is only one of the two angles."],
      [-p,"That reverses the chord angle and leaves out the flight path."]];
    const first=g>0&&p>g?n%2:row;
    const choices=new Map();
    for(let k=0;k<errors.length&&choices.size<2;k++) {
      const [a,hint]=errors[(first+k)%errors.length];
      if(a!==alpha&&!choices.has(degrees(a)))choices.set(degrees(a),hint);
    }
    return trial(art,desc,`Measured from the horizon, the wing chord is at ${degrees(p)} and the flight path is at ${degrees(g)}. What is the wing’s angle of attack in still air?`,degrees(p-g),
      `Subtract the flight path angle from the chord angle. ${angleMath(p,g)} ${p===g?"The chord is parallel to the relative wind.":p>g?"The chord points above the path.":"The chord points below the path."}`,
      ...choices);
  }
};

function rolling(wind,height,show=true) {
  const d=wind?-1:1, y=106-height*34, effect=height*d;
  const phrase=height>0?"above":height<0?"below":"through";
  const tip=180+d*113, cgLabel=180-d*66, cgY=height<0?70:146;
  return {art:label(12,20,"Rear view",dim,"start")+label(348,20,`Air from the ${sides[wind]}`,blue,"end")+
    line(180,36,180,166,muted,1,"4 4")+line(9,94,351,94,edge,1,"5 4")+
    tailView(180,106,show?effect*8:0,.86)+
    [-8,0,8].map(o=>arrow(180-155*d,53+o,180-(o?103:90)*d,53+o,steel,1.4,6)).join("")+
    (height?line(180,y,180,106,bg,5.2)+line(180,y,180,106,gold,2.3,"4 3")+dot(180,y,3.5,blue):"")+
    (show&&height?path("M180 "+(106-height*17)+"H"+(180-d*16)+"V"+(106-height*43),gold,1.15)+
      label(180-d*16,110-height*56,"Lever arm",gold):"")+
    line(180,y,tip,y,bg,5.2)+arrow(180,y,tip,y,blue,2.8,9)+
    path(`M180 106L${180-d*(height<0?42:18)} ${cgY}H${cgLabel+6*d}`,gold,1.15)+
    label(cgLabel,cgY+4,"CG",gold,d>0?"end":"start")+
    dot(180,106,7,bg,gold,1.5)+path("M173 106A7 7 0 0 0 180 113V99A7 7 0 0 1 187 106Z",gold,.5,gold)+
    (show&&height?path(effect>0?"M307 73Q334 87 337 119l-7 -6m7 6 4 -9":"M53 73Q26 87 23 119l7 -6m-7 6 -4 -9",gold,2):"")+
    label(180,189,`Side force ${phrase} the CG`,ink),
    desc:`Rear view. Air from the ${sides[wind]} pushes ${sides[1-wind]} along a line ${phrase} the center of gravity.`};
}
function rollWhy(wind,h) {
  return h?`Air from the ${sides[wind]} pushes ${sides[1-wind]}. Acting ${h>0?"above":"below"} the CG, it tends to lower the ${sides[(wind?-h:h)>0?1:0]} wing and raise the other.`:
    "The push goes through the center of gravity. It can move the airplane sideways, but it has no lever arm to roll it.";
}
export const keel = {
  source:"PHAK 5 · One sideways force in a sideslip. The drawing isolates its effect on roll.",
  controls:[choice("wind","Relative wind from",["Left","Right"]),choice("area","Center of side force",["Above CG","At CG","Below CG"])],
  scene({wind,area}){
    const h=1-area, low=(wind?-h:h)>0?"Right":"Left";
    return {...rolling(wind,h), title:h?low+" wing tends to drop":"No roll from this force",
      why:rollWhy(wind,h)+(h>0?` If the ${sides[wind]} wing was low in the slip, this helps level it.`:
        h<0?" Move the same push above the CG and the roll reverses.":"")};
  },
  check(n) {
    const wind=n%2, h=[1,0,-1][n%3], wing=Math.floor(n/2)%2;
    const roll=(wind?-h:h)*(wing?1:-1), {art,desc}=rolling(wind,h,false);
    const options=[["It tends to rise","Trace the push around the CG."],["No roll from this force","Check the vertical distance from the force to the CG."],["It tends to drop","Check which way the push turns the airplane."]];
    return trial(art,desc,`${desc} What effect does this force alone have on the ${sides[wing]} wing?`,options[roll+1][0],
      rollWhy(wind,h),...options.filter((_,i)=>i!==roll+1));
  }
};

const pmin=3**(-.25);
function polar(speed,scale) {
  const lo=.55, hi=1.31, v=speed/scale;
  const x=u=>16+328*(u-lo)/(hi-lo);
  // Drag and power have different units. Give them independent axes,
  // with a common cursor at the selected true airspeed.
  function plot(key,name,color,top,min) {
    const value=u=>curveAt(u)[key], low=value(min), high=Math.max(value(lo),value(hi));
    const y=u=>top+44-37*(value(u)-low)/(high-low);
    const trace=poly(Array.from({length:77},(_,i)=>{
      const u=lo+i/100;
      return [x(u).toFixed(1),y(u).toFixed(1)];
    }));
    return label(16,top-7,name,color,"start")+label(344,top-7,`Min ${Math.round(scale*min)} kt`,color,"end")+
      box(16,top,328,50,shadow,edge,0)+grid(16,top,328,50,8,2)+
      line(x(min),top,x(min),top+50,color,1,"3 3")+path(trace,color,2.25)+
      line(x(v),top,x(v),top+50,ink,1.45,"4 3")+dot(x(min),y(min),5,bg,color,2)+
      dot(x(v),y(v),3.9,ink,bg,1);
  }
  return {art:plot("drag","Drag",blue,26,1)+plot("power","Power required",gold,105,pmin)+
    path(`M${x(v)-4} 160h8l-4 6Z`,ink,1,ink)+
    label(16,187,"Slower",dim,"start")+badge(180,187,speed+" kt",ink)+label(344,187,"Faster",dim,"end"),
    desc:`At ${speed} kt. Each curve falls to a minimum, then rises as speed increases. Minimum drag at ${scale} kt, minimum power required at about ${Math.round(scale*pmin)} kt.`};
}
export const power = {
  source:"PHAK 5, 11 · Steady level flight at fixed weight, density and configuration. The example curves use separate scales and omit stalls.",
  controls:[range("u","True airspeed",55,130,1,90,v=>v+" kt")],
  scene({u}) {
    const {drag,power}=curveAt(u/100);
    const dragRise=drag<1.005?"less than 1%":"about "+Math.round(100*(drag-1))+"%";
    const [title,why]=u<76?["Slower takes more power","Induced drag rises so fast as you slow that you need more power to stay level. This is the region of reversed command."]:
      u===76?["Least power required","Moving either way takes more power to stay level. In a glide the least power lost to drag means the least height lost per minute."]:
      u<100?["More drag, less power as you slow",`Compared with 100 kt, drag rises ${dragRise} while speed falls ${100-u}%. Power required drops to about ${Math.round(100*power)}% of its earlier value.`]:
      u===100?["Least drag","Here you need the least thrust to stay level. This is also the best lift-to-drag ratio, the key to the most glide distance in still air."]:
      ["Slowing reduces both","As you slow toward 100 kt, parasite drag falls faster than induced drag rises. You need less thrust and cover less distance each second."];
    return {...polar(u,100),title,why:"Power required is drag times true airspeed. "+why};
  },
  check(n) {
    const scale=[90,100,80,110,120][n%5], ratio=[.64,.91,1.09,.84][n%4];
    const start=Math.round(scale*ratio), delta=(3+Math.floor(n/8)%3)*((n+Math.floor(n/4))%2?1:-1);
    const end=start+delta, from=curveAt(start/scale), to=curveAt(end/scale);
    const {art,desc}=polar(start,scale);
    const change=(d,p)=>`Drag ${d?"rises":"falls"}, power ${p?"rises":"falls"}`;
    const drag=to.drag>from.drag, power=to.power>from.power;
    const wrong=[[change(!drag,power),"Check the blue drag curve."],
      [change(drag,!power),"Check the gold power curve."],
      [change(!drag,!power),"Check which way airspeed changes."]];
    wrong.splice(Math.floor(n/5)%3,1);
    return trial(art,desc,`You change from ${start} to ${end} kt in level flight. Drag is lowest at ${scale} kt and power required is lowest near ${Math.round(scale*pmin)} kt. Each increases away from its minimum. Once stable, how have drag and power required changed?`,
      change(drag,power),`Trace ${delta>0?"right":"left"} from the white dots. Drag is lowest at ${scale} kt and power at about ${Math.round(scale*pmin)} kt. ${drag===power?"Both speeds are on the same side of both low points.":"Between the low points, the change in speed outweighs the change in drag. Power is drag times speed."}`,
      ...wrong);
  }
};

const balance=(cg,arm,burn)=>(2400*cg-burn*arm)/(2400-burn);
const limits=c=>c<38?"forward of limit":c>47?"aft of limit":c===38?"at forward limit":c===47?"at aft limit":"within limits";
function envelope(cg,arm,burn) {
  const toX=c=>76+(c-33)*14.5, end=balance(cg,arm,burn);
  const start=toX(cg), last=toX(end), y=83+burn*86/360;
  const station=v=>163+(v-40)*1.35;
  function pointer(arm,left,name,c) {
    const x=station(arm), a=left?11:349, lead=name==="CG"?36:54;
    return path(`M${x} 36L${left?82:278} 20H${left?lead:360-lead}`,c,1.1)+
      label(a,24,name,c,left?"start":"end")+dot(x,36,4,bg,c,1.6);
  }
  return {art:aircraft(180,35,196,0,false)+
    pointer(arm,arm===30,"Fuel",blue)+pointer(end,arm!==30,"CG",gold)+
    line(12,70,348,70,edge)+
    box(76,83,261,86,shadow,edge,0)+grid(76,83,261,86,18,6)+
    box(toX(38),83,14.5*9,86,"#8fe3bf1b",green,0)+
    many(7,i=>line(toX(38)+i*17,169,toX(38)+i*17+21,83,"#90d4b528",.9))+
    [38,47].map(c=>label(toX(c),192,c+" in",green)).join("")+
    label(76,192,"Fwd",dim)+label(337,192,"Aft",dim)+
    line(start,83,start,169,ink+"8d",1,"3 3")+
    line(start,83,last,y,gold,2.4)+dot(start,83,burn?4:7.5,bg,ink,1.8)+halo(last,y,13)+tick(last,y,5,gold)+
    label(8,89,"2,400",dim,"start")+label(8,174,"2,040",dim,"start")+label(8,131,"lb",dim,"start"),
    desc:`CG limits 38 to 47 inches from 2,040 to 2,400 lb. White point at 2,400 lb, CG ${cg} inches. After using ${burn} lb at station ${arm}, the gold point is at ${num(2400-burn)} lb and ${end.toFixed(2)} inches.`};
}
export const moment = {
  source:"PHAK 10 · Fictional trainer. Use the actual airplane’s envelope to check the entire flight before departure.",
  controls:[choice("tank","Fuel station",["30 in","60 in"],1),range("cg","Starting CG at 2,400 lb",38,47,.5,39,v=>v+" in"),range("burn","Fuel burned",0,360,30,150,v=>v+" lb")],
  scene({tank,cg,burn}) {
    const arm=tank?60:30, end=balance(cg,arm,burn);
    return {...envelope(cg,arm,burn),title:`${end.toFixed(2)} in · ${limits(end)}`,
      why:!burn?"The white departure point and gold CG coincide. Predict which way the gold point will move as the tank gets lighter.":
      `The tank is ${tank?"behind":"ahead of"} the starting CG (white dot). Burn ${burn} lb and the CG moves ${Math.abs(end-cg).toFixed(2)} in ${tank?"forward":"aft"}, away from the tank. After subtracting ${num(burn*arm)} lb-in and ${num(burn)} lb, the new CG is ${num(cg*2400-burn*arm)} lb-in ÷ ${num(2400-burn)} lb.`+
      (end<38||end>47?" Revise this load before flight.":"")};
  },
  check(n) {
    const cg=[39,46,42,44,38.5,46.5,41,45.5,39.5,43,47,40.5,45,38,40][n%15];
    const arm=(n+Math.floor(n/8))%2?30:60;
    const [burn,left]=[[120,180],[180,90],[150,180],[210,120],[120,210],[180,150],[150,210],[240,90]][n%8];
    const aboard=burn+left, end=balance(cg,arm,burn), start=cg*2400, rem=start-arm*burn;
    const opt=c=>c.toFixed(2)+" in · "+limits(c);
    const art=label(16,23,"LOAD SHEET",gold,"start")+label(217,23,"lb",dim,"end")+label(343,23,"Arm (in)",dim,"end")+
      box(10,37,340,36,"#1b293a")+
      [["Departure",2400,cg],["Fuel included",aboard,arm],["Planned burn",burn,arm]].map(([name,w,a],i)=>{
        const y=60+39*i, c=i===2?gold:ink;
        return label(16,y,name,c,"start")+label(217,y,num(w),c,"end")+label(343,y,a.toFixed(1),c,"end");
      }).join("")+
      line(14,155,346,155)+label(180,184,"CG limits  38.0 to 47.0 in",green);
    const wrong=[
      [opt(balance(cg,arm,aboard)),"That removes all the fuel aboard."],
      [opt(balance(cg,arm,left)),"That removes the fuel left in the tank."],
      [opt(cg+(cg-arm)*burn/2400),"For the CG shift, divide by the weight after the burn."]
    ];
    // Include errors on either side of the true CG. The amount still in
    // the tank can be either larger or smaller than the planned burn.
    wrong.splice(Math.floor(n/8)%3 ? (left>burn?2:0) : 1,1);
    return trial(art,`Departure weight 2,400 lb at ${cg} in includes ${aboard} lb of fuel at ${arm} in. Planned burn ${burn} lb. CG limits 38 to 47 in.`,
      `You depart at 2,400 lb with the CG at ${cg} in. That includes ${aboard} lb of fuel at an arm of ${arm} in. With limits of 38 to 47 in, where will the CG be after burning ${burn} lb?`,opt(end),
      `Subtract ${burn} × ${arm} from ${num(start)} lb-in. Divide ${num(rem)} lb-in by ${num(2400-burn)} lb to get ${end.toFixed(2)} in. The CG moves ${arm>cg?"forward":"aft"}, away from the tank.`+
      (end<38||end>47?" Revise the load before departure.":""),...wrong);
  }
};

const climbFeet=(rate,gs,miles)=>rate*60*miles/gs;
function climb(rate,gs,rise) {
  const gained=climbFeet(rate,gs,2), y=h=>160-h*.075;
  const c=gained>rise?gold:red, top=y(rise), end=y(gained);
  return {art:label(15,22,`${gs} kt GS`,blue,"start")+label(345,22,`${rate} ft/min`,ink,"end")+
    grid(24,38,312,122,8,4)+ridges(173,20)+
    path(`M9 172L44 168 62 169 75 167 97 167 108 164 121 163 146 158 157 154 166 153 178 149 188 145 198 142 211 133 221 131 233 118 242 116 256 ${top} 267 108 275 109 294 123 308 125 324 136 334 137 351 147V175H9Z`,steel,1.15,"#102337")+
    path("M130 171L169 164 203 155 224 143 242 125 256 100 246 131 235 155 204 173M256 100L276 137 320 162M278 112L301 141 348 155M211 135L198 150",edge,.85)+
    [[156,154,.62],[169,152,.54],[177,149,.7],[218,132,.45],[321,134,.51],[330,137,.65]].map(t=>pine(...t)).join("")+
    line(24,160,319,160,steel,.9,"3 3")+line(256,38,256,160,steel,1,"3 3")+
    line(24,160,256,end,c,2.2,"6 3")+aircraft(80,y(gained*56/232)-Math.max(18,gained*.018),95,10)+
    line(256,top,284,top,ink,1.1)+line(256,end,284,end,c,1.4)+line(280,top,280,end,ink,2)+
    tick(24,160,3.5,ink)+tick(256,end,4.5,c)+
    label(11,193,"Now",dim,"start")+label(345,193,`Ridge +${num(rise)} ft at 2 NM`,dim,"end"),
    desc:`Ridge ${num(rise)} feet higher, two nautical miles ahead. Climbing ${rate} feet per minute at ${gs} knots over the ground. Projected gain ${num(Math.round(gained))} feet.`};
}
export const gradient = {
  source:"PHAK 11, 16 · Already climbing in steady conditions. No allowance for downdrafts or a safety margin.",
  controls:[range("rate","Climb rate",200,750,50,550,v=>v+" ft/min"),range("gs","Groundspeed",60,120,5,90,v=>v+" kt")],
  scene({rate,gs}) {
    const gain=climbFeet(rate,gs,2), gap=gain-800;
    const status=gap>0?"above ridge":gap<0?"short":"clearance";
    const pace=gs===60?"At 60 kt you cover 1 NM a minute, so feet per minute equal feet per NM.":
      `Higher groundspeed leaves less time to climb. Here ${rate} × 60 ÷ ${gs} gives feet per NM.`;
    return {...climb(rate,gs,800),title:`${Math.round(gain/2)} ft/NM · ${Math.round(Math.abs(gap))} ft ${status}`,
      why:`${pace} Over 2 NM you gain about ${num(Math.round(gain))} ft. `+
      (gap>0?"A downdraft can erase that margin. Keep a route away from rising terrain.":"You need 400 ft/NM just to reach crest height. Choose another route or wait for better conditions.")};
  },
  check(n) {
    // Both wind and a difference from the planned climb rate can help
    // or hurt. Either planning error gives a distinct projected height.
    const [wind,diff]=[[10,100],[-15,-150],[15,-150],[-10,-100],[15,150],[-15,150]][n%6];
    const air=[80,90,95,100][Math.floor(n/6)%4], gs=air+wind;
    const rate=[400,450,500,550,600][n%5], plan=rate+diff;
    const miles=2+(n+Math.floor(n/6))%3, target=[850,950,1050,750,1200,1150,900][n%7];
    const gain=climbFeet(rate,gs,miles);
    const type=wind>0?"Tailwind":"Headwind";
    const rows=[["Horizontal airspeed",air+" kt"],[type,Math.abs(wind)+" kt"],["Planned climb",plan+" ft/min"],["Actual climb",rate+" ft/min"]];
    // The crest moves with both givens. Leave the projected climb line
    // off the locked exhibit until the learner has made the comparison.
    const peak=55+48*miles, top=156-target/30;
    const art=rows.map(([name,value],i)=>label(14,20+24*i,name,dim,"start")+label(346,20+24*i,value,ink,"end")).join("")+
      line(14,103,346,103,edge)+ridges(199,36)+
      group(path(`M-128 199L-102 190 -73 186 -65 179 -50 177 -30 162 -18 ${top+25} 0 ${top} 11 ${top+6} 30 ${top+29} 40 166 56 176 76 181 112 199Z`,steel,1.2,"#102337")+
        path(`M0 ${top}L-9 164 -36 189 -62 197M0 ${top}L19 168 58 192`,edge,1),peak,0)+
      aircraft(55,156,91,7)+line(55,162,55,195,dim,1,"3 3")+line(peak,top,peak,195,dim,1,"3 3")+
      line(59,187,peak-4,187,dim,1.2)+badge((55+peak)/2,190,miles+" NM",ink,62)+
      line(peak+6,top,259,top,gold,1,"3 3")+label(346,top+4,"+"+num(target)+" ft",gold,"end");
    const format=h=>Math.abs(h-target)<.5?"Level with ridge":num(Math.round(Math.abs(h-target)))+" ft "+(h>target?"above":"below");
    return trial(art,`Ridge ${miles} NM away and ${num(target)} ft higher. Horizontal airspeed ${air} kt with a ${Math.abs(wind)} kt ${type.toLowerCase()}. Planned climb ${plan} ft/min, actual climb ${rate} ft/min.`,
      `The ridge is ${miles} NM ahead and ${num(target)} ft higher. Horizontal airspeed is ${air} kt with a ${Math.abs(wind)} kt ${type.toLowerCase()}. You planned ${plan} ft/min but are climbing at ${rate} ft/min. If that continues, how high will you be relative to the ridge, to the nearest foot?`,format(gain),
      `Groundspeed is ${air} ${wind>0?"+":"−"} ${Math.abs(wind)} = ${gs} kt. You gain ${rate} × 60 × ${miles} ÷ ${gs}, about ${num(Math.round(gain))} ft. The ridge is ${num(target)} ft higher. Leave a safety margin and an escape route.`,
      [format(climbFeet(rate,air,miles)),`That ignores the ${type.toLowerCase()}.`],
      [format(climbFeet(plan,gs,miles)),"That uses the planned climb rate."]);
  }
};

const fields=[3,6,9];
// C172S POH Fig 3-1: about 18 NM from 12,000 ft, or 1.5 NM per 1,000 ft.
// At 70 kt that is about 780 ft/min. Integer scaling keeps exact hits exact.
const glideRate=70*2000/3/60;
const rangeNM=(alt,wind)=>alt*(70+wind)*3/140000;
const windText=w=>w?Math.abs(w)+" kt "+(w<0?"headwind":"tailwind"):"Calm";
function windArrow(w,y) {
  return (w?arrow(w<0?195:117,y, w<0?117:195,y,blue,2):"")+label(346,y+5,windText(w),w?blue:dim,"end");
}
function reach(alt,wind,distance,shown) {
  const x=r=>46+r*29.6, y=157-alt*.0245;
  // Evaluate the glide at each field before rounding for display. A
  // field at the endpoint has no height left for a turn or a flare.
  const heights=fields.map(r=>alt-r*140000/(3*(70+wind)));
  const remaining=n=>n<0?"Short":num(Math.round(n))+" ft";
  return {art:grid(46,54,296,103,10,4)+ridges(157,22)+
    fields.map((r,i)=>{
      const v=heights[i],tint=v>0?blue:v===0?gold:dim;
      return hangar(x(r)+10,157,.53)+pine(x(r)-24,157,.63)+pine(x(r)-16,157,.46)+
        (v>0?line(x(r),157-v*.0245,x(r),155,blue,1.4,"3 2"):"")+
        box(x(r)-10,156,20,4,tint)+label(x(r),177,`${r} NM`,ink,"middle",13)+
        label(x(r),195,remaining(v),tint,"middle",13);
    }).join("")+
    line(6,160,354,160,steel,1)+line(46,y,46,166,dim,1,"2 5")+
    many(11,i=>line(x(i),161,x(i),i%3?163:165,i%3?edge:ink,1))+
    label(46,177,"Field",dim,"middle",13)+label(46,195,"Height",dim,"middle",13)+label(12,21,`${num(alt)} ft above fields`,ink,"start")+
    label(347,21,`${70+wind} kt GS`,blue,"end")+windArrow(wind,43)+
    path(`M46 ${y}L${x(distance)} 157H46Z`,"none",0,"#fbbe540e")+
    line(46,y,x(distance),157,"#101b29",4)+line(46,y,x(distance),157,gold,2.2,"5 3")+
    aircraft(46,y-10,82,-4)+tick(x(distance),157,5),
    desc:`Fields at 3, 6 and 9 nautical miles, ${num(alt)} feet below. ${windText(wind)}. Groundspeed ${70+wind} knots. The gold glide path reaches ${shown} NM. Height left at each field, in order: ${heights.map(remaining).join(", ")}.`};
}
function glideFields(alt,wind,near,far) {
  // Space the fields by distance, moving only the captions for close pairs.
  const x=r=>46+r*37;
  const field=(r,name,at)=>hangar(x(r)+10,143,.5)+box(x(r)-9,140,18,5,green)+
    path(`M${x(r)} 147V151L${at} 164V168`,green,1)+label(at,187,`${name} ${r.toFixed(1)} NM`,green);
  return label(180,21,`${num(alt)} ft above both fields`,ink)+windArrow(wind,44)+
    ridges(143,21)+line(8,143,352,143,steel,1.2)+
    line(46,143-alt*.023,46,150,dim,1,"3 4")+aircraft(46,143-alt*.023,84,-5)+
    field(near,"Oak",Math.min(x(near),x(far)-104))+field(far,"Elm",x(far));
}
export const glide = {
  source:"C172S POH 3 · AFH 3, 18 · Example at 70 kt horizontal airspeed, about 780 ft/min and 1.5 NM per 1,000 ft in calm air over level ground. Use your airplane’s published procedure.",
  controls:[range("alt","Height above fields",1000,4200,100,3000,v=>num(v)+" ft"),
    range("wind","Along-track wind",-30,30,5,0,windText)],
  scene({alt,wind}) {
    const distance=rangeNM(alt,wind), gs=70+wind;
    const inside=fields.filter(d=>d<distance);
    // Use the unrounded distance for every decision, including near a
    // field where a one-decimal readout could hide a shortfall.
    const close=fields.find(d=>Math.abs(distance-d)<.05);
    const margin=close===distance?`At ${distance} NM you’d have no height left.`:
      close?`The ${close} NM field is just ${close<distance?"inside":"outside"} the estimate.`:
      ["All fields are beyond reach.","Only the nearest field is within gliding distance.","You can reach the first two fields in this example.","All three fields are within gliding distance."][inside.length];
    const shown=distance.toFixed(close&&close!==distance?2:1);
    const still=num(rangeNM(alt,0));
    const distanceMath=wind?`In calm air, 1.5 NM per 1,000 ft gives ${still} NM. Scale that by ${gs} ÷ 70 for the ${gs} kt groundspeed.`:
      `At 1.5 NM per 1,000 ft, ${num(alt/1000)} × 1.5 gives ${still} NM.`;
    return {...reach(alt,wind,distance,shown),title:`${shown} NM to ground level`,
      why:`${distanceMath} At about 780 ft/min, you have about ${(alt/glideRate).toFixed(1)} minutes to glide. ${margin} Keep extra height for turns, obstacles and landing.`};
  },
  check(n) {
    // Cross each pair with all three heights and five winds. None of the
    // givens by itself determines how many fields are inside the estimate.
    const alt=[2800,2100,3500][n%3], wind=[-10,20,-20,0,10][n%5];
    const [near,far]=[[3.3,4.7],[4.7,6.1],[2.5,3.9],[3.4,5],[3.9,5],[2.5,3.4],[5,6.3],[2.9,4.3]][n%8];
    const distance=rangeNM(alt,wind), which=distance<=near?0:distance<=far?1:2;
    const decisions=[["Neither field","Check the distance to the nearer field."],["Oak Field only","Compare both distances with the glide estimate."],["Both fields","The farther field also has to be inside the estimate."]];
    return trial(glideFields(alt,wind,near,far),`${num(alt)} ft above both fields. ${windText(wind)}. Oak Field ${near.toFixed(1)} NM away, Elm Field ${far.toFixed(1)} NM away.`,
      `Oak Field is ${near.toFixed(1)} NM ahead and Elm Field is ${far.toFixed(1)} NM ahead. Both are ${num(alt)} ft below you. ${windText(wind)}. At 70 kt horizontal airspeed the airplane glides 1.5 NM per 1,000 ft in calm air, about 780 ft/min down. Which fields are inside your straight glide range?`,decisions[which][0],
      `${num(alt/1000)} × 1.5 gives ${num(rangeNM(alt,0))} NM in calm air.${wind?` At ${70+wind} kt over the ground, multiply by ${70+wind} ÷ 70 for about ${distance.toFixed(1)} NM.`:""} Keep height for obstacles, turns and landing. Never stretch a glide.`,
      ...decisions.filter((_,i)=>i!==which));
  }
};
