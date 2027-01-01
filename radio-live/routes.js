import {point} from "../radio/js/frequency-motion.js?v=3cd1d0f8c5";
import {inboundRange,assignEntry,startApproach} from "../radio/js/frequency-arrivals.js?v=3cd1d0f8c5";
import {draw} from "./channel.js?v=3cd1d0f8c5";
import {trackHeading} from "./radar.js?v=3cd1d0f8c5";

const rad=Math.PI/180;
const sectors=["north","northeast","east","southeast","south","southwest","west","northwest"];
export function radial(w,a=w.own){
  const {x,z}=w.frame.relative(a.p);
  return (Math.atan2(x,-z)/rad+360)%360;
}
export function sector(w,a=w.own){return sectors[Math.round(radial(w,a)/45)%8];}
export const distanceNM=(a)=>a.w.frame.range(a.p);
export const compassName=degrees=>String(Math.round(degrees)%360||360).padStart(3,"0");
const pointAt=(w,d,b,ft)=>w.frame.fromField(d*w.frame.nm*Math.sin(b*rad),-d*w.frame.nm*Math.cos(b*rad),ft);

// Free flight keeps the original clock and traffic after departure.
// With no controller contact the aircraft stays outside, including when
// the student leaves the radio running or goes back for the weather.
export function orbitOutside(w,phase="inbound"){
  const a=w.own;
  const course=(a.hdg-w.frame.angle)*rad;
  // Put the center of the turn on the side farther from the field.
  const {u,v}=w.frame.deltaCenter;
  const clockwise=(a.p.u-u)*Math.cos(course)+(a.p.v-v)*Math.sin(course)>=0?1:-1;
  const radius=w.frame.nm*.5,route=[];
  for(let i=1;i<=80;i++){
    const angle=i*Math.PI/40;
    const fwd=radius*Math.sin(angle),right=clockwise*radius*(1-Math.cos(angle));
    route.push(point(a.p.u+fwd*Math.sin(course)+right*Math.cos(course),
      a.p.v-fwd*Math.cos(course)+right*Math.sin(course),2500));
  }
  a.move(phase,route,95,()=>orbitOutside(w,phase));
}
function checkIn(w,handedOff){
  const a=w.own,f=w.frame,field=w.field;
  w.navigation=null;
  w.returning=false;
  w.outbound=false;
  const straight=!!field.tower&&a.p.u>f.end&&Math.abs(a.p.v-f.center)<1.85*f.nm;
  const overhead=!field.tower&&(a.p.v-f.center)*f.side<0;
  w.entry={sector:sector(w),straight,overhead,returning:true};
  w.contact=w.air.short=false;
  const d=distanceNM(a);
  if(d>7.6){
    const end=pointAt(w,7.5,radial(w),2500);
    a.move("inbound",[end],Math.max(65,(d-7.5)*27),()=>orbitOutside(w));
  }else orbitOutside(w);
  if(handedOff)w.order("returnTower","fromRadar");
  else if(w.station==="departure")w.expect("tune");
  else w.expect("inbound");
  w.note("Back inbound","Report your present position, altitude and intentions. Local traffic has kept moving since you left.");
}
// Controls only own navigation after release, outside the circuit. Track
// changes never grant an entry or interrupt an assigned vector/handoff.
export function canSteer(w){
  return !!(w.free&&w.navigation&&!w.done&&!w.pending&&!w.returnHandoff&&!w.radar&&
    w.own.phase==="returning"&&w.need==="listen");
}
const innerLimit=w=>Math.max(4,(w.field.delta?.radius||0)+1.75);
export function steer(w,command){
  if(!canSteer(w)||!["left","right","straight","return"].includes(command))return false;
  const a=w.own,distance=distanceNM(a);
  if(command==="return"){
    if(["home","exit"].includes(w.navigation.mode))return false;
    if(w.navigation.mode==="boundary"){
      checkIn(w,false);
      return true;
    }
    // Leave room for a level, rate-limited turn outside the pattern.
    if(distance<innerLimit(w)){
      w.navigation={mode:"exit",heading:radial(w)};
      trackHeading(w,"returning",radial(w),2500,{speed:5,rate:20,
        seconds:Math.ceil((innerLimit(w)-distance)*18)+2,end:()=>turnHome(w,false)});
    }else turnHome(w,false);
  }else{
    const base=w.navigation.mode==="manual"?w.navigation.heading:a.hdg;
    const heading=command==="straight"?Math.round(a.hdg)%360:
      (Math.round(base)+(command==="left"?330:30))%360;
    w.navigation={mode:"manual",heading};
    // With no arrival callback trackHeading renews the same heading
    // from the aircraft's actual position. A turn replaces the old
    // outbound track, including its automatic return callback.
    trackHeading(w,"returning",heading,2500,{speed:3.2,rate:20});
  }
  w.changed();
  return true;
}
function turnHome(w,handedOff){
  w.navigation={mode:"home"};
  const a=w.own,h=(radial(w)+180)%360;
  const change=Math.abs((h-a.hdg+540)%360-180);
  const time=Math.max(4,Math.ceil(change/3.7)+1,Math.ceil(Math.abs(2500-a.p.ft)/24));
  trackHeading(w,"returning",h,2500,{seconds:time,speed:3.2,rate:24,end:()=>{
    const distance=distanceNM(a);
    if(distance<=10.45){checkIn(w,handedOff);return;}
    const dest=pointAt(w,10,radial(w),2500);
    // Compress the cruise leg on long manual excursions. Keep the
    // turn, continuous path and last ten miles of the arrival intact.
    a.move("returning",[dest],Math.min(180,Math.max(8,(distance-10)*9)),()=>checkIn(w,handedOff));
  }});
}
export function beginReturn(w,handedOff=false){
  const a=w.own;
  w.expect("listen");
  w.returning=true;
  w.returnPlan=null;
  w.navigation={mode:"outbound",heading:radial(w)};
  w.visitedOutside=(w.visitedOutside||0)+1;
  w.returnHandoff=handedOff;
  w.outbound=false;
  w.lead=w.question=w.merge=w.entry=null;
  w.accepted=w.sequenced=w.reported=w.waiting=w.takingOff=false;
  w.plan=w.afterTouch=null;
  w.note(handedOff?"Direct "+w.field.short:"Practice area",handedOff?"You asked for a return. Watch for the handoff back to Tower.":w.pilot?"You have your own navigation. Tap the map to steer or choose Return for an inbound call.":
    "You can turn left or right, or choose Return to head back for an inbound call. Without input, the airplane will turn back automatically.");
  if(handedOff)turnHome(w,true);
  else{
    // A westbound departure can start southwest of midfield. Maintain
    // the selected outbound course to the ten-mile call area instead
    // of automatically turning to the aircraft’s current radial.
    const d=distanceNM(a),bearing=radial(w),angle=(a.hdg-bearing)*rad;
    const keepCourse=(!w.field.tower||d>8.3)&&Math.cos(angle)>.25;
    const direction=sectors.indexOf(w.depart);
    const heading=w.pilot?direction>=0?direction*45:a.hdg:keepCourse?a.hdg:bearing;
    // Start the turn just inside ten miles. The airplane keeps moving
    // outward during the first quarter turn.
    const leg=keepCourse&&d<9.8?Math.sqrt(9.8**2-(d*Math.sin(angle))**2)-d*Math.cos(angle):0;
    // A late release can already be beyond the usual turn point.
    // Leave time to select a course at every non-directed release.
    const seconds=Math.max(25,Math.round(keepCourse?leg*15:(9.5-d)*13));
    w.navigation.heading=heading;
    if(w.pilot){
      w.navigation={mode:"manual",heading,altitude:2500};
      trackHeading(w,"returning",heading,2500,{rate:20,speed:3.2});
      return;
    }
    w.navigation.autoAt=w.now+seconds;
    trackHeading(w,"returning",heading,2500,{seconds,rate:20,speed:6,
      end:()=>turnHome(w,handedOff)});
  }
}

