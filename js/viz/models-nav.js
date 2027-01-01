import { ink, dim, gold, blue, green, red, num, digits, deg, many, line, path, box, dot, group, label, plane, tick, choice, range, trial } from "./plot.js?v=026efb1c50";
import { metal, steel, edge, shadow, badge } from "./drafting.js?v=026efb1c50";
import { nightWindow,vorFace,modesDisplay,plumbing,screw } from "./instrument-art.js?v=026efb1c50";
import { river, road, town, hills, runwayIcon, mapBackground, compassNorth } from "./map-ink.js?v=026efb1c50";

// The two maps stay registered. A second GPS can isolate a receiver
// problem, but interference can affect both. The bridge stays put.
const bridgeOffset=v=>v?("3 NM "+(v>0?"east":"west")+" of"):"at";
function position(offset,{gps2,log,visual=true,guide=false}={}) {
  const separate=gps2!=null,tablet=gps2??offset;
  const map=(i)=>{
    const x=12+i*179,dx=i?tablet:offset,px=74+45*dx;
    const feed=guide?(separate&&i?blue:gold):steel;
    const key=guide?
      box(54,66,94,22,shadow,edge,3)+label(101,82,dx?"3 NM east":"At bridge",feed):
      box(92,63,56,27,shadow,"none",3)+label(120,77,"3 NM",metal,"middle",15)+
      path("M97 80v4h45v-4",metal,1.6);
    return group(box(0,0,157,99,i?"#111c29":"#1a2e44",feed,i?11:5)+
      box(7,7,143,85,"#102732",shadow,4)+
      many(7,j=>line(12+j*22,9,12+j*22,89,"#1b3541",.75)+line(8,11+j*12,148,11+j*12,"#1b3541",.75))+
      hills(116,28,.27,-20,"#4a6572")+town(29,29,.46)+
      road("M33 23L35 57 44 90",1)+road("M89 10L94 42 130 72 117 89",1)+
      river("M64 10C58 32 74 36 74 51S59 69 65 89",7)+
      road("M10 66L35 57 64 51H84L111 54 144 71",2)+
      line(12,51,142,51,"#ec9bdd",1.5)+
      path("M59 47H89M59 55H89M62 45V48M86 45V48M62 54V57M86 54V57",ink,1.35)+
      line(74,41,74,29,metal,1.3)+line(74,60,74,69,metal,1.3)+
      box(43,9,62,20,shadow,edge,3)+label(74,24,"Bridge",ink,"middle",15)+
      dot(px,51,10,shadow+"bf")+plane(px,51,90,.7)+
      box(9,66,43,22,shadow,edge,3)+label(30,82,i?"TAB":"MFD",ink,"middle",15)+
      key+
      (i?line(61,95,96,95,steel,2):
        many(4,j=>screw(j%2?152:5,j>1?94:5,1.6))+many(7,j=>box(27+15*j,93,11,4,shadow,edge,1))),x,49);
  };
  const receiver=(x,id)=>box(x-50,4,100,28,"#1a2e44",steel,5)+
    box(x-45,8,90,20,shadow,edge,3)+label(x,23,"GPS "+id,guide&&id===2?blue:gold);
  const feeds=separate?
    receiver(91,1)+receiver(269,2)+path("M91 32V49",gold,2)+path("M269 32V49",guide?blue:gold,2):
    receiver(180,1)+path("M180 32V40H91V49M180 40H269V49",gold,2)+dot(180,40,3,gold);
  const strip=log?
    label(180,169,`Last fix to bridge   ${log.span} NM`,ink)+
    label(180,191,`Elapsed ${log.minutes} min  ·  ${log.gs} kt`,blue):
    label(180,181,visual?"Visual fix · Bridge directly below":"Magenta line · Planned route",ink);
  return {art:feeds+map(0)+map(1)+strip,
    desc:`MFD input GPS 1, symbol ${bridgeOffset(offset)} the bridge. Tablet input GPS ${separate?2:1}, symbol ${bridgeOffset(tablet)} the bridge. `+
      (log?`Last fix to bridge ${log.span} NM. Elapsed ${log.minutes} minutes at ${log.gs} knots.`:visual?"Bridge directly below you.":"The magenta line marks the planned route.")};
}
export const fix = {
  source:"PHAK 16 · AIM 1-2-4 · North up. MFD is the panel map and TAB is the tablet. Lines show position inputs.",
  controls:[choice("error","Position from GPS 1",["At bridge","3 NM east"],1),choice("feed","Tablet input",["GPS 1","GPS 2"])],
  scene({error,feed=0}) {
    const title=error?(feed?"Only the tablet matches the bridge":"Two screens, one bad fix"):"Both maps match the bridge";
    const why=error?
      (feed?"GPS 2 matches the landmark. GPS 1 puts you 3 NM too far east. ":"Both maps repeat the error from GPS 1. ")+
      "Maintain control and VFR. Check your position against landmarks. Advise ATC promptly of GPS anomalies. In a known GPS test area covered by a NOTAM, report interference to ATC only if you need help.":
      (feed?"Even separate receivers can be affected by the same GPS interference. ":"Both symbols come from GPS 1. ")+
      "The bridge you identified outside gives you an independent check. Try moving GPS 1 east.";
    return {...position(error,{gps2:feed?0:null,guide:true}),title,why};
  },
  check(n) {
    const i=Math.floor(n/3);
    if (n%3===1) {
      // Vary the estimate independently of the position symbols.
      const gs=i%2?120:90,minutes=6+2*(i%5),distance=gs*minutes/60;
      const delta=i%3-1, span=distance-3*delta;
      const shown=Math.floor(i/3)%3-1;
      const {art,desc}=position(shown,{log:{gs,minutes,span}});
      const options=[["3 NM west of the bridge","West means you still have 3 NM to fly."],
        ["Directly over the bridge","That requires covering the exact distance to the bridge."],
        ["3 NM east of the bridge","East means you’ve already passed the bridge."]];
      return trial(art,desc,`The bridge is ${span} NM east of your last fix. You tracked east for ${minutes} minutes at ${gs} kt groundspeed, measured independently of GPS. Both maps put you ${bridgeOffset(shown)} the bridge. Where does dead reckoning put you?`,
        options[delta+1][0],`At ${gs} kt, ${minutes} min × ${gs/60} NM/min = ${distance} NM. The bridge is ${span} NM east of your last fix, so you’re ${bridgeOffset(delta)} the bridge. `+
        (shown===delta?"The maps agree. Confirm with landmarks.":`The maps differ from that estimate by ${3*Math.abs(shown-delta)} NM. Check landmarks now.`),
        ...options.filter((_,j)=>j!==delta+1));
    }
    if (n%3===2) {
      const [offset,gps2]=[[0],[1,0],[-1,-1],[0,0],[1],[0,0],[-1],[0,1],[0,0]][i%9];
      const {art,desc}=position(offset,{gps2});
      const count=Number(offset===0)+Number(gps2===0);
      const options=[["No GPS position agrees","Look for a symbol directly over the crossing."],
        ["One GPS position agrees","Count each receiver whose symbol sits on the crossing."],
        ["Two GPS positions agree","That takes two receivers placing you over the bridge."]];
      return trial(art,desc,`You see the bridge directly below. GPS 1 puts you ${bridgeOffset(offset)} the bridge. ${gps2==null?"It feeds both displays.":`The tablet uses GPS 2, which puts you ${bridgeOffset(gps2)} the bridge.`} How many receivers agree with your sighting?`,
        options[count][0],(gps2==null?"Both displays use GPS 1. ":`GPS 2 puts you ${bridgeOffset(gps2)} the bridge. `)+
        `GPS 1 puts you ${bridgeOffset(offset)} the crossing. The view outside gives you an independent fix.`,
        ...options.filter((_,j)=>j!==count));
    }
    const {art,desc}=position(i%3-1,{gps2:Math.floor(i/3)%2?0:null,visual:false});
    return trial(art,desc,"The panel and tablet both use GPS for navigation. You started a stopwatch at your last known fix. If you suspect GPS interference, which two clues are independent of GPS?",
      "The bridge in sight and your stopwatch time",
      "Match the river and road to the chart. Compare time from your last known fix with the time you expected. Interference can affect several GPS receivers at once.",
      ["The tablet’s track and your stopwatch time","The tablet gets its track from successive GPS positions."],
      ["The bridge in sight and the panel’s distance","The distance on this map depends on its GPS fix."]);
  }
};

