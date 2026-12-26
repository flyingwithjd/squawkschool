// Hard CTAF encounters share the same radio, flight paths and recordings as
// the short drills. Choose the pilots and the interruptions at build time so
// Restart and Previous call reproduce what the student actually heard.
import {patternTraffic,pickTraffic,trafficAt,visitors,spacingArrival} from "./traffic.js?v=87a5d70b4a";

export const fieldChallenges={
  "second-arrival":{title:"Two in the pattern",family:"hold"},
  "departure-slot":{title:"A northbound departure",family:"ramp"},
  "late-merge":{title:"The crowded 45",family:"entry"},
  "change-plans":{title:"A passenger in the pattern",family:"circuit"},
  "missed-exit":{title:"Following a slower airplane",family:"sequence"},
  "busy-base":{title:"A call from the hold line",family:"final"},
  "late-straight":{title:"Another voice on final",family:"sequence"}
};

const rollout=["rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"];
const park=["twy_a_mid","twy_a_w","ramp"];
const takeoff=["rwy_30_lu","rwy_30_mid","upwind_30"];
const taxiOut=["twy_a_e","hs_30"];
const field={runway:"30",runwayCritical:true};
const track=(id,path,removeOnDone=false)=>({id,path,removeOnDone,paceWithStudent:id==="trailing"});

