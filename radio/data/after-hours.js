// The Liberty layout is unchanged after hours. Its training chart calls
// for right traffic on 32 and lists 118.1 as CTAF when Tower is closed.
// The user is told the verified status. Silence alone proves nothing.
import {practice,item,position,moving} from "./practice-kit.js?v=d0f191212a";
import {cherokee,skyhawk,bonanza} from "./traffic.js?v=d0f191212a";
const ref="AIM 4-1-9 · 3-2-5 · AC 90-66C";
const note="You’ve verified the published hours and current notices. Liberty Tower is closed. Use the published CTAF, 118.1.";
const selfAnnounce=["cleared","approved","line up and wait","request taxi","requesting taxi","contact ground",
  "ready for departure","ready for takeoff","traffic please advise","traffic in the area please advise"];
const stop=item("Full stop","full stop|to a stop|landing to a stop");
const downwind=item("Right downwind","right downwind|right hand downwind");
const departure=item("Departing","departing|taking off|taking runway|taking the runway|rolling|on the roll");
const straight=item("Straight out","straight out|straight ahead|straight departure|departing straight");
const noLanding=["go around","touch and go","stop and go","low approach","cleared","departing"];
const noRoll=["taking","crossing","rolling","taking off","entering","departing","on the roll"];
const wait=item("Stay short","holding short|hold short|remaining short|waiting short|staying short");
const lift=["rwy_28r_lu","rwy_28r_md","rwy_28r_rot","upwind_28r"];
const touchdown=["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"];
const ramp=["twy_b_f","twy_b_w","ramp_edge","ramp"];
const outbound=["dep_ahead","dep_west"];
const visitors=[cherokee,skyhawk,bonanza];

function local({id,title,start,topic,find,why,levels=["medium","hard"]},build){
  return practice({id,title,start,station:"ctaf",airportId:"KSQM",runways:{towerClosed:true},topic,ref,levels,
    find:"liberty municipal tower closed after hours part time self announce CTAF 118.1 "+find,why},api=>{
    build(api);
    for(const step of api.run.steps)if(step.evalSpec){
      step.evalSpec.forbid=[...(step.evalSpec.forbid||[]),...selfAnnounce];
    }
  });
}
function rolling(call){
  call("You’ve checked final, the runway and the pattern. It’s clear. Announce your straight-out departure before entering.",
    "departing Runway 28R, straight out",{keywords:[departure,straight],forbid:["holding short","closed traffic","turning","turnout"]},{
      study:["Before taking the runway","Straight out"],goal:"Runway and final clear. Depart straight out.",path:[...lift,...outbound]});
}
function off(call){
  call("Your entire airplane has passed the hold line at Foxtrot. Let other traffic know the runway is clear.",
    "clear of Runway 28R at Foxtrot",{keywords:[item("Clear","clear|off runway|off of runway|vacated"),item("Exit","foxtrot|fox trot")],
      forbid:["still on","not clear","not yet clear","back taxi","taking","entering","crossing","at mike","on mike","at charlie","at delta"]},{
      study:["Past the markings","Clear at F"],goal:"Runway clear at Foxtrot. Taxi to the ramp.",path:ramp});
}
function land(call){
  call("Report turning right base for a full stop.",
    "right base Runway 28R, full stop",{keywords:[item("Right base","right base|right hand base"),stop],forbid:[...noLanding,"downwind","final"]},{
      study:["Turning base","Right base"],goal:"Right base for a full stop.",path:["final_28r"]});
  call("You’re now on final. Announce the full stop when workload permits.",
    "final Runway 28R, full stop",{keywords:[item("Final","final|short final"),stop],forbid:[...noLanding,"base","downwind","clear of"]},{
      study:["On final","Full stop"],goal:"Final for a full stop.",path:touchdown});
  off(call);
}
function midfield(call){
  call("Now you’re abeam midfield on right downwind. Report the leg and your full stop.",
    "midfield right downwind Runway 28R, full stop",
    {keywords:[item("Midfield","midfield|mid field|abeam midfield"),downwind,stop],forbid:[...noLanding,"base","on the 45"]},{
      study:["In the pattern","Right downwind"],goal:"Midfield right downwind for a full stop.",path:["dw_ext","base_28r"]});
  land(call);
}