function staticPanel(actual,block,frozen=3000,compare=false) {
  const shown=block?frozen:actual;
  const error=shown-actual;
  const delta=compare?box(2,12,78,error?66:48,shadow,edge,4)+label(41,30,"Both",dim)+
    (error?label(41,50,num(Math.abs(error))+" ft",red,"middle",14)+label(41,70,error>0?"high":"low",red):
      label(41,51,block?"frozen":"match",block?red:blue)):"";
  return {art:plumbing(shown,block)+delta+box(284,12,74,48,shadow,edge,4)+
    label(321,30,"Actual",blue,"middle",14)+label(321,51,num(actual)+" ft",ink,"middle",14),
    desc:`Static port ${block?"blocked":"clear"}. Both altimeters read ${num(shown)} ft. Actual altitude ${num(actual)} ft.`+
      (compare&&error?` Both read ${num(Math.abs(error))} feet ${error>0?"high":"low"}.`:"")};
}
const blocked = {
  source:"PHAK 8 · The altimeters, vertical speed indicator (VSI) and airspeed indicator share a static line in this example.",
  controls:[choice("block","Static port",["Clear","Blocked"],1),range("alt","Actual altitude",2000,4000,100,3500,v=>num(v)+" ft")],
  scene({block,alt}){
    return {...staticPanel(alt,block,3000,true),title:block?"Both frozen at 3,000 ft":"Both follow the pressure change",
      why:block?"Trapped pressure holds both readings steady. The VSI settles to zero. "+
        (alt===3000?"Change altitude to expose the blockage.":`With the pitot clear, airspeed reads ${alt>3000?"low above":"high below"} the blockage altitude. Try moving to the other side of 3,000 ft.`):
        "Both instruments sense outside pressure. A standby dial may share a line with the primary display. Check the system diagram and checklist for your airplane."};
  },
  check(n) {
    const alt=2000+500*(n%5),up=n%2,block=n%3!==2,change=[200,300,400][Math.floor(n/3)%3];
    const {art,desc}=staticPanel(alt+(up?change:-change),block,alt);
    const normal=["VSI tracks the change, airspeed normal","A clear pitot inlet supplies only part of the information you need."];
    const low=["VSI near zero, airspeed reads low","A low reading would fit static pressure that’s too high."];
    const high=["VSI near zero, airspeed reads high","A high reading would fit static pressure that’s too low."];
    const ask=`You’re ${up?"climbing":"descending"} steadily from ${num(alt)} ft. ${desc} The pitot inlet is clear. After the VSI settles, which readings would you expect?`;
    if(!block)return trial(art,desc,ask,normal[0],
      "The static port is open. The VSI follows the pressure change and the airspeed indicator can compare pitot pressure with outside static pressure.",low,high);
    return trial(art,desc,ask,(up?low:high)[0],
      `Trapped pressure holds the VSI at zero. You’re ${change} ft ${up?"above":"below"} the blockage altitude, so that pressure is ${up?"higher":"lower"} than outside pressure. The airspeed indicator subtracts too ${up?"much":"little"} from pitot pressure and reads ${up?"low":"high"}.`,
      up?high:low,normal);
  }
};
export {blocked as static};