// Alternate entry (AC 90-66C, App A). A high transit alone does not
// close the pattern. Aircraft on the 45 and in the circuit go first.
export function crossingClear(w){
  return !w.field.tower&&!w.runway&&!w.slot&&![...(w.addressees||w.planes).values()].some(a=>
    ["arriving","crosswind","around","joiningDownwind","downwind","base","final",
     "climb","entering","rolling","ready","hold","taxi","joining","runup"].includes(a.phase));
}
export function crossMidfield(w){
  const f=w.frame;
  const seconds=Math.max(59,Math.round(w.frame.range(w.own.p)*30));
  w.own.move("entry",[point(0,f.center,1000),point(0,f.down,1000),point(55,f.down,1000)],seconds,()=>{
    w.note("Direct midfield","You crossed level at pattern altitude with no conflicting traffic on the 45° or in the pattern.");
    w.beginDownwind(true);
  });
}
export function approachMidfield(w){
  const {entry:e,own:a,frame:f}=w;
  e.direct=true;e.overhead=false;
  w.expect("listen");
  const gate=point(0,f.center-f.side*3*f.nm,1000);
  // The initial report doesn't reserve an entry. Reassess at about
  // five miles, and once more before crossing at pattern altitude.
  const check=()=>{
    if(crossingClear(w))return true;
    e.direct=false;e.overhead=true;e.closerReported=false;
    startApproach(w);
    w.note("Traffic on the entry","You yielded before midfield. Announce the revised plan to cross above the pattern at 1,500 ft and return on the 45°.");
    w.expect("reviseEntry");
    // This is a pilot report, never a clearance. If a call is missed,
    // keep flying the higher route and prompt the usual overhead call.
    w.after(29,()=>{if(w.entry===e&&w.need==="reviseEntry")w.missed("change of entry");});
    return false;
  };
  const distance=f.range(a.p);
  a.move("approaching",[gate],Math.max(23,(distance-3)*9),()=>{if(check())crossMidfield(w);});
  if(distance>5)w.after((distance-5)*9,()=>{
    if(w.entry===e&&e.direct&&a.phase==="approaching")check();
  });
}

