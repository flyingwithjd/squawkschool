import { ink, dim, gold, blue, green, red, num, digits, deg, many, line, path, box, dot, group, label, plane, tick, choice, range, trial } from "./plot.js?v=c7741bf882";
import { metal, steel, edge, shadow, badge } from "./drafting.js?v=c7741bf882";
import { nightWindow,vorFace,modesDisplay,plumbing,screw } from "./instrument-art.js?v=c7741bf882";
import { river, road, town, hills, runwayIcon, mapBackground, compassNorth } from "./map-ink.js?v=c7741bf882";

function position(error,reveal=true,ground=100,span=12) {
  const minutes=span*60/ground;
  const map=(i)=>{
    const x=12+i*179;
    // The road, bridge, receiver and aircraft symbol stay registered on
    // both devices. Only the bezel changes between the panel and tablet.
    return group(box(0,0,157,99,i?"#111c29":"#1a2e44",steel,i?11:5)+
      box(7,7,143,85,"#102732",shadow,4)+
      many(7,j=>line(12+j*22,9,12+j*22,89,"#1b3541",.75)+line(8,11+j*12,148,11+j*12,"#1b3541",.75))+
      hills(116,28,.27,-20,"#4a6572")+town(33,33,.46)+
      road("M33 23L35 57 44 90",1)+road("M89 10L94 42 130 72 117 89",1)+
      river("M64 10C58 32 74 36 74 51S59 69 65 89",7)+
      road("M10 66L35 57 64 51H84L111 54 144 71",2)+
      line(12,51,142,51,"#ec9bdd",1.5)+
      path("M61 47H87M61 55H87M65 45V48M83 45V48M65 54V57M83 54V57",ink,1.35)+
      line(74,41,74,30,metal,1)+line(74,59,74,69,metal,1)+
      dot(error?121:74,51,12,shadow+"bf")+plane(error?121:74,51,90,.84)+
      box(9,66,43,22,shadow,edge,3)+label(30,82,i?"TAB":"MFD",ink,"middle",13)+
      (i?line(61,95,96,95,steel,2):
        many(4,j=>screw(j%2?152:5,j>1?94:5,1.6))+many(7,j=>box(27+15*j,93,11,4,shadow,edge,1))),x,65);
  };
  return {art:box(117,6,126,33,"#1a2e44",steel,5)+
    box(123,11,114,23,shadow,edge,3)+label(175,28,"GPS 1",gold)+
    many(4,j=>line(206+j*5,29,206+j*5,26-j*3.4,green,2.2))+
    path("M180 39V50H91V64M180 50H269V64",gold,1.5)+dot(180,50,3,gold)+map(0)+map(1)+
    label(180,189,reveal?"Bridge in view directly below":`Bridge  ${span} NM  ·  ${minutes} min  ·  ${ground} kt`,ink),
    desc:`Panel map and tablet both use GPS 1. Both show you ${error?"east of":"at"} the bridge. ${reveal?"You see the bridge directly below.":`Bridge ${span} NM east of last fix. ${minutes} minutes at ${ground} knots.`}`};
}
export const fix = {
  source:"PHAK 16 · North up. The tablet here mirrors the panel GPS. Verify how your own devices get position.",
  controls:[choice("error","Position from GPS 1",["At bridge","3 NM east"],1)],
  scene({error}) {
    return {...position(error),title:error?"Two screens, one bad fix":"Position agrees with the view",
      why:error?"Both displays repeat the same error. Maintain control and VFR, avoid nearby boundaries, cross-check landmarks and time or other independent navigation, and tell ATC about a suspected problem.":
        "The bridge you positively identified below you is independent evidence. Two matching symbols alone would still represent one position source."};
  },
  check(n) {
    const gs=n%2?120:90, minutes=6+n%6*2, span=gs*minutes/60;
    const {art,desc}=position(n%2,false,gs,span);
    const sign=["bridge","river crossing","highway bridge"][Math.floor(n/3)%3];
    const match=!(n%2), proof=`At ${gs} kt for ${minutes} minutes, you cover ${span} NM. Both position symbols come from GPS 1.`;
    if (n%3===1) return trial(art,desc,"Flying due east from a known fix, your independently measured groundspeed has been constant. What does elapsed time predict?",
      "You should be over the crossing",proof+" Confirm the landmark outside.",
      ["You should be three miles beyond it","Check the distance from time and speed before trusting a symbol."],
      ["You should be three miles short","Convert minutes to hours, then multiply by groundspeed."]);
    if (n%3===2) return trial(art,desc,"You positively identify the bridge directly below. How does that compare with the two displays?",
      match?"One GPS position agrees with the bridge":"One GPS position disagrees with the bridge",
      "The symbol on each screen shows you "+(match?"over the bridge. ":"east of the bridge. ")+proof,
      ["Two independent fixes confirm your position","Both screens repeat the same receiver."],
      [match?"Both symbols put you east of the bridge":"The tablet shows the bridge under you","Look for the crossing of the road and the river."]);
    return trial(art,desc,`Flying east on course from a known fix. Which evidence can independently check both maps near the ${sign}?`,
      "Identify the crossing outside and check elapsed time",
      `${gs} kt × ${minutes}/60 h = ${span} NM. Compare charted features with the view outside. The yellow lines trace one receiver feeding both displays.`,
      ["Zoom in on the tablet to verify the panel","Zooming in cannot provide a second source."],["Compare the panel track with the tablet track","Trace both tracks to their source."]);
  }
};