const texts=["Heading select","GPS armed","GPS capture","Tracking in calm air"];
function annunciator(h,d,k,guide=false) {
  const nav=k>=2,hdg=k===3?d:h;
  const display=modesDisplay(hdg,d,nav,k===1,h);
  const tag=(x,w,name,color)=>label(x,17,name,color)+line(x,20,w,38,color,1.4);
  return {art:guide?group(display,10,16,0,.944)+tag(132,127,"Active",green)+(k===1?tag(65,71,"Armed",ink):""):display,
    desc:`Autopilot engaged. ${k===1?"GPS in white to the left of ":""}${nav?"GPS":"HDG"} in green beside AP. Heading ${deg(hdg)}, heading bug ${deg(h)}, desired track ${deg(d)}. ALT in green.`};
}
export const modes = {
  source:"PHAK 2 · Garmin Nav III CRG §6 · Simplified display. BUG marks the selected heading. DTK is the desired track.",
  controls:[choice("k","Lateral guidance",["HDG","Arm GPS","Capture","Track"])],
  scene({k}){
    return {...annunciator(90,120,k,true),title:texts[k],
      why:["Green HDG commands the selected heading of 090°. The magenta arrow marks the 120° desired track. Loading the route leaves HDG in control.",
        "White GPS to the left of green HDG means GPS is armed. HDG still commands 090°. Check the intercept and watch for the mode change.",
        "GPS has moved into the green active field. The nose is still at 090°. Look for the turn toward 120° and check that the airplane follows the route.",
        "The airplane has turned to 120° in calm air. The blue bug is still at 090°. Selecting HDG now would command a turn back to the left."][k]};
  },
  check(n) {
    const h=30+30*(n%11),shift=Math.floor(n/4)%2?30:-30,d=h+shift,k=[1,2,0,3][n%4];
    const {art,desc}=annunciator(h,d,k);
    if(k===3) {
      const toBug=shift>0?"left":"right",away=shift>0?"right":"left";
      return trial(art,desc,`In calm air the autopilot is tracking a GPS leg on heading ${deg(d)}. The heading bug is set to ${deg(h)}. If you press the HDG key without moving the bug, what should it command?`,
        `Turn 30° to the ${toBug}`,`The heading is ${deg(d)} and the blue bug is at ${deg(h)}, 30° to the ${toBug}. HDG selects that heading. Check the new mode and the direction of turn.`,
        [`Turn 30° to the ${away}`,"Read the bug relative to the nose at the top of the arc."],
        ["Hold the present heading","The heading bug keeps its old setting when GPS takes over."]);
    }
    const options=[["HDG active, nothing armed","Look beside HDG for a second lateral mode."],
      ["HDG active, GPS armed","An armed GPS mode shows a separate white GPS label."],
      ["GPS active, nothing armed","A magenta course arrow can appear before capture."]];
    const why=["Only HDG appears in the lateral fields. The autopilot commands the selected heading of "+deg(h)+".",
      `HDG still commands ${deg(h)}. White GPS to its left is armed, waiting to capture the course.`,
      `GPS now supplies steering. The nose can still be at ${deg(h)} as the mode changes. Watch for the turn toward ${deg(d)}.`];
    return trial(art,desc,`The GPS route is loaded. Beside AP, the lateral display shows ${["only green HDG","white GPS to the left of green HDG","only green GPS"][k]}. Which lateral modes are active or armed right now?`,options[k][0],
      "On this display the green label immediately left of AP is active. "+why[k],...options.filter((_,i)=>i!==k));
  }
};