export function busyPattern({key,run,seenTraffic,move,call,report,watchField,part,push,check,start,missedExit}){
  const last=()=>run.steps.at(-1);
  function pilot(){
    const actor=pickTraffic(patternTraffic,seenTraffic);
    seenTraffic.push(actor.call);
    return actor;
  }
  function message(actor,id,phrase){
    return {role:actor.role,trafficId:id,speaker:actor.call,
      text:"Squawk Field traffic, "+actor.spoken+", "+phrase+", Squawk Field."};
  }
  function listen(actor,id,phrase,prompt){
    // These are consecutive transmissions on the same frequency. Keep
    // both cameras and both log entries, with a single stop for our call.
    if(last()?.kind==="listen")last().trafficSequence=true;
    push({id:"hear-"+id+"-"+run.steps.length,kind:"listen",freqKey:"ctaf",prompt,
      broadcast:message(actor,id,phrase)});
  }
  function group(){
    return run.steps.findLast(s=>s.stageTraffic)?.stageTraffic || run.initialTraffic;
  }
  function lead(){
    const label=group().find(t=>t.id==="visitor").label;
    return visitors.find(a=>a.call===label);
  }
  // Add the two later callers to the current roster. Re-staging the
  // arrival at the start of a turn would rewind a live Checkride track.
  function joinTraffic(waiting,behind,node="entry_45"){
    // Some scripts introduce this group one leg earlier while the student
    // is still on crosswind or on the 45. Fly the extra leg from farther out.
    const stage=Math.max(0,run.steps.findLastIndex(s=>s.stageTraffic));
    const joining=run.steps.slice(stage).find(s=>s.kind==="taxi")?.choices[0];
    if(joining?.path.at(-1)==="dw_30"){
      joining.trafficMoves.push(track("trailing",[node]));
      node=node==="entry_45"?"approaching_45":"outer_45";
    }
    group().push(trafficAt(waiting,"holding","runup"),trafficAt(behind,"trailing",node));
  }
  function say(prompt,phrase,spec,goal){
    call("ctaf",prompt,phrase,{...field,...spec});
    last().pilotGoal=goal||prompt;
  }
  function distance(waiting){
    listen(waiting,"holding","holding short Runway 30, how far out are you?","A pilot at the hold line has a question.");
    say("You’re one mile out for a full stop. Answer the waiting pilot with your position and intentions.",
      "one mile final Runway 30, for a full stop",{keywords:check("one mile|1 mile","final","full stop")},
      "One mile from the threshold. Full stop.");
  }
  function land(moves,fromWide=false){
    const exitThree=Math.random()<.5;
    const exit=exitThree?"Alpha 3":"Alpha 2";
    move("Runway clear. Check the exit sign as you turn off.","Land and clear",[...(fromWide?["final_30"]:[]),"short_fin",
      ...(exitThree?["rwy_30_td","rwy_30_a3","clear_a3"]:rollout)],null,null,moves);
    say("Your tail is past the hold line on "+exit+". Make your runway exit call.",
      "clear of Runway 30 on Alfa "+(exitThree?"Three":"Two"),
      {exitTaxiway:exitThree?"A3":"A2",keywords:check("clear|cleared|vacated")},"Clear at "+exit+".");
    last().practicePrompt="Your tail has crossed the hold line. Check the taxiway on the map and report clear.";
  }

  // A full stop with someone departing ahead, a second pilot behind us
  // and a third waiting at Alpha 4. The question comes at one mile only.
  function circuit({change=false,ahead}={}){
    const departing=ahead?null:pilot(),waiting=pilot(),behind=pilot();
    const baseOnly=key==="busy-base";
    if(!ahead){
      const departure=trafficAt(departing,"leaving","upwind_30");
      if(key==="unstable"){
        // We are back on downwind. A new departure is climbing out.
        const downwind=run.steps.pop();
        listen(departing,"leaving","on the go Runway 30","Listen for the aircraft climbing out.");
        last().stageTraffic=[departure];
        push(downwind);
      }else run.initialTraffic=[departure];
    }
    joinTraffic(waiting,behind);
    const changeOnBase=change && Math.random()<.5;
    if(change){
      listen(departing,"leaving","on the go Runway 30","Listen for the departure. You plan a touch-and-go.");
      say("Midfield on right downwind. Announce the planned touch-and-go.",
        "right downwind Runway 30, for a touch and go",{keywords:check("right downwind","touch and go")});
    }
    if(!baseOnly){
      move("Check the traffic on departure and behind you.","Turn right base",["dw_30_ext","base_30"],null,null,[
        ahead?track(ahead.id,rollout):track("leaving",["cross_30","dep_ne"],true),
        track("holding",taxiOut),track("trailing",["dw_30"])]);
      if(ahead)watchField("Watch the arrival clear the runway before turning final.");
      last().arrivalAtc=message(behind,"trailing","right downwind Runway 30, full stop");
    }else{
      listen(departing,"leaving","on the go Runway 30","The airplane ahead is climbing away.");
    }
    if(changeOnBase){
      // The passenger's request supersedes the planned touch-and-go.
      say("Your passenger feels sick. You’ve decided to end the flight. Announce your base leg.",
        "right base Runway 30",{keywords:check("right base"),forbid:["touch and go"]},
        "Passenger unwell. Change to a full stop.");
      last().planChange="Full stop";
    }else report("right base");
    move("Check the approach path and the hold line.","Turn final",["final_30"],null,null,
      baseOnly?[track("leaving",["cross_30","dep_ne"],true),track("holding",taxiOut),track("trailing",["dw_30"])]:
        [track("trailing",["dw_30_ext"]),...(ahead?[track(ahead.id,park,true)]:[])]);
    if(baseOnly)last().arrivalAtc=message(behind,"trailing","right downwind Runway 30");
    if(change && !changeOnBase){
      distance(waiting);
      last().pilotGoal="Passenger unwell. Change to a full stop. One mile from the threshold.";
      last().prompt="Your passenger feels sick. You’ve decided to land. Give the waiting pilot your distance and updated intentions.";
      last().planChange="Full stop";
    }else distance(waiting);
    land([track("trailing",baseOnly?["dw_30_ext","base_30"]:["base_30","final_30"])]);
  }

  // The extended pattern gives the pilot ahead space. Their exit, a call
  // from the queue, and an aircraft joining behind us are independent.
  function follow(from){
    const ahead=lead(),waiting=pilot(),behind=pilot();
    // A routine arrival can miss the exit too. Don't reveal that outcome
    // until the pilot is still on the runway as we approach short final.
    const occupied=key==="occupied" || key==="missed-exit" || missedExit;
    const question=!occupied && key!=="local" && (["late-straight","merge","crosswind"].includes(key) || Math.random()<.55);
    const end=occupied?rollout.slice(0,2):rollout;
    const arrival=from==="straight"?spacingArrival("visitor",...end.slice(1)):
      track("visitor",[...(from==="base"?["final_30","short_fin"]:[]),...end]);
    // The student may already be on the 45. Keep the next pilot outside
    // the entry until the student is on the extended downwind.
    joinTraffic(waiting,behind,"approaching_45");
    move("Keep spacing with the airplane ahead.","Extend downwind",["extend_30"],null,null,
      [arrival,track("holding",taxiOut),track("trailing",["entry_45"])]);
    watchField("Keep track of "+ahead.call+" as you extend. Check the hold line and the 45.");
    if(!occupied && patternTraffic.includes(ahead) && Math.random()<.6)
      last().arrivalAtc=message(ahead,"visitor","clear of Runway 30 on Alfa Two");
    move("Check final before turning.","Fly right base",["wide_base_30"],null,null,
      [track("trailing",["dw_30"]),...(occupied?[]:[track("visitor",park,true)])]);
    listen(behind,"trailing","right downwind Runway 30, full stop","Another pilot joins the pattern behind you.");
    report("right base");
    move("Check the runway and the airplane behind you.","Turn final",
      question?["final_30_2mi","final_30"]:["final_30_2mi"],null,null,
      [track("trailing",["dw_30_ext"])]);
    if(question)distance(waiting);
    else report("final",", full stop");
    if(!occupied){
      land([track("trailing",["base_30","final_30"])],!question);
      return;
    }
    move("Continue monitoring the runway.","Approach the threshold",["final_30","short_fin"],null,null,
      [track("trailing",["base_30"])]);
    part("occupied",false,ahead);
    move("Fly the go-around and rejoin when safe.","Climb away",["low_30","upwind_30","cross_30","dw_30"],null,null,[
      track("visitor",["rwy_30_ex","clear_mid",...park],true),
      track("trailing",["final_30","short_fin"])]);
    watchField("Watch the runway clear as you climb. Find the next arrival before turning downwind.");
    listen(behind,"trailing","short final Runway 30","Check the next aircraft on final.");
    report("right downwind");
    move("Spacing is adequate. Monitor the runway.","Turn right base",["dw_30_ext","base_30"],null,null,
      [track("trailing",rollout)]);
    watchField("Watch the next arrival clear the runway.");
    report("right base");
    move("Scan the hold line.","Turn final",["final_30"],null,null,[track("trailing",park,true)]);
    distance(waiting);
    land();
  }

  // The first "clear" call is not the end of the arrival stream. Either
  // the second pilot lands or they climb away from a touch-and-go.
  function queue(){
    const first=pilot(),second=pilot(),third=pilot();
    const north=key==="departure-slot";
    const touch=Math.random()<.5;
    if(north){
      part("ramp",true,second);
      const taxiCall=run.steps.pop();
      listen(third,"outbound","on the go Runway 30","Check the departure and keep listening for arrivals.");
      listen(first,"first","right base Runway 30","Another pilot is ahead of the downwind traffic.");
      push(taxiCall);
    }else{
      start("hs_30");
      run.initialTraffic=[trafficAt(second,"visitor","dw_30")];
      listen(third,"outbound","on the go Runway 30","A departure is climbing away. Keep listening for arrivals.");
      listen(second,"visitor","right downwind Runway 30","Look for two arrivals before entering.");
      listen(first,"first","short final Runway 30","Listen for the closest aircraft.");
      say("You’re ready at Alpha 4. You see both arrivals. Announce your position and what you’ll do while they land.",
        "holding short Runway 30",{runway:null,holdShort:"30"},"Ready at Alpha 4. Wait for both aircraft.");
    }
    run.initialTraffic.push(trafficAt(first,"first",north?"base_30":"short_fin"),trafficAt(third,"outbound","upwind_30"));
    move("Watch for both aircraft.",north?"Taxi to Alpha 4":"Hold for the first arrival",
      north?["twy_a_w","twy_a_mid","twy_a_a3","twy_a_e","hs_30"]:["hs_30"],null,null,
      [track("first",north?["final_30","short_fin",...rollout]:rollout),
        track("visitor",["dw_30_ext","base_30","final_30","short_fin"]),
        track("outbound",["cross_30","dep_ne"],true)]);
    watchField("Watch the first landing. Keep scanning final.");
    last().arrivalAtc=message(first,"first","clear of Runway 30 on Alfa Two");
    listen(second,"visitor","short final Runway 30","Check which pilot just called clear.");
    say("You’re at Alpha 4. The next arrival is in sight. Update that pilot on your intentions.",
      "holding short Runway 30",{runway:null,holdShort:"30"},"At Alpha 4. Let the second pilot know you’ll wait.");
    last().practicePrompt="One aircraft just cleared. Check final again and update the other pilot from Alpha 4.";
    move("Stay clear until the runway and departure path are safe.","Hold for the second arrival",["hs_30"],null,null,
      [track("visitor",touch?["rwy_30_td","rwy_30_rot","upwind_30"]:rollout),track("first",park,true)]);
    watchField("Track the second aircraft past the threshold.");
    listen(second,"visitor",touch?"on the go Runway 30":"clear of Runway 30 on Alfa Two","Check the departure path again.");
    say("The runway and final are clear and you have safe spacing. Announce your departure "+(north?"to the north.":"for right closed traffic."),
      "taking Runway 30, "+(north?"northbound departure":"right closed traffic"),
      {keywords:check("taking|departing|entering|rolling",north?"north|northbound":"right closed traffic|right traffic|right pattern")},
      north?"Northbound departure. Runway and final clear.":"Right closed traffic. Runway and final clear.");
    move("Check both ways and depart.","Depart Runway 30",takeoff,null,null,
      [track("visitor",touch?["cross_30","dep_ne"]:park,true)]);
    if(north){
      run.altitudeOverride.upwind_30=1000;
      move("You’re past the departure end at pattern altitude.","Leave on the right 45°",["dep_axis","dep_diagonal"]);
      say("Six miles north of the field. Give the pattern traffic a position and departure update.",
        "six miles north, departing the pattern northbound",
        {runway:null,keywords:check("6 miles north","departing|leaving|outbound|northbound|clear of the pattern"),
          departureDirection:"north",forbid:["inbound","remaining in the pattern","returning"]});
    }else{
      move("Join the pattern.","Turn right crosswind and downwind",["cross_30","dw_30"]);
      report("right downwind");
      move("Scan final.","Turn base",["dw_30_ext","base_30"]);
      report("right base");
      move("Check the runway.","Turn final",["final_30"]);
      report("final",", full stop");
      land();
    }
  }

  function challenge(){
    switch(key){
      case "second-arrival":
      case "departure-slot":return queue();
      case "change-plans":
      case "busy-base":
        start(key==="busy-base"?"base_30":"dw_30");
        return circuit({change:key==="change-plans"});
      case "late-merge":{
        const exiting=pilot();
        const ahead=part("merge",true).initialTraffic[0];
        run.initialTraffic.push(trafficAt(exiting,"exiting","clear_mid"));
        const entry=run.steps.pop();
        listen(exiting,"exiting","clear of Runway 30 on Alfa Two","Check who has cleared and who is still in the pattern.");
        push(entry);
        move("You’ve waited for adequate spacing.","Join behind the traffic",["dw_30"],null,null,
          [track(ahead.id,["dw_30_ext","base_30","final_30","short_fin"]),track("exiting",park,true)]);
        watchField("Keep the airplane ahead in sight while joining downwind.");
        listen(lead(),"visitor","short final Runway 30","Check where your traffic is now.");
        say("You see the airplane on final. You’re joining midfield and will widen the gap before turning base.",
          "right downwind Runway 30, extending to follow",{keywords:check("right downwind","extend|extending|follow|following")});
        return follow("short");
      }
      case "late-straight":{
        const away=pilot();
        start("upwind_30");
        run.initialTraffic=[trafficAt(away,"ahead","dw_30")];
        listen(away,"ahead","right downwind Runway 30, full stop","Listen for the aircraft already in the pattern.");
        say("You’ve checked the spacing. Announce your crosswind turn and plan to remain in the circuit.",
          "turning right crosswind Runway 30, remaining in the pattern",
          {keywords:check("right crosswind","in the pattern|closed traffic|staying in|remaining in")});
        move("Keep the other aircraft in sight.","Join right downwind",["cross_30","dw_30"],null,null,
          [track("ahead",["dw_30_ext","base_30","final_30","short_fin",...rollout])]);
        watchField("Watch the pattern traffic land. Check the approach again.");
        last().arrivalAtc=message(away,"ahead","clear of Runway 30 on Alfa Two");
        part("spacing");
        return follow("straight");
      }
      case "missed-exit":
        part("spacing",true);
        return follow("straight");
    }
  }
  return {circuit,follow,challenge};
}