const blocked = {
  source:"PHAK 8 · Hypothetical shared static plumbing. Compare the actual system diagram and the aircraft checklist.",
  controls:[choice("block","Static port",["Clear","Blocked"],1),range("alt","Actual altitude",2000,4000,100,3500,v=>num(v)+" ft")],
  scene({block,alt}){
    const value=block?3000:alt;
    return {art:plumbing(value,block),desc:`Both altimeters read ${value} ft. The port is ${block?"blocked":"clear"}. Actual ${alt} ft.`,
      title:block?"Both frozen at 3,000 ft":"Both follow the pressure change",
      why:block?`Trapped pressure drives both indications. The VSI settles near zero. ${alt===3000?"Move away from the blockage altitude to expose the fault.":`With a clear pitot, airspeed reads ${alt>3000?"low above":"high below"} the blockage altitude.`}`:
        "Both instruments sense ambient pressure in this example. Even a separate standby dial can share the same plumbing."};
  },
  check(n) {
    const alt=2000+500*(n%5), up=n%2;
    return trial(plumbing(alt,true),`A blocked static source supplies the two altimeters. Both read ${alt} ft.`,
      `Both altimeters stay at ${num(alt)} ft. You ${up?"climb":"descend"} 400 ft after the static line blocks. With the pitot clear, which pattern fits after the transient?`,
      "VSI near zero, airspeed reads "+(up?"low":"high"),
      `Trapped pressure stops changing. It is now ${up?"higher":"lower"} than ambient pressure. Subtracting it from total pressure makes indicated airspeed read ${up?"low":"high"}.`,
      ["VSI near zero, airspeed reads "+(up?"high":"low"),"Check which pressure is subtracted."],
      ["VSI follows the altitude change, airspeed normal","Both instruments also depend on static pressure."]);
  }
};
export {blocked as static};