const utc=t=>digits(Math.floor(t/60))+digits(t%60)+"Z";
function restriction(start,end,on,off,flip=0,show=false) {
  // The same crossing appears on the map and time strip in Explore.
  // In checks only the unmarked route and four UTC times are given.
  const y=show?80:102,r=show?43:57,left=180-r,right=180+r,bottom=show?140:180;
  const x=t=>left+2*r*(t-start)/(end-start);
  const a=Math.max(start,on),b=Math.min(end,off),overlap=b-a;
  const track=show&&overlap>=0?
    line(x(a),y,x(b),y,red,5)+dot(x(a),y,4,shadow,red,2)+dot(x(b),y,4,shadow,red,2)+
    line((x(a)+x(b))/2,y+3,180,y+13,red,1.2)+
    box(148,y+12,64,21,shadow)+label(180,y+28,overlap+" min",red):"";
  const at=t=>70+2.1*(t-800);
  const strip=show?box(4,153,352,45,shadow,edge,5)+
    label(12,170,"TFR",red,"start",14)+label(12,191,"Route",gold,"start",14)+
    line(70,165,343,165,edge,2)+line(70,186,343,186,edge,2)+
    box(at(on),159,at(off)-at(on),12,"#703f37",red,2)+
    [on,off].map(t=>line(at(t),172,at(t),195,red,1.3,"3 2")).join("")+
    box(at(start),180,at(end)-at(start),12,"#795f32",gold,1)+
    (overlap>0?box(at(a),180,at(b)-at(a),12,red,"none",0):""):"";
  return {art:mapBackground(flip)+badge(127,22,`TFR  ${utc(on)}–${utc(off)}`,red,229)+compassNorth(332,28,.86)+
    dot(180,y,r,"#ef6f5426",red,1.6)+
    many(24,i=>group(line(0,r-3,0,r,red,1),180,y,i*15))+
    line(35,y,325,y,gold,1.5,"4 2")+runwayIcon(34,y)+runwayIcon(326,y)+
    plane(82,y,90,.83)+tick(left,y,4)+tick(right,y,4)+track+
    line(left,y+5,left,bottom-14,steel,1.3)+line(right,y+5,right,bottom-14,steel,1.3)+
    badge(81,bottom,"Enter "+utc(start),ink,136)+badge(279,bottom,"Exit "+utc(end),ink,136)+strip,
    desc:`Restriction ${utc(on)} to ${utc(off)}. Planned entry ${utc(start)}, exit ${utc(end)}.`,overlap};
}
export const avoid = {
  source:"AIM 3-5-3 · This fictional TFR covers your altitude. No exception applies to your flight. All times are UTC.",
  controls:[range("t","Departure time",780,890,1,810,utc)],
  scene({t}){
    const start=t+25,end=t+37;
    const {art,desc,overlap}=restriction(start,end,840,900,0,true);
    const title=overlap>0?`${overlap} min inside the active TFR`:overlap===0?"No time buffer":
      end<840?`Clear ${840-end} min before activation`:`Enter ${start-900} min after expiry`;
    return {art,desc,title,
      why:"You reach the boundary 25 minutes after departure and need 12 minutes to cross. "+
        (overlap>0?"Red marks the part flown while the restriction is active. Reroute or change the timing.":
          overlap===0?"Your crossing touches a time limit. Change the plan to leave a margin.":
          "Allow for wind and delays. Recheck the full NOTAM and any updates.")};
  },
  check(n) {
    const on=720+(n%7)*60+15*(n%4),off=on+45,duration=[10,12,15][Math.floor(n/3)%3];
    const gap=3+n%5;
    const enter=[on-gap,off+gap,on-gap-duration,on+14,on-gap*2-duration,off-gap,off+gap*2][(n+Math.floor(n/7))%7];
    const exit=enter+duration;
    const {art,desc,overlap}=restriction(enter,exit,on,off,n);
    const i=overlap>0?0:enter>off?1:2;
    const options=[["The crossing overlaps the active period","Compare both ends of the crossing with the active period."],
      ["You enter after the restriction ends","Compare your entry time with the end of the restriction."],
      ["You exit before the restriction begins","Compare your exit time with the start of the restriction."]];
    const why=overlap>0?
      `From ${utc(Math.max(on,enter))} to ${utc(Math.min(off,exit))} you’d be inside an active TFR. That’s ${overlap} minutes of overlap. Reroute or change the timing.`:
      `You ${i===1?"enter "+(-overlap)+" minutes after the TFR ends":"exit "+(-overlap)+" minutes before the TFR begins"}. Allow for changes in timing.`;
    return trial(art,desc,`A TFR covers your altitude from ${utc(on)} to ${utc(off)}. You plan to enter at ${utc(enter)} and exit at ${utc(exit)} the same day. How does the crossing fit the active period?`,options[i][0],
      why+" Recheck the full NOTAM for updates.",...options.filter((_,j)=>j!==i));
  }
};