export const afterHours=[
  local({id:"closed-tower-taxi",title:"Taxi and depart after Tower closes",start:"ramp",topic:"Departures",levels:["easy","medium"],
    find:"FBO ramp taxi via Bravo Mike self announce straight out climb departure west",
    why:"At this fictional airport the same frequency serves Tower during operating hours and CTAF after closing. Check published hours, notices, airspace and the listed CTAF. A quiet frequency alone doesn’t mean Tower is closed."},
    ({call})=>{
      call(note+" You’re at the FBO. Announce your taxi route to Runway 28R via Bravo and Mike.",
        "FBO ramp, taxiing to Runway 28R via Bravo Mike",
        {taxiways:["B","M"],taxiCritical:true,announceTaxi:true,keywords:[item("Position","fbo|f b o|ramp|parking"),item("Taxi","taxi|taxiing")],forbid:noRoll},{
          study:["Tower closed","Bravo to Mike"],goal:"Tower closed. FBO to the runway via Bravo and Mike.",
          path:["ramp_edge","twy_b_w","twy_b_f","twy_b_c","twy_b_d","b_before_m","twy_b_m","hs_28r"]});
      rolling(call);
      call("Six miles out, leaving the local area. Report where you are and where you’re going.",
        "six miles west, departing to the west",{runway:null,runwayCritical:false,travel:"west",
          keywords:[position(6,"west"),item("Leaving","departing|leaving|outbound|clear of the pattern")],forbid:["inbound","returning","closed traffic"]},{
          study:["Clear of the pattern","6 NM west"],goal:"Six miles west and continuing west.",path:["dep_oncourse"]});
    }),
  local({id:"closed-tower-inbound",title:"Arrive after Tower closes",start:"inbound_north",topic:"Arrivals",
    find:"10 mile inbound northwest right pattern join on the forty five 45 degree downwind base final clear foxtrot",
    why:"For this example the chart lists a Class E surface area when the tower closes and right traffic for Runway 28R. Verify both details for the actual airport. Announce each position to other pilots as you reach it."},
    ({call})=>{
      call(note+" You’re ten miles northwest at 2,500 feet. Announce your plan to join the published right pattern for a full stop.",
        "ten miles northwest, two thousand five hundred, inbound for right downwind Runway 28R, full stop",
        {altitude:2500,keywords:[position(10,"northwest"),downwind,stop],forbid:[...noLanding,"straight in","base","outbound"]},{
          study:["Tower closed","10 NM northwest"],goal:"Tower closed. Ten miles northwest at 2,500. Right downwind, full stop.",path:["entry_45"]});
      call("At 1,000 feet, you’ve checked for traffic. Announce the 45° entry to right downwind.",
        "on the forty-five for right downwind Runway 28R, full stop",
        {patternEntry:"diagonal",keywords:[downwind,stop],forbid:[...noLanding,"base","final","midfield"]},{
          study:["Joining","45° entry"],goal:"On the 45° for right downwind. Full stop.",path:["dw_mid"]});
      midfield(call);
    }),
  local({id:"closed-tower-gap",title:"An arrival on the old Tower frequency",start:"hs_28r",topic:"Traffic",
    find:"landing arrival short final holding short at Mike departure before entering runway",
    why:"The inbound call is from another pilot. Let that pilot know you’ll stay short. Even after a runway-clear call, visually check the runway, final and the pattern before announcing your own departure."},
    ({traffic,call})=>{
      const arrival=traffic("final_28r",visitors);
      arrival(note+" There’s an airplane on final.","one mile final Runway 28R, full stop");
      call("You’re holding at Mike and can see the arriving airplane. Announce that you’ll stay short.",
        "holding short of Runway 28R at Mike for landing traffic",
        {runway:null,runwayCritical:false,holdShort:"28R",keywords:[wait,item("Position","at mike|on mike|taxiway mike")],forbid:noRoll},{
          study:["Wait for traffic","Hold at Mike"],goal:"Tower closed. Holding at Mike for the arrival.",moves:[moving("visitor",touchdown,6800)],
          cue:"Watch for the entire aircraft to pass the hold line."});
      arrival("Listen for where the pilot cleared. Look outside before you move.","clear of Runway 28R at Foxtrot");
      rolling(call);
    }),
  local({id:"closed-tower-lap",title:"Right traffic with Tower closed",start:"hs_28r",topic:"Pattern",
    find:"after closing traffic pattern one lap right crosswind downwind midfield full stop",
    why:"The chart for this exercise still specifies right traffic when the tower is closed. Self-announce your plan to stay in the pattern. Keep looking for traffic, including aircraft that aren’t making calls."},
    ({call})=>{
      call(note+" The chart specifies right traffic for Runway 28R. Final and the runway are clear. Announce your departure for one circuit.",
        "departing Runway 28R, right traffic",{keywords:[departure,item("Right pattern","right traffic|right closed traffic|right pattern")],
          forbid:["left traffic","straight out","holding short","leaving"]},{
          study:["Tower closed","Right traffic"],goal:"Tower closed. Depart for one right circuit.",path:lift});
      call("You’re turning right crosswind. Announce the turn.",
        "right crosswind Runway 28R",{keywords:[item("Right crosswind","right crosswind|right hand crosswind")],
          forbid:["leaving","left crosswind","downwind","base","straight out"]},{
          study:["First turn","Right crosswind"],goal:"Turn right crosswind.",path:["crosswind","dw_entry","dw_mid"]});
      midfield(call);
    })
];