const texts=["Heading hold","GPS armed","GPS capture","Tracking in calm air"];
function annunciator(h,d,k) {
  const nav=k>=2,hdg=k===3?d:h;
  return {art:modesDisplay(hdg,d,nav,k===1,h),
    desc:`Autopilot engaged. ${k===1?"GPS in white to the left of ":""}${nav?"GPS":"HDG"} in green. Heading ${deg(hdg)}, heading bug ${deg(h)}, desired track ${deg(d)}. ALT hold active.`};
}
export const modes = {
  source:"PHAK 2 · Nav III §6. Green is active. White is armed. BUG is the selected heading. DTK is the desired track.",
  controls:[choice("k","Lateral guidance",["HDG","Arm GPS","Capture","Track"])],
  scene({k}){
    return {...annunciator(90,120,k),title:texts[k],
      why:["Green HDG holds the blue heading bug at 090°. The magenta arrow shows the desired track of 120°. Loading a route leaves HDG in control.",
        "White GPS waits to the left of green HDG. The heading is still 090°. Check the intercept and watch for the mode change.",
        "GPS has moved into the green active field. This is the moment of capture. The nose is still at 090°. Look for the turn toward 120°.",
        "The airplane has turned to 120° in calm air. The blue bug is still at 090°. Selecting HDG now would command a turn back to the left."][k]};
  },
  check(n) {
    const h=30+30*(n%10),d=h+(n%2?30:-30),k=[1,2,0,3][n%4];
    const {art,desc}=annunciator(h,d,k);
    const options=[[`Heading ${deg(h)}, GPS not armed`,"Check the white armed field too."],[`Heading ${deg(h)}, GPS waiting`,"Check which lateral label is white."],
      [`GPS course guidance, DTK ${deg(d)}`,"The magenta course alone doesn’t confirm capture."]];
    const mode=Math.min(k,2);
    return trial(art,desc,"The route is loaded. Which statement describes lateral guidance right now?",options[mode][0],
      `The active lateral mode is green. ${k===3?"GPS is tracking the route in calm air. The blue bug still marks the old heading.":k===2?"GPS has just captured. Watch for the commanded turn.":k===1?"White GPS is armed but not steering.":"There is no armed GPS indication."}`,...options.filter((_,i)=>i!==mode));
  }
};

const utc=t=>digits(Math.floor(t/60))+digits(t%60)+"Z";
function restriction(start,end,on,off,flip=0,show=false) {
  // During exploration, color only the part of the track inside at
  // an active time. Leave the independent prediction exercise unmarked.
  const x=t=>123+114*(t-start)/(end-start);
  const a=Math.max(start,on),b=Math.min(end,off);
  const track=show&&b>=a?line(x(a),102,x(b),102,red,5)+dot(x(a),102,4,shadow,red,2)+dot(x(b),102,4,shadow,red,2):"";
  return {art:mapBackground(flip)+badge(127,22,`TFR  ${utc(on)}–${utc(off)}`,red,229)+compassNorth(332,28,.86)+
    dot(180,102,57,"#ef6f5426",red,1.6)+
    many(24,i=>group(line(0,54,0,57,red,1),180,102,i*15))+
    line(35,102,325,102,gold,1.5,"4 2")+runwayIcon(34,102)+runwayIcon(326,102)+
    plane(82,102,90,.83)+tick(123,102,4)+tick(237,102,4)+track+
    line(123,107,123,164,steel,1.3)+line(237,107,237,164,steel,1.3)+
    badge(86,180,"In "+utc(start),ink,120)+badge(271,180,"Out "+utc(end),ink,129),
    desc:`Restriction ${utc(on)} to ${utc(off)}. Planned entry ${utc(start)}, exit ${utc(end)}.`};
}
export const avoid = {
  source:"AIM 3-5 · Fictional TFR, your altitude covered and no exception. Check current NOTAM text and updates.",
  controls:[range("t","Departure time",780,890,5,810,utc)],
  scene({t}){
    const start=t+25,end=t+37,overlap=Math.min(end,900)-Math.max(start,840);
    const title=overlap>0?`${overlap} min inside the active TFR`:overlap===0?"No time buffer":
      end<840?`Clear ${840-end} min before activation`:`Enter ${start-900} min after expiry`;
    return {...restriction(start,end,840,900,0,true),title,
      why:`You reach the boundary 25 minutes after departure and need 12 minutes to cross. ${overlap>0?"The solid segment is inside during active hours. Go around or change your timing.":overlap===0?"You touch a time limit. Reroute or change the time.":"Allow for changes in wind and timing. Check the current notice again."}`};
  },
  check(n) {
    const on=720+(n%7)*60,off=on+45,enter=on+[-8,18,53,-27][n%4],exit=enter+15;
    const {art,desc}=restriction(enter,exit,on,off,n);
    const i=[0,0,1,2][n%4],options=[["Change the plan, there is an overlap","Compare both boundaries of the crossing with the active window."],
      ["The entire crossing follows the TFR","Entry would have to be after the end."],["The entire crossing precedes the TFR","Exit would have to be before activation."]];
    return trial(art,desc,"The published limits include your altitude. Without authorization, how does the planned crossing compare?",options[i][0],
      `You would be inside from ${utc(enter)} to ${utc(exit)}. An overlap at any point matters. Build in a margin and check the complete current notice.`,...options.filter((_,j)=>j!==i));
  }
};

