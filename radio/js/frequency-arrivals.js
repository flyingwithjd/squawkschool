// Initial calls and pattern entries for the shared frequency. The exercise
// fields are at sea level. Distances, like the other traffic tracks, use
// the airport model's compressed scale, not a real navigation display.
// FAA AIM 4-1-9, 4-2-3. AC 90-66C App A and Fig 2. JO 7110.65 3-10-1.
import {point,NM} from "./frequency-motion.js?v=d20f1b508d";

export function inboundStart(w){
  const {field,frame:f}=w;
  const opposite=!!(w.seed%2);
  const straight=field.tower && opposite;
  const overhead=!field.tower && opposite;
  const sector=field.tower?(straight?"southeast":"northeast"):
    field.side==="right"?(overhead?"southwest":"northeast"):(overhead?"northwest":"southeast");
  const station=straight?f.node("inbound_10mi"):field.tower?f.local(636,-636,2500):
    f.node(overhead?"far_side":"inbound_ne");
  const radius=Math.hypot(station.u,station.v);
  const at=nm=>point(station.u*nm*NM/radius,f.center+station.v*nm*NM/radius,2500);
  w.entry={sector,straight,overhead};
  w.expect("inbound");
  w.own.p=at(10);
  w.own.move("inbound",[at(6)],150,()=>{
    // No unattended flight into the towered surface area or the pattern.
    if(w.free){w.finish("Inbound call incomplete",true);return;}
    w.note("Still outside","The initial exchange wasn’t finished. Start again outside the airport and make contact earlier.");
    w.finish("Inbound call incomplete",true);
  });
}

export const inboundRange=w=>Math.round(w.frame.range(w.own.p));
// The assigned reports on final refer to the approach end, while
// inbound bearing and distance are referenced to the airport itself.
export function flightPosition(w,fallback){
  if(w.own.phase==="inbound")return inboundRange(w)+" NM "+w.entry.sector;
  if(w.own.phase==="straightIn"||w.straightFinal){
    const nm=(w.own.p.u-w.frame.end)/90;
    return nm>0?nm.toFixed(1)+" NM final":"Over runway";
  }
  return fallback;
}
const distanceWords=["zero","one","two","three","four","five","six","seven","eight","nine","ten"];

// Entry is tied to the assigned route. A request to land, a readback of
// “make straight in” and a position report are three different actions.
export function entryCue(w,{stage,first,ack,tw,ctaf,rw,pattern}){
  if(!w.entry)return;
  const {sector,straight,overhead}=w.entry;
  const miles=inboundRange(w);
  const info=w.weather.atisWord;
  if(w.need==="inbound"){
    const position=(distanceWords[miles]??String(miles))+" miles "+sector+", two thousand five hundred";
    const where=`${miles} NM ${sector} · 2,500 ft MSL`;
    if(w.field.tower)return stage("Call Tower inbound",where+". Include your landing request and information "+info+".",
      first(position+", inbound full stop with "+info),first(position+", inbound for touch and go with information "+info));
    const join=overhead?"inbound to overfly midfield":"inbound for the forty-five to "+pattern;
    return stage("Announce your arrival",where+(overhead?". Plan to cross above midfield and return on the 45°.":". Plan a 45° entry to "+pattern+"."),
      ctaf(position+", "+join+", "+rw+", full stop"),ctaf(position+", "+join+", "+rw+", touch and go"));
  }
  if(w.need==="entryWeather")return stage("Confirm the ATIS","Tower wants the current information code.",tw("we have information "+info));
  if(w.need==="entryInstruction")return straight?
    stage("Read back the straight-in","Include the runway and where you’ll report. Listen for a separate landing clearance.",
      ack("straight in "+rw+", will report three mile final")):
    stage("Read back the entry","Include the assigned leg, runway and reporting point.",ack("enter right downwind "+rw+", will report midfield"));
  if(w.need==="threeFinal")return stage("Report three-mile final","Report your position and runway. Listen for landing clearance.",
    tw("three mile final "+rw),tw("going around"));
  if(w.need==="continueOne")return stage("Read back the report","Continue and tell Tower where you’ll call again.",
    ack("continuing "+rw+", will report one mile final"));
  if(w.need==="oneFinal")return stage("Report one-mile final","Report now. Be ready to go around if the runway is unavailable.",
    tw("one mile final "+rw),tw("going around"));
  if(w.reportOne)return stage("Continue on final","Report at one mile. Listen for the landing clearance.");
  if(w.need==="overhead")return stage("Crossing above midfield","Report 1,500 ft and the teardrop to "+pattern+". Stay high until clear of the pattern.",
    ctaf("crossing midfield at one thousand five hundred, teardrop for "+pattern+" "+rw));
  if(w.need==="giveSpace"){
    const where=w.merge?.on45?"on the forty-five":"entering downwind";
    return stage("Give way on the 45°","Give the "+w.merge.actor.short+" room. Tell traffic you’re staying outside.",
      ctaf("staying outside the pattern for traffic "+where+", "+rw));
  }
  if(w.need==="on45")return stage("Report the 45°","You’re level at 1,000 ft. Give the entry, direction of downwind and runway.",
    ctaf("on the forty-five for "+pattern+" "+rw));
  if(w.need!=="listen")return;
  if(w.merge)return stage("Spacing for the "+w.merge.actor.short,
    "Let "+w.merge.actor.call+" join ahead. Keep listening"+(w.field.tower?" and report midfield.":"."));
  switch(w.own.phase){
    case "straightIn":return stage("Straight in to "+rw,"Monitor Tower. Report at three miles. You still need a landing clearance.");
    case "approaching":return stage(overhead?"Approach midfield":"Approach the pattern",overhead?
      "Cross at 1,500 ft in this exercise. Watch for traffic at and above pattern altitude.":
      "Watch for traffic. Reach pattern altitude before joining the 45°.");
    case "crossing":return stage("Above the pattern","Stay at 1,500 ft until well clear. Look for merging traffic.");
    case "teardrop":return stage("Return to the 45°","Descend outside the pattern. Level at 1,000 ft before turning back.");
    case "outside":return stage("Stay outside","Watch the other aircraft join ahead of you.");
    case "entry":return stage("Join "+pattern,"Monitor traffic. Report when established at midfield.");
  }
}