// A return starts from the actual sector of departure. Route to the
// correct side of the airport outside the pattern before joining the
// usual entry. No runway crossing at traffic pattern altitude.
export function returningEntry(w,direct=false){
  const approach=()=>direct?approachMidfield(w):startApproach(w);
  if(!w.entry?.returning||w.entry.straight){approach();return;}
  const a=w.own,f=w.frame,far=w.entry.overhead;
  const origin=radial(w);
  const gate=far?point(0,f.center-f.side*5*f.nm,2500):point(-f.nm,f.down+f.side*3*f.nm,2500);
  const {x,z}=f.relative(gate);
  const aim=Math.atan2(x,-z)/rad;
  const turn=(aim-origin+540)%360-180;
  const steps=Math.max(1,Math.round(Math.abs(turn)/10));
  const path=[];
  for(let i=1;i<=steps;i++){
    const bearing=origin+turn*i/steps;
    const distance=distanceNM(a)*(1-i/steps)+8.4*i/steps;
    path.push(pointAt(w,distance,bearing,2500));
  }
  w.expect("listen");
  if(Math.abs(turn)<10){approach();return;}
  // Include both the radial leg and the arc. A wider return requires
  // more time to reach the same arrival gate without a speed jump.
  const d=distanceNM(a),length=Math.hypot(d-8.4,(d+8.4)*.5*turn*rad);
  a.move("reposition",path,Math.max(14,Math.abs(turn)*.77,length*5.25),approach);
}
export function updateEntry(w){
  if(w.navigation?.mode==="manual"&&w.own.phase==="returning"){
    const d=distanceNM(w.own),limit=innerLimit(w),bearing=radial(w);
    const inward=Math.cos((bearing-w.own.hdg)*rad)<0;
    const aimingIn=Math.cos((bearing-w.navigation.heading)*rad)<0;
    // Don't infer an inbound call from a heading change. Circle on
    // the outside of the field until the pilot chooses another course
    // or starts an arrival. Keep the steering controls live in the turn.
    // A pilot can select an outward heading just before the orbit
    // reaches its tangent. Allow the turn to finish within the buffer.
    if(d<=limit&&inward&&(aimingIn||d<=limit-.65)){
      w.navigation={mode:"boundary"};
      orbitOutside(w,"returning");
    }
  }
  if(w.own.phase!=="inbound")return;
  if(w.entry)w.entry.sector=sector(w);
  if(w.outsideUntil&&w.now>=w.outsideUntil&&!w.air.busy&&!w.pending){
    w.outsideUntil=null;
    assignEntry(w);
  }
}
export function inboundOrder(w){
  const busy=w.runway||w.ahead||[...w.planes.values()].some(a=>["arriving","downwind","base","around","transit"].includes(a.phase));
  if(w.free&&busy&&draw(w,"busy-entry",w.legs+(w.visitedOutside||0))<.46){
    w.order(draw(w,"delta",w.legs)<.5?"waitOutside":"continueDelta","outsideAck");
  }else assignEntry(w);
}
export function handleEntry(w,p){
  switch(p.act){
    case "returnHome":
      if(w.own.phase==="outbound")beginReturn(w);
      if(canSteer(w))steer(w,"return");
      if(p.plan)w.returnPlan=p.plan;
      break;
    case "inbound":
      w.returnPlan=null;
      w.plan=p.plan;
      if(!w.field.tower)returningEntry(w,p.direct);
      else if(!p.atis)w.order("check"+w.info,"entryWeather");
      else inboundOrder(w);
      break;
    case "entryWeather":w.gettingWeather=false;inboundOrder(w);break;
    case "entryInstruction":returningEntry(w);break;
    case "outsideAck":
      // The inbound call is complete. Replace the unattended approach
      // timeout with a holding track until Tower actually has room.
      orbitOutside(w);
      w.expect("listen");
      w.outsideUntil=w.now+10+Math.floor(draw(w,"deltaTime",w.legs)*14);
      w.note("Outside the Delta","You acknowledged the restriction. Tower will call you back for entry.");
      break;
    default:return false;
  }
  return true;
}