export const radial = {
  source:"PHAK 16 · Identified VOR. Centered CDI, valid TO/FROM, away from the station. Magnetic courses.",
  controls:[range("r","Aircraft position on radial",30,360,30,60,deg),choice("to","Selected course",["Outbound","Inbound"])],
  scene({r,to}) {
    const course=to?(r+180)%360:r;
    return {art:vorFace(r,course,90),desc:`On radial ${deg(r)} heading east. Centered ${deg(course)} ${to?"TO":"FROM"}.`,
      title:`Still on the ${deg(r)} radial`,why:`The radial always extends FROM the station. ${to?"Centering TO gives the reciprocal course toward the station.":"With FROM, the centered course names the radial directly."} Heading alone cannot locate you.`};
  },
  check(n) {
    const r=30+30*(n%12),to=!!((n+Math.floor(n/12))%2),obs=to?(r+180)%360:r,hdg=(r+[90,120,330,60,270][n%5])%360;
    return trial(vorFace(r,obs,hdg,false),`Heading ${deg(hdg)}, centered CDI with ${deg(obs)} ${to?"TO":"FROM"}.`,
      "The CDI is centered. Which radial are you on?",deg(r),`A radial points away from the station. ${to?"Use the reciprocal of the centered TO course.":"Read the centered FROM course directly."}`,
      [deg(r+180),"That’s the opposite side of the station."],[deg(hdg),"That’s the nose direction."]);
  }
};

const bankName=b=>b===0?"Wings level":Math.abs(b)+"° "+(b>0?"right":"left")+" bank";
export const horizon = {
  source:"PHAK 17 · Night illusion, view out the window beside a functioning attitude indicator.",
  controls:[range("slope","Town slopes to the right",-15,15,5,-10,v=>v===0?"Level":Math.abs(v)+(v>0?"° down":"° up")),
    range("bank","Actual bank",-15,15,5,0,bankName)],
  scene({bank,slope}) {
    const tilt=slope-bank;
    const seen=tilt?"Town lights slope "+Math.abs(tilt)+"° "+(tilt<0?"up":"down")+" to the right.":"The lights look level.";
    const why=bank&&tilt===0?"The lights look level because you banked with the slope. Compare the fixed gold wings with the instrument horizon. Cross-check heading and performance.":
      bank===0&&slope?"The gold wings line up with the instrument horizon. Banking to match the lights would tilt a level airplane. Check the other instruments before correcting.":
      "A hillside or slanted cloud deck can suggest a false horizon. Compare the fixed wings to the instrument horizon. Cross-check other instruments and preserve adequate outside references for VFR.";
    return {art:nightWindow(bank,slope),desc:seen+" Attitude shows "+bankName(bank)+".",
      title:bankName(bank),why};
  },
  check(n) {
    const i=n%3,b=[0,-10,10][i],s=[-15,10,15,-10][n%4];
    return trial(nightWindow(b,s),`${s===b?"The town lights look level.":"The town lights appear to tilt."} The attitude instrument, confirmed by the other instruments, shows the miniature airplane ${b===0?"parallel to the horizontal bar":b<0?"left wing lower than the horizon":"right wing lower than the horizon"}.`,
      "Other instruments confirm the attitude indication. Which attitude fits?",bankName(b),
      "Trust the working instrument cross-check over the lights on a slope. Avoid letting an apparent horizon pull you into a bank.",
      ...[0,-10,10].filter(t=>t!==b).map(t=>[bankName(t),"Compare the fixed miniature airplane with the artificial horizon."]));
  }
};