export function assignEntry(w){
  // Liberty Tower has already identified itself if it had to ask for
  // the ATIS. Preserve a full address on the first controller call.
  w.order((w.contact?"enter":"arrival")+(w.entry.straight?"Straight":"Pattern"),"entryInstruction");
}

export function startApproach(w){
  const {own:p,frame:f,entry:e}=w;
  w.expect("listen");
  if(e.straight){
    w.note("Straight-in","You were assigned a three-mile report. Runway traffic still determines when Tower can clear you to land.");
    const intercept=Math.min(686,(p.p.u+f.end+270)*.5);
    p.move("straightIn",[point(intercept,f.center,1600),point(f.end+270,f.center,980)],69,()=>{
      w.straightFinal=true;
      w.expect("threeFinal");
      w.updateFinal(66);
    });
    return;
  }
  const turn=point(-252,f.down+f.side*252,1000);
  const outer=point(-335,f.down+f.side*335,1000);
  const join=()=>{
    w.merge=null;
    if(!w.field.tower)w.expect("on45");
    p.move("entry",[point(-30,f.down+f.side*30,1000),point(0,f.down,1000),point(31,f.down,1000)],35,()=>{
      if(w.need==="on45")w.missed("45° entry");
      w.beginDownwind(true);
    });
  };
  const check=()=>{
    // A pilot already on the 45 or joining from crosswind has priority.
    // Do the waiting *outside*, well clear of pattern traffic.
    const traffic=[...w.planes.values()].find(a=>["arriving","joiningDownwind","crosswind","around"].includes(a.phase)||
      a.closed&&["climb","rolling"].includes(a.phase));
    if(traffic){
      w.merge={actor:traffic.actor,on45:traffic.phase==="arriving"};
      w.note("Merge delayed",traffic.actor.call+" was already entering. You left room to join behind it.");
      if(w.field.tower){
        // Establish spacing while still en route to the assigned leg.
        p.move("approaching",[turn],44,join);
        return;
      }
      w.expect("giveSpace");
      // Remain well outside the pattern at the same altitude. Tangents
      // at both endpoints point along the 45, so the merge delay never
      // causes a turn back through the inbound track.
      const outside=Array.from({length:48},(_,i)=>{
        const a=(i+1)*Math.PI/24;
        const across=48*(1-Math.cos(a)),along=48*Math.sin(a);
        return point(outer.u+across+along,outer.v+f.side*(across-along),1000);
      });
      p.move("outside",[...outside,turn],42,()=>{
        if(w.need==="giveSpace")w.missed("spacing");
        w.expect("listen");
        join();
      });
    }else p.move("approaching",[turn],10,join);
  };
  if(!e.overhead){
    p.move("approaching",[point(-234,outer.v+f.side*172,1430),point(-434,outer.v+f.side*99,1000),outer],58,check);
    return;
  }
  w.note("Far-side arrival","You planned to cross above the pattern, descend outside and return on the 45°.");
  const high=u=>point(0,f.side*u,1500);
  p.move("approaching",[f.node("approach_high"),high(-65)],62,()=>{
    w.expect("overhead");
    p.move("crossing",[high(99)],20,()=>{
      if(w.need==="overhead")w.missed("midfield crossing");
      w.expect("listen");
      // Stay high past downwind. Complete the descent and fly level
      // before bending back onto the same 45 as a near-side arrival.
      const v=f.side*696;
      p.move("teardrop",[f.node("beyond_pattern"),point(0,f.side*575,1000),
        point(0,v,1000),point(-135,v+f.side*80,1000),point(-338,v,1000),
        point(-397,f.side*562,1000),outer],83,check);
    });
  });
}