// Use 360 for north so the written arithmetic agrees with the dial.
const reciprocal=a=>a>180?a-180:a+180;
function radialReading(r,course,to) {
  return to?
    `The centered ${deg(course)} TO course points toward the station. A radial points away. ${course>180?"Subtract":"Add"} 180° to get the ${deg(r)} radial.`:
    `A radial points away from the station. Read the centered ${deg(course)} FROM course directly.`;
}
export const radial = {
  source:"PHAK 16 · You’ve identified the VOR. The CDI is centered with a valid TO/FROM indication. Directions are magnetic.",
  controls:[range("r","Aircraft position on radial",30,360,30,60,deg),choice("to","Selected course",["Outbound","Inbound"]),
    range("hdg","Aircraft heading",30,360,30,90,deg)],
  scene({r,to,hdg=90}) {
    const course=to?reciprocal(r):r;
    return {art:vorFace(r,course,hdg),desc:`On radial ${deg(r)}, heading ${deg(hdg)}. Centered ${deg(course)} ${to?"TO":"FROM"}.`,
      title:`On the ${deg(r)} radial`,why:radialReading(r,course,to)+" Change the heading and watch the needle."};
  },
  check(n) {
    const r=30+30*(n%12),to=!!((n+Math.floor(n/12))%2),obs=to?reciprocal(r):r,hdg=(r+[90,120,330,60,270][n%5])%360;
    return trial(vorFace(r,obs,hdg,false),`Heading ${deg(hdg)}, centered CDI with ${deg(obs)} ${to?"TO":"FROM"}.`,
      `You’re heading ${deg(hdg)}. The VOR needle centers with ${deg(obs)} selected and ${to?"TO":"FROM"} showing. Which radial are you on?`,deg(r),radialReading(r,obs,to)+` The nose points ${deg(hdg)}. Changing heading alone leaves the indication unchanged.`,
      [deg(reciprocal(r)),"That radial is on the opposite side of the station."],[deg(hdg),"That’s the airplane’s heading."]);
  }
};