const gal=g=>g.toFixed(1)+" gal";
function navLog(t,d,f,r,show=true) {
  const gs=30*60/t,min=d*60/gs;
  const here=26+308*30/(d+30),used=min*r/60,left=Math.max(0,f-used);
  const span=n=>n*320/24;
  const color=left>=10?green:red;
  const map=`<svg x="8" y="6" width="344" height="69" overflow="hidden">`+
    box(0,0,344,69,"#0f2633",edge,6)+
    hills(241,7,.52,-11)+hills(193,66,.38,17)+town(50,9,.57,-25)+town(286,63,.61)+
    river(`M${here-7} -6q-18 17 -5 29t-5 24l-10 25`,5)+
    road("M-5 20L20 24 86 14 162 22 212 37 300 33 349 10",1.3)+
    line(18,33,here-8,33,dim,1.8)+line(here-8,33,326,33,gold,1.8,"6 3")+
    runwayIcon(18,33,10,dim,8)+runwayIcon(326,33,52,ink,9)+plane(here-8,33,90,.81)+
    label((18+here-8)/2,60,"30 NM",ink,"middle",14)+label((here-8+326)/2,60,d+" NM to go",gold,"middle",14)+
    `</svg>`;
  const burning=show&&left<f?box(20+span(left),144,span(f-left),15,"#563d21",gold,1):"";
  const tank=box(16,140,328,23,shadow,steel,5)+
    (show?(left?box(20,144,span(left),15,color+"60",color,1):"")+burning:
      box(20,144,span(f),15,blue+"68",blue,1))+
    many(25,i=>line(20+span(i),141,20+span(i),i%3?145:149,metal,.8));
  const key=show?
    line(20+span(10),135,20+span(10),166,ink,2)+
    path("M147 132H159L153 139Z",ink,1,ink)+
    label(18,186,"Target 10 gal",dim,"start",14)+label(342,186,"Burn "+gal(used),gold,"end",14):
    label(180,186,"24 gal scale · usable fuel",dim,"middle",14);
  return {art:map+
    label(15,97,t+" min flown",ink,"start",14)+
    label(345,97,show?num(gs)+" kt · "+num(min)+" min to go":"Groundspeed ?",gold,"end",14)+
    label(15,122,"Now "+gal(f),blue,"start",15)+label(345,122,r+" gal/h",ink,"end",15)+tank+key,
    desc:`Last 30 NM in ${t} minutes. ${d} NM to go. ${gal(f)} usable now, ${r} gallons per hour.`+
      (show?` At ${num(gs)} kt the leg needs ${num(min)} minutes. Target 10 gal on arrival.`:"")};
}
export const fuel = {
  source:"PHAK 16 · Fixed groundspeed and fuel flow. In Explore, the pilot wants one hour of fuel left at arrival.",
  controls:[range("t","Time for the last 30 NM",15,30,1,20,v=>v+" min"),range("f","Usable fuel now",12,24,1,17,gal)],
  scene({t,f}) {
    const used=10*(t*3)/60, remaining=f-used;
    return {...navLog(t,90,f,10),title:remaining<=0?(remaining<0?"Fuel would run out en route":"No fuel margin at arrival"):gal(remaining)+" at destination",
      why:`90 NM is three times the leg just flown. ${t*3} minutes × 10 gal/h ÷ 60 = ${gal(used)}. ${remaining<10?"You miss your 10-gallon arrival target. Check closer landing options now, before your margin shrinks further.":"Recheck wind, delays and reserve before pressing on."}`};
  },
  check(n) {
    const t=[15,18,20,25][n%4], d=n%2?90:60, r=[8,9,10][n%3], f=[19,20,22][n%3], min=t*d/30, used=min*r/60;
    const {art,desc}=navLog(t,d,f,r,false);
    return trial(art,desc,"If this cruise continues, how much usable fuel should be left at destination? Ignore any further maneuvering.",
      gal(f-used),`${d} NM takes ${min} minutes. Subtract ${gal(used)} from the ${gal(f)} remaining now. Check your reserve and reassess the route.`,
      [gal(used),"That’s the amount to burn."],[gal(f-used-t*r/60),"The fuel figure is what remains at the checkpoint. The first leg is already accounted for."]);
  }
};