const bankName=b=>b===0?"Wings level":Math.abs(b)+"° "+(b>0?"right":"left")+" bank";
function nightPanel(bank,slope,reference=false) {
  const tilt=slope-bank;
  const lights=tilt?`Town lights ${tilt<0?"rise":"fall"} ${Math.abs(tilt)}° to the right.`:"Town lights appear level.";
  const bar=bank?`The white horizon ${bank>0?"rises":"falls"} ${Math.abs(bank)}° to the right relative to the fixed gold wings.`:
    "The white horizon is parallel to the fixed gold wings.";
  const sight=tilt?Math.abs(tilt)+"° "+(tilt<0?"up":"down")+" to right":"Lights level";
  return {art:nightWindow(bank,slope,reference)+(reference?box(21,145,160,23,shadow)+label(101,161,sight,gold,"middle",14):""),
    desc:lights+" "+bar+(reference?" The dashed horizon guide is parallel to the white bar.":"")};
}
const readBank=b=>b?`The ${b>0?"right":"left"} gold wing is below the white horizon. That’s a ${bankName(b)}.`:
  "Both gold wings line up with the white horizon. The wings are level.";
export const horizon = {
  source:"PHAK 17 · AIM 8-1-5 · The blue guide is a teaching aid. In darkness you may have no visible horizon.",
  controls:[range("slope","Road slope",-15,15,5,-10,v=>v===0?"Level":Math.abs(v)+(v>0?"° down to right":"° up to right")),
    range("bank","Actual bank",-15,15,5,0,bankName),
    choice("reference","Outside view",["Lights only","Show horizon"])],
  scene({bank,slope,reference}) {
    const why=bank&&slope===bank?"The road looks level because you’ve banked to match the hillside.":
      bank===0&&slope?`The lights follow a hillside. Bank ${Math.abs(slope)}° ${slope>0?"right":"left"} and the lights will look level.`:
      !slope?"This road runs level. Change the road slope and watch what happens to the instrument.":
      "The lights follow the slope of the road. Check the attitude indicator against your other instruments.";
    const guide=reference?" The dashed blue horizon stays parallel to the white bar.":"";
    return {...nightPanel(bank,slope,reference),title:bankName(bank),why:readBank(bank)+" "+why+guide};
  },
  check(n) {
    const b=[0,-10,10,-10,0,10][n%6],s=-15+5*(n%7);
    const {art,desc}=nightPanel(b,s);
    return trial(art,desc,`${desc} Other instruments confirm the attitude indication. What is the airplane’s bank?`,bankName(b),
      readBank(b)+" "+(s===b&&b?"The town lights look level because they follow a slope.":"A row of lights can create a false horizon. Cross-check before making a correction."),
      ...[0,-10,10].filter(t=>t!==b).map(t=>[bankName(t),t?`A ${t>0?"right":"left"} bank would put the ${t>0?"right":"left"} wing below the white line.`:"Compare both gold wingtips with the white horizon."]));
  }
};

const gal=g=>g.toFixed(1)+" gal";
function navLog(t,d,f,r,show=true) {
  const gs=30*60/t,min=t*d/30,used=min*r/60,left=Math.max(0,f-used);
  const here=18+308*30/(d+30);
  const dry=here+(326-here)*f/used;
  const short=show&&used>f;
  const map=`<svg x="8" y="6" width="344" height="69" overflow="hidden" aria-hidden="true" focusable="false">`+
    box(0,0,344,69,"#0f2633",edge,6)+
    hills(241,7,.52,-11)+hills(193,66,.38,17)+town(50,9,.57,-25)+town(286,63,.61)+
    river(`M${here+1} -6q-18 17 -5 29t-5 24l-10 25`,5)+
    road("M-5 20L20 24 86 14 162 22 212 37 300 33 349 10",1.3)+
    line(18,33,here,33,dim,1.8)+line(here,33,326,33,gold,1.8,"6 3")+
    (short?line(dry,33,326,33,red,3)+line(dry,23,dry,43,red,2.2):"")+
    runwayIcon(18,33,10,dim,8)+runwayIcon(326,33,52,ink,9)+plane(here,33,90,.81)+
    label((18+here)/2,60,"30 NM",ink,"middle",15)+label((here+326)/2,60,d+" NM to go",gold,"middle",15)+
    `</svg>`;
  const x=g=>20+g*320/24;
  const color=left>=10?green:red;
  const shortage=short?
    box(x(f),144,x(used)-x(f),15,"#672e2a",red,1)+
    many(Math.round((used-f)*2),i=>line(x(f+.5*i),158,x(f+.5*i+.5),145,red,1.3)):"";
  const tank=box(16,140,328,23,shadow,steel,5)+
    (show?(left?box(x(0),144,x(left)-x(0),15,color+"60",color,1):"")+
      box(x(left),144,x(f)-x(left),15,"#563d21",gold,1):
      box(x(0),144,x(f)-x(0),15,blue+"68",blue,1))+shortage+
    many(25,i=>line(x(i),141,x(i),i%6?145:151,metal,.9));
  const key=show?
    line(x(10),135,x(10),166,ink,2)+
    path("M147 132H159L153 139Z",ink,1,ink)+
    label(x(10),187,"10 gal goal",ink,"middle",14)+
    label(18,187,short?(used-f).toFixed(1)+" short":left.toFixed(1)+" left",color,"start",14)+
    label(342,187,"Need "+gal(used),gold,"end",14):
    [0,6,12,18,24].map(v=>label(x(v),185,String(v),dim,"middle",15)).join("");
  return {art:map+
    label(15,97,t+" min flown",ink,"start",15)+
    label(345,97,show?num(gs)+" kt · "+min+" min to go":"Time to go?",gold,"end",14)+
    label(15,122,"Usable now "+gal(f),blue,"start",15)+label(345,122,"Flow "+r+" gal/h",ink,"end",15)+tank+key,
    desc:`Last 30 NM in ${t} minutes. ${d} NM to go. ${gal(f)} usable now, ${r} gallons per hour.`+
      (show?` At ${num(gs)} kt the leg needs ${min} minutes and ${gal(used)}. Target 10 gal on arrival.`:"")};
}
export const fuel = {
  source:"PHAK 16 · Cruise estimate at constant groundspeed and fuel flow. Recalculate if wind or power changes.",
  controls:[range("t","Time for the last 30 NM",15,30,1,20,v=>v+" min"),range("f","Usable fuel now",12,24,1,17,gal)],
  scene({t,f}) {
    const minutes=3*t,used=minutes*10/60,remaining=f-used;
    const title=remaining<=0?(remaining<0?"Fuel would run out en route":"No fuel margin at arrival"):gal(remaining)+" at destination";
    const action=remaining<=0?`You miss your one-hour target. You have only ${6*f} minutes of cruise fuel. Divert to a suitable closer airport and ask for help as needed.`:
      remaining<10?"You miss your one-hour target. Check closer fuel stops now.":"You meet your one-hour target. Recheck the wind, delays and reserve before continuing.";
    return {...navLog(t,90,f,10),title,
      why:`At this speed, 90 NM takes 3 × ${t} = ${minutes} minutes. At 10 gal/h, you use a gallon every 6 minutes. You need ${gal(used)}. ${action}`};
  },
  check(n) {
    // Each 30 NM block burns an exact number of tenths. Rounding the
    // burn and fuel left separately must still give the checkpoint total.
    const [t,r]=[[15,8],[18,9],[20,9],[18,10],[21,8],[15,10],[24,9],[21,10],[24,8],[18,8],[24,10]][n%11];
    const d=n%2?90:60,f=18+Math.floor(n/2)%7,blocks=d/30,min=t*blocks,used=min*r/60;
    const {art,desc}=navLog(t,d,f,r,false);
    const answer=gal(f-used),leg=t*r/60;
    const short=[gal(f-used+leg),"That leaves 30 NM out of the distance ahead."];
    const long=[gal(f-used-leg),"The fuel used on the first 30 NM is already accounted for."];
    const burn=[gal(used),"That’s how much you’ll burn on the way."];
    const hour=[gal(f-r),"That assumes exactly an hour of flying remains."];
    const decimal=[gal(f-r*(Math.floor(min/60)+min%60/100)),"Minutes are sixtieths of an hour. Divide them by 60."];
    const pairs=[[short,decimal],[burn,long],[long,short],[hour,decimal],[long,burn],[decimal,short]];
    // At an hour or other coincidences, substitute a distinct leg error.
    const wrong=[];
    for(const option of [...pairs[(n+Math.floor(n/7))%pairs.length],short,long]) {
      if(option[0]!==answer&&!wrong.some(([v])=>v===option[0]))wrong.push(option);
      if(wrong.length===2)break;
    }
    return trial(art,desc,`You covered the last 30 NM in ${t} minutes. With ${d} NM to go, you have ${gal(f)} usable and burn ${r} gal/h. At this groundspeed and fuel flow, how much should be left at the destination? Ignore further maneuvering.`,
      answer,`${d} NM takes ${blocks} × ${t} = ${min} minutes. At ${r} gal/h that uses ${gal(used)}. Subtract it from ${gal(f)} to get ${answer}. Check that against your planned reserve.`,...wrong);
  }
};
