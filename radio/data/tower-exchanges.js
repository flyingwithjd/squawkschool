// Short flights with a change of instruction or a second pilot decision.
// The same scripts feed the practice pool, recordings and worked examples.
import {practice,item,runway,land,takeoff,hold,moving} from "./practice-kit.js?v=d0f191212a";
import {cherokee,skyhawk,bonanza,cirrus} from "./traffic.js?v=d0f191212a";
const local="KSQM",regional="KSQR";
const first=["easy","medium"],mixed=["medium","hard"],hard=["hard"];
const surface="AIM 4-3-18 · JO 7110.65 3-7-2";
const pattern="AIM 4-3-2 · JO 7110.65 3-8-1 · 3-10";
const departure="AIM 4-3-10 · JO 7110.65 3-9";
const radio="AIM 4-2-2 · 4-2-3 · Pilot/Controller Glossary";
const ground=(config,script)=>practice({airportId:local,station:"ground",topic:"Taxi",levels:mixed,established:true,ref:surface,...config},script);
const tower=(config,script)=>practice({airportId:local,station:"tower",topic:"Tower",levels:mixed,established:true,ref:pattern,...config},script);
const noEntry=["cleared for takeoff","cleared to land","line up","rolling","taking the runway","taking off","cross","crossing","entering the runway"];
const noTakeoff=["holding short","hold short","line up","cleared to land","unable","negative","not ready","cancel"];
const noLand=["cleared","landing now","touch and go","low approach"];
const request=item("Request","request|requesting|would like|like to|can we|could we|may we|looking for");
const full=item("Full stop","full stop|full stop landing|to land|landing to a stop");
const taxi=item("Taxi","taxi|taxiing|ready to taxi");
const ramp=item("Ramp destination","ramp|fbo|f b o|fixed base operator|parking");
const training=item("Pattern work","closed traffic|pattern work|remain in the pattern|stay in the pattern|traffic pattern|touch and goes|touch and gos");
const ready=item("Ready","ready|ready for departure|ready to go");
const no=item("Unable","unable|negative|cannot|can t|can not|won t|will not|not able");
const go=item("Go around","go around|going around|on the go");
const heading=item("Runway heading","runway heading|straight ahead");
const right=item("Right turn","right");
const stop=item("Full length","full length|whole runway|entire runway|full runway");
const park=["twy_b_f","twy_b_w","ramp_edge","ramp"];
const east=["twy_b_d","b_before_m","twy_b_m","hs_28r"];
const lift=["rwy_28r_lu","rwy_28r_md","rwy_28r_rot","upwind_28r"];
const landPath=["short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_ex","clear_f"];
const route=(taxiways,spec={})=>({taxiways,taxiCritical:true,forbid:noEntry,...spec});
function towerTransfer(reply){
  reply("At the hold line, confirm the new frequency. Stay short of the runway.",
    "Tower one one eight point one",{freq:"118.1",freqCritical:true,forbid:[...noEntry,"monitor","ground"]},{
      study:["At the hold line","Tower 118.1"],goal:"Copy the handoff to Tower."});
}
function clearToLand(reply,path=landPath){
  reply("Read back your landing clearance. Include the runway.",
    "Runway 28R, cleared to land",{...runway,keywords:[land],forbid:["option","touch and go","go around","unable","request","hold short","continue"]},{
      study:["Landing clearance","Cleared to land"],path,goal:"Full stop."});
}
function clearToGo(reply,options={}){
  reply("Read back the takeoff clearance with your assigned runway.",
    "Runway 28R, cleared for takeoff",{...runway,keywords:[takeoff],forbid:noTakeoff},{
      study:["Cleared to depart","Takeoff"],path:lift,goal:"Depart from Mike.",...options});
}
function holdHere(reply,options={}){
  reply("Acknowledge the hold with the runway. Stay behind the hold line.",
    "hold short of Runway 28R",{holdShort:"28R",forbid:noEntry},{
      study:["At the hold line","Hold short"],goal:"Remain clear of the runway.",...options});
}

export const groundExchanges=[
  ground({id:"busy-ground",title:"Ground says stand by",start:"ramp",levels:first,established:false,ref:radio+" · STAND BY",
    find:"busy ground stand by standby quiet listening no reply initial call student pilot taxi ramp information",
    why:"Ground heard you. Leave the frequency open and stay on the ramp. There’s no readback of “stand by” to make here. If a long interval passes without a reply, call again."},
    ({call,hear,reply,weather})=>{
      call("You’re at the FBO with information "+weather.atisWord+". Ask Ground for taxi to fly closed traffic.",
        "FBO ramp, information "+weather.atisWord+", request taxi for closed traffic",
        {atis:true,keywords:[ramp,taxi,training],forbid:noEntry},{
          study:["Before taxi","FBO · "+weather.atisWord],goal:"FBO. Closed traffic with "+weather.atisWord+".",answer:"Squawk Ground, stand by"});
      hear("Stand by. Leave the frequency clear and wait here for Ground to call you back.",
        "Runway 28R, taxi via Bravo, Mike").pauseMs=2500;
      reply("Ground has called back. Confirm the runway and route, or ask for step-by-step directions.",
        "Runway 28R, taxi via Bravo Mike",route(["B","M"],runway),{
          study:["Ground calls back","Bravo → Mike"],goal:"Taxi to the runway hold line.",
          path:["ramp_edge","twy_b_w","twy_b_f","twy_b_c",...east],answer:"contact Tower one one eight point one"});
      towerTransfer(reply);
    }),
  ground({id:"return-runup",title:"Return to parking after run-up",airportId:regional,start:"runup",levels:first,
    find:"rough engine maintenance check cancel departure return ramp run up pad request taxi back FBO unable",
    why:"You can taxi safely, but the airplane needs a maintenance check. Ground needs your location and new destination. Wait for a new route before leaving the run-up pad."},
    ({update,reply})=>{
      update("Your run-up is unsatisfactory. You can taxi safely. Tell Ground you’re at run-up and request a return to the FBO.",
        "at the run up area, request taxi back to the FBO",
        {keywords:[item("Location","run up|runup"),item("Return","return|back to|taxi to|back for"),ramp],forbid:[...noEntry,"ready for departure","ready for takeoff"]},{
          study:["Change of plan","Run-up → FBO"],goal:"At the run-up area. Ask to return to the FBO.",answer:"taxi to the ramp via Bravo"});
      reply("Confirm your destination and the taxiway back to parking.",
        "ramp via Bravo",route(["B"],{keywords:[ramp]}),{
          study:["Back to parking","Bravo to ramp"],path:["twy_b_d","twy_b_c",...park],goal:"Return via the assigned taxiway."});
    }),
  ground({id:"stop-on-bravo",title:"Ground stops you on Bravo",start:"twy_b_c",airportId:regional,
    find:"amended taxi hold position stop now crossing vehicle taxi route continue resume Mike",
    why:"You were taxiing to the runway when Ground stopped you for traffic. Hold position means stop where you are. The original taxi route does not give you permission to start moving again."},
    ({hear,reply})=>{
      hear("You are taxiing on Bravo at Charlie. Listen for a change from Ground.","hold position, vehicle crossing ahead");
      reply("You’ve stopped. Confirm the instruction before making any other move.",
        "holding position",{keywords:[hold],forbid:[...noEntry,"hold short","holding short","continuing","taxi via"]},{
          study:["Stop here","Hold position"],goal:"Stopped on Bravo at Charlie.",answer:"vehicle clear, Runway 28R, taxi via Bravo, Mike"});
      reply("Ground has issued a new taxi instruction. Confirm your runway and route.",
        "Runway 28R, taxi via Bravo Mike",route(["B","M"],runway),{
          study:["Vehicle clear","Bravo → Mike"],goal:"Taxi to the hold line.",path:east,answer:"contact Tower one one eight point one"});
      towerTransfer(reply);
    }),
  ground({id:"ask-distance",title:"How much runway is available?",start:"twy_b_c",ref:"AIM 4-3-10 · JO 7110.65 3-7-1",
    levels:hard,runways:{tower:21,intersection:"B16"},
    find:"intersection departure bravo sixteen B16 distance remaining length available feet decline request full length",
    why:"You can ask for the measured runway available from an intersection. Your instructor has already set a full-length requirement for today’s conditions. A distance report by itself gives no taxi or takeoff authority."},
    ({hear,reply})=>{
      hear("You’ve stopped on Bravo at Charlie. Ground offers a shortcut.","can you accept Runway 28R at Bravo one six?");
      reply("Before deciding, ask how much runway is available from Bravo 16.",
        "say runway length available at Bravo one six",
        {departurePoint:"B16",requirePoint:true,keywords:[item("Ask for distance","distance available|runway available|length available|runway remaining|how much runway|how many feet|runway length|distance remaining|available distance|available runway")],forbid:[...noEntry,"affirmative","we can accept"]},{
          study:["Intersection offer","Ask for length"],goal:"Ask for the available distance at Bravo 16.",answer:"Runway 28R at Bravo one six, intersection departure, three thousand six hundred feet available"});
      reply("The reported length is less than you planned to use today. Decline the intersection and ask for full length.",
        "unable intersection, request full length",{keywords:[no,stop],forbid:[...noEntry,"can accept","affirmative"]},{
          study:["Check performance","3,600 ft available"],goal:"Decline the intersection. You need full length.",answer:"Runway 28R, taxi via Bravo, Mike"});
      reply("Read back the runway and taxi route to full length. Stop at the runway hold line.",
        "Runway 28R, taxi via Bravo Mike",route(["B","M"],runway),{
          study:["Full length","Bravo → Mike"],goal:"Taxi for full length.",path:east});
    }),
  ground({id:"missed-exit-ground",title:"Wrong turn avoided",airportId:regional,start:"twy_b_join",topic:"Help",
    find:"unsure taxi route hold on bravo verify confirm taxiway Charlie Foxtrot clarify before turn",
    why:"You have stopped before the intersection. Ask about the specific turn that is unclear. You still need a separate runway crossing clearance after reaching a runway hold line."},
    ({update,reply})=>{
      update("You’re stopped on Bravo just before Foxtrot. You’re uncertain where to turn. Give Ground your position and ask them to confirm the taxiway.",
        "holding on Bravo short of Foxtrot, verify the turn",
        {keywords:[item("Stopped","holding|stopped|stopping|hold position|stationary"),item("On Bravo","on bravo|bravo short|bravo at|on b"),item("At Foxtrot","foxtrot|fox trot"),item("Clarify","verify|confirm|say again|which turn|where do we turn|where to turn|which taxiway|where should we turn|where should i turn")],
          forbid:[...noEntry,"turning now"]},{
          study:["Uncertain turn","Bravo at Foxtrot"],goal:"Stopped on Bravo short of Foxtrot. Clarify the turn.",answer:"turn right on Foxtrot, hold short of Runway 28R"});
      reply("Read back the turn and the runway where you must stop.",
        "right on Foxtrot, hold short of Runway 28R",route(["F"],{holdShort:"28R",keywords:[right],forbid:[...noEntry,"left on","turn left","turning left"]}),{
          study:["Turn confirmed","Hold short 28R"],goal:"Stop at the first runway.",path:["twy_b_f","hs_28r_f"]});
    }),
  ground({id:"wait-for-runup",title:"Ask to use the run-up pad",start:"twy_b_d",
    find:"run-up area magneto before takeoff request runup pad advise ready taxi to mike ground",
    why:"In this exercise Ground expects a readiness report after your checks. Stay on Ground until directed to change frequency. Being ready to taxi out of the pad is separate from a takeoff clearance."},
    ({update,reply})=>{
      update("On Bravo at Delta, you still need to run up. Ask Ground for the run-up area before you reach Mike.",
        "request the run up area",{keywords:[request,item("Run-up","run up|runup|run ups|engine checks")],forbid:[...noEntry,"ready for departure"]},{
          study:["Before Mike","Request run-up"],goal:"Request a stop for run-up.",answer:"taxi to the run up area via Bravo, advise when ready"});
      reply("Confirm the route to the pad and the report Ground expects.",
        "run up area via Bravo, will advise when ready",route(["B"],{forbid:[...noEntry,"to the ramp","to parking","to the runway"],keywords:[item("Report ready","advise ready|advise when ready|report ready|report when ready|call when ready|call you when ready|call ready|call when we re ready")]}),{
          study:["Taxi to the pad","Advise when ready"],goal:"Confirm the stop and future report.",path:["runup"]});
      update("Checks complete. Tell Ground where you are and that you’re ready to continue taxiing.",
        "run up area, ready to taxi",{keywords:[ready,item("Location","run up|runup")],forbid:[...noEntry,"not ready","will advise"]},{
          study:["Checks complete","Ready to taxi"],goal:"Report ready at run-up.",answer:"Runway 28R, taxi via Mike"});
      reply("Confirm the taxiway and the runway. Stop before entering the runway.",
        "Runway 28R, taxi via Mike",route(["M"],runway),{
          study:["To the runway","Via Mike"],goal:"Taxi to the hold line.",path:["twy_b_m","hs_28r"]});
    })
];

const follow=item("Follow","follow|following|behind");
const extend=item("Extend downwind","extend downwind|extending downwind|extend right downwind|extending right downwind|continue downwind|continuing downwind");
const report=item("Future report","report|will report|call you|we ll call|i ll call|call midfield|call base");
const base=item("Base turn","turn base|turning base|turn right base|turning right base|right base now|base now");
const dw=item("Right downwind","right downwind|right hand downwind");
const mid=item("Midfield","midfield|mid field");
const close=item("Right traffic","right closed traffic|right traffic|right pattern");
const option=item("Cleared for the option","cleared for the option|cleared for option|cleared option");
const noClearance=["cleared","entering the runway","line up","taking off","rolling"];
const patternPath=["crosswind","dw_entry","dw_mid"];
const behind=[cherokee,skyhawk];
function exitToParking({reply,tune,call}){
  reply("You can make Foxtrot. Confirm the exit and frequency. Switch only once clear.",
    "right at Foxtrot, Ground one two one point seven",{taxiways:["F"],taxiCritical:true,freq:"121.7",freqCritical:true,keywords:[right],forbid:["left","cross","monitor"]},{
      study:["On the rollout","Right at Foxtrot"],path:["rwy_28r_ex","clear_f"],goal:"Copy exit and Ground frequency."});
  callFromFoxtrot({reply,tune,call});
}
function callFromFoxtrot({reply,tune,call}){
  tune("ground");
  call("You’re past the hold line. Switch to Ground, give the runway and exit, and ask for taxi to the FBO.",
    "clear of Runway 28R at Foxtrot, request taxi to the FBO",{...runway,keywords:[item("Clear","clear|off runway|off of runway|vacated"),item("Exit","foxtrot|fox trot"),taxi,ramp],forbid:[...noEntry,"taxi back","ready for departure"]},{
      study:["Clear at Foxtrot","Ground 121.7"],goal:"Clear of the runway at Foxtrot. Taxi to the FBO.",answer:"Squawk Ground, taxi to the ramp via Bravo"});
  reply("Acknowledge the route to parking.",
    "ramp via Bravo",route(["B"],{keywords:[ramp]}),{
      study:["Last taxi","Bravo to ramp"],path:park,goal:"Taxi to parking."});
}

export const towerExchanges=[
  tower({id:"ready-after-delay",title:"Ask for a moment at the hold line",topic:"Departures",start:"hs_28r",ref:departure,levels:first,
    find:"not ready checks advise when ready hold short delay before taking off request time student checklist",
    why:"There’s no need to rush a checklist to keep the frequency moving. Say you aren’t ready, confirm the hold, then call when you are ready. Wait for an explicit takeoff clearance."},
    ({hear,reply,update})=>{
      hear("You’re holding short at Mike and still finishing checks. Tower calls first.","are you ready for departure?");
      reply("You need another minute. Tell Tower you’re not ready and will call back.",
        "negative, will advise when ready",{keywords:[item("Need time","negative|unable|not ready|need another minute|need a minute|need one minute|still running|still doing|finishing|another minute|need more time|need some time"),item("Call back","advise|report ready|call back|call you|call when|report when")],forbid:noClearance},{
          study:["Finish the checks","Not ready"],goal:"Need time. You will advise when ready.",answer:"hold short of Runway 28R"});
      holdHere(reply);
      const done=update("Checks complete. You’re still short at Mike. Tell Tower you’re ready now.",
        "holding short Runway 28R at Mike, ready for departure",{holdShort:"28R",readyAt:"Mike",keywords:[ready],forbid:[...noClearance,"not ready","negative"]},{
          study:["Now ready","At Mike"],goal:"Report ready at Mike.",answer:"Runway 28R, cleared for takeoff"});
      done.event="Checks complete";
      clearToGo(reply);
    }),
  tower({id:"follow-departure",title:"Wait for landing traffic",airportId:regional,start:"hs_28r",topic:"Departures",ref:departure,
    find:"tower hold short landing aircraft wait runway clear departure clearance traffic runway heading",
    why:"The arrival may be clear before Tower calls you back. Remain behind the hold line until your clearance arrives. Read back the departure restriction along with the runway."},
    ({track,hear,reply})=>{
      track("final_28r",behind);
      hear("You already reported ready at Mike. There’s an arrival on final.","hold short of Runway 28R, landing traffic");
      holdHere(reply,{moves:[moving("visitor",landPath,7600)],cue:"Watch the airplane exit. Stay put and listen for Tower.",
        answer:"fly runway heading, Runway 28R, cleared for takeoff"});
      reply("Listen for the climb-out restriction and read it back with the takeoff clearance.",
        "fly runway heading, Runway 28R, cleared for takeoff",{...runway,keywords:[heading,takeoff],forbid:[...noTakeoff,"turn","turning"]},{
          study:["Traffic clear","Runway heading"],goal:"Copy the restriction and clearance.",path:[...lift,"dep_ahead"]});
    }),
  tower({id:"depart-instead",title:"Leave instead of another circuit",topic:"Departures",start:"upwind_28r",ref:departure,
    find:"change of plans leave closed traffic after touch and go straight out request westbound departure frequency change",
    why:"Tower was expecting another circuit. Ask for your new route and listen for any restriction. Keep the current frequency until Tower releases you or hands you off."},
    ({update,reply})=>{
      update("You’ve just completed a touch-and-go with right closed traffic approved. Ask to leave straight out to the west instead.",
        "request straight out departure to the west",{travel:"west",keywords:[request,item("Straight out","straight out|straight ahead|straight departure")],forbid:["turning","right crosswind","remaining","closed traffic approved"]},{
          study:["After the touch","Request straight out"],goal:"Change to a westbound departure.",answer:"straight out approved, remain this frequency"});
      reply("Acknowledge the departure and the instruction to keep listening on Tower.",
        "straight out, staying with you",{keywords:[item("Straight out","straight out|straight ahead"),item("Remain on Tower","staying with you|stay with you|remain with you|staying on tower|stay on tower|remain on tower|this frequency|remaining with you")],
          forbid:["switching","changing frequency","frequency change approved","departure frequency"]},{
          study:["Stay on Tower","Straight out"],goal:"Leave straight out and keep listening.",path:["dep_ahead","dep_west"],answer:"frequency change approved"});
      reply("Now Tower releases you. Acknowledge before switching.",
        "frequency change approved",{keywords:[item("Frequency change","frequency change|changing frequency|switching|change approved|roger|thanks|thank you|good day")],forbid:["squawk","radar service","remain","staying"]},{
          study:["Leaving the area","Change approved"],goal:"Acknowledge the frequency change."});
    }),
  tower({id:"return-departure",title:"An unexpected return after takeoff",topic:"Departures",start:"upwind_28r",airportId:regional,
    find:"return to land after takeoff full stop change plans back to airport pattern right closed traffic report midfield",
    why:"This is a routine change of plan with no safety concern. Tell Tower promptly what you want to do. A pattern instruction gets you into position for a landing clearance."},
    ({update,reply})=>{
      update("Your instructor has ended the local flight early. The airplane is fine. Ask to come back for a full stop.",
        "request to come back for a full stop",{keywords:[request,item("Return","return|come back|back around|back to the field|back to the airport|reenter"),full],forbid:[...noClearance,"touch and go","emergency"]},{
          study:["Change of plan","Request return"],goal:"Return to land full stop.",answer:"make right closed traffic, report midfield downwind"});
      reply("Confirm the pattern direction and where you’ll report.",
        "right closed traffic, will report midfield downwind",{keywords:[close,mid,report,item("Downwind","downwind")],forbid:[...noClearance,"left traffic","left closed"]},{
          study:["Back to the pattern","Report midfield"],goal:"Copy the pattern and requested report.",path:patternPath});
      update("You’ve reached midfield. Report your leg, runway and full-stop plan.",
        "midfield right downwind Runway 28R, full stop",{...runway,keywords:[mid,dw,full],forbid:[...noClearance,"will report","touch and go"]},{
          study:["Report now","Right downwind"],goal:"Midfield right downwind, full stop.",answer:"Runway 28R, cleared to land"});
      clearToLand(reply,["dw_ext","base_28r","final_28r",...landPath]);
    }),
  tower({id:"call-my-base",title:"Tower will call the base turn",topic:"Pattern",levels:first,start:"dw_mid",
    find:"extend downwind i will call your base turn base now continue number one landing clearance",
    why:"Tower is choosing when you turn for spacing. Keep flying downwind until instructed. Here the turn and landing clearance arrive in separate calls."},
    ({hear,reply,track})=>{
      track("short_fin",behind);
      hear("You’re midfield right downwind for a full stop. Watch the landing airplane.","extend downwind, I’ll call your base");
      reply("Acknowledge the extension. Leave the timing of the base turn to Tower.",
        "extending downwind, you’ll call my base",{keywords:[extend],forbid:[...noLand,"turning base","turn base now","i ll call","will report base"]},{
          study:["Extend","Wait for the turn"],goal:"Remain on downwind.",path:["dw_ext","extend_28r"],
          moves:[moving("visitor",landPath.slice(1),6100)],cue:"Stay on downwind as the other airplane exits.",answer:"turn base now"});
      reply("Tower has called your turn. Confirm what you’re doing. Listen for a separate landing clearance.",
        "turning right base now",{keywords:[base],forbid:[...noLand,"left base","extending","will report"]},{
          study:["Turn now","Right base"],goal:"Acknowledge the turn only.",path:["wide_base"],answer:"Runway 28R, cleared to land"});
      clearToLand(reply,["final_2mi","final_28r",...landPath]);
    }),
  tower({id:"request-base",title:"Ask before the extension gets long",topic:"Pattern",start:"dw_ext",levels:hard,airportId:regional,
    find:"tower forgot base extend downwind request turn at limit terrain extended downwind spacing speak up",
    why:"You are nearing the limit you briefed with your instructor. Speak up while you still have room. Your request leaves Tower time to coordinate the turn."},
    ({update,reply})=>{
      update("Tower told you to extend downwind. You’re approaching your instructor’s agreed limit for this circuit. Ask for the base turn now.",
        "request base turn now",{keywords:[item("Ask for a turn","request|requesting|can we|may we|can i|may i|could we|ready for|able to turn"),item("Base","base")],forbid:[...noClearance,"turning base","turning right base"]},{
          study:["Downwind limit","Request base"],goal:"Ask Tower for the base turn.",answer:"turn base now, Runway 28R, cleared to land"});
      reply("Now Tower gives you both the turn and the landing clearance. Read them back together.",
        "turning right base, Runway 28R, cleared to land",{...runway,keywords:[base,land],forbid:["extending","left base","option","touch and go","go around"]},{
          study:["Permission to land","Base + landing"],goal:"Confirm turn and landing clearance.",path:["base_28r","final_28r",...landPath]});
    }),
  tower({id:"option-full-stop",title:"Change the option to a full stop",start:"dw_mid",topic:"Pattern",levels:first,
    find:"option landing change to full stop this time last circuit intent advise tower land parking",
    why:"The option already allows a full stop. In this busy pattern, Tower asks which maneuver you chose so it can plan the next departure. Answer that question directly."},
    ({hear,reply})=>{
      hear("You asked for the option on this lap. Listen to the clearance.","Runway 28R, cleared for the option");
      reply("Read back the option and runway.",
        "Runway 28R, cleared for the option",{...runway,keywords:[option],forbid:["cleared to land","cleared for takeoff","cleared touch and go"]},{
          study:["Choose a maneuver","Option"],goal:"Confirm the option.",path:["dw_ext","base_28r"],answer:"say intentions on this pass"});
      reply("Your instructor chooses a full stop. Answer Tower’s question.",
        "full stop this time",{keywords:[full],forbid:[...noClearance,"touch and go","stop and go","low approach","going around"]},{
          study:["Tower asks","Full stop"],goal:"Tell Tower you’ll land to a full stop.",path:["final_28r",...landPath]});
    }),
  tower({id:"traffic-goes-around",title:"The airplane ahead goes around",start:"dw_mid",topic:"Traffic",airportId:regional,levels:hard,
    find:"number two following traffic goes around sequence changes now number one runway cleared to land re sequence",
    why:"A change in sequence does not tell you to follow the other airplane into a go-around. Listen for your own position in sequence and clearance. Here Tower keeps you on approach."},
    ({hear,reply,track})=>{
      track("final_28r",[bonanza,cirrus]);
      hear("You’ve already reported the traffic in sight. Listen to your place in sequence.","number two, follow traffic on final, continue");
      reply("You have the traffic in sight. Confirm your number and the instruction to follow.",
        "number two, following traffic, continuing",{keywords:[item("Number two","number two|number 2|second|two behind"),follow],forbid:[...noLand,"number one","going around"]},{
          study:["In sequence","Follow · no. 2"],goal:"Follow the airplane ahead. No landing clearance yet.",path:["dw_ext","base_28r"],
          moves:[moving("visitor",["short_fin","low_28r","go_around","upwind_28r"],6700)],cue:"The airplane ahead goes around. Listen for your own instructions.",
          answer:"traffic ahead is going around, you’re number one, Runway 28R, cleared to land"});
      reply("Tower has changed your sequence and cleared you to land. Confirm the new number and clearance.",
        "number one, Runway 28R, cleared to land",{...runway,keywords:[item("Number one","number one|number 1|first"),land],forbid:["number two","following","going around","go around","option","touch and go"]},{
          study:["Sequence changes","No. 1 · landing"],goal:"Read back your new number and clearance.",path:["final_28r",...landPath],
          moves:[moving("visitor",["dep_ahead","dep_west"])],cue:"Keep the other airplane in sight as it departs."});
    }),
  tower({id:"continue-after-clearance",title:"Tower cancels the landing clearance",start:"final_2mi",airportId:regional,topic:"Arrivals",levels:hard,
    find:"cancel landing clearance go around tower assigned runway heading correction traffic on runway",
    why:"A clearance can change on short final. Fly the go-around first, then acknowledge the new instruction and any heading restriction. Keep listening for the next turn."},
    ({hear,reply})=>{
      hear("You’re two miles out, lined up with the right runway.","Runway 28R, cleared to land");
      reply("Confirm the runway and landing clearance.",
        "Runway 28R, cleared to land",{...runway,keywords:[land],forbid:["option","touch and go","go around","unable"]},{
          study:["Two miles out","Landing clearance"],goal:"Full stop.",path:["final_28r"],
          answer:"go around, fly runway heading, vehicle on the runway"});
      reply("You’ve begun the go-around. Confirm what you’ll do in the climb.",
        "going around, fly runway heading",{keywords:[go,heading],forbid:[...noLand,"turning","crosswind","continue landing"]},{
          study:["Clearance changes","Go around"],goal:"Go around and follow the assigned heading.",
          path:["short_fin","low_28r","go_around","upwind_28r","extended_upwind"],answer:"turn right crosswind now, make right traffic"});
      reply("Tower is putting you back in the pattern. Confirm the leg and direction.",
        "turning right crosswind, right traffic",{keywords:[item("Right crosswind","right crosswind|right hand crosswind")],forbid:[...noLand,"left","straight out"]},{
          study:["Back into traffic","Right crosswind"],goal:"Acknowledge the crosswind turn.",path:["late_cross","late_downwind","dw_mid"]});
    }),
  tower({id:"full-stop-exit",title:"Landing through parking",start:"final_28r",topic:"Taxi",ref:surface,levels:first,
    find:"tower landing runway turn right foxtrot contact ground point seven exit clear ramp FBO taxi parking",
    why:"Keep the airplane moving safely after landing. Turn off where instructed if able. Once the whole aircraft is clear, use the new frequency and your full callsign for the request to parking."},
    ({hear,reply,tune,call})=>{
      hear("You’re on final and plan to park at the FBO.","Runway 28R, cleared to land");
      reply("Read back your landing clearance.",
        "Runway 28R, cleared to land",{...runway,keywords:[land],forbid:["option","go around","touch and go"]},{
          study:["One mile out","Full stop"],goal:"Land and taxi to the FBO.",path:landPath.slice(0,3),answer:"turn right at Foxtrot, contact Ground one two one point seven when clear"});
      exitToParking({reply,tune,call});
    }),
  tower({id:"line-up-release",title:"From waiting to rolling",start:"hs_28r",ref:departure,levels:first,topic:"Departures",airportId:regional,
    find:"line up and wait LUAW wait on runway number hold position departure takeoff clearance",
    why:"Tower lets you enter the runway first. Wait in position. Only the later takeoff clearance lets you begin the takeoff roll. Check final and the runway before entering."},
    ({hear,reply})=>{
      hear("You’ve reported ready for departure from Mike. Listen to the exact words.","Runway 28R, line up and wait");
      reply("Acknowledge the instruction to enter and wait.",
        "Runway 28R, line up and wait",{...runway,keywords:[item("Line up and wait","line up and wait|lining up and waiting|line up wait|lining up and wait")],forbid:["takeoff","taking off","cleared","rolling","holding short","hold short"]},{
          study:["Holding short","Line up and wait"],goal:"Line up and wait on the assigned runway.",path:["rwy_28r_lu"],answer:"Runway 28R, cleared for takeoff"});
      clearToGo(reply,{path:lift.slice(1),goal:"Take off from the runway centerline."});
    }),
  tower({id:"straight-in-check",title:"Call Tower on a straight-in",start:"inbound_10mi",topic:"Arrivals",established:false,levels:mixed,
    find:"initial inbound tower ATIS information student ten miles altitude straight in report two mile final land",
    why:"Tell Tower where you are and what you want. The instruction to make a straight-in includes a report for later. Give that report when you actually reach the specified distance."},
    ({call,reply,update,weather,run})=>{
      run.altitudeOverride.inbound_10mi=2500;
      call("You’re ten miles east at 2,500 feet with information "+weather.atisWord+". Call Tower for a full stop.",
        "ten miles east, two thousand five hundred, information "+weather.atisWord+", inbound full stop",
        {atis:true,altitude:2500,keywords:[item("Position","10 miles east"),full],forbid:[...noClearance,"touch and go","the option"]},{
          study:["First call","10 NM east"],goal:"10 miles east at 2,500. Full stop with "+weather.atisWord+".",
          answer:"Squawk Tower, make straight in Runway 28R, report two mile final"});
      reply("Confirm the straight-in and where you’ll call again.",
        "straight in Runway 28R, will report two mile final",
        {...runway,reportFinal:2,keywords:[item("Straight-in","straight in|straight approach"),report],forbid:[...noClearance,"turning base","downwind"]},{
          study:["Entry assigned","Report 2 NM"],goal:"Confirm the straight-in and report.",path:["straight_5mi","final_2mi"]});
      update("You’re now two miles out. Give Tower the requested position report.",
        "two mile final Runway 28R",{...runway,reportFinal:2,forbid:[...noClearance,"will report","we ll report","turning base"]},{
          study:["Report now","2 NM final"],goal:"Report your two-mile final.",answer:"Runway 28R, cleared to land"});
      clearToLand(reply,["final_28r",...landPath]);
    })
];

const touch=item("Touch-and-go","touch and go|touch n go");
const short=item("Short approach","short approach|make it short|short final");
const stillShort={holdShort:"28R",readyAt:"Mike",keywords:[ready],forbid:[...noEntry,"not ready","negative"]};
const noRollout=["taxi back","option","go around","unable","hold short","touch and go"];
const circuitToLand=["dw_ext","base_28r","final_28r",...landPath];
const byMike="holding short Runway 28R at Mike, ready for departure";
const takeRunway="Runway 28R, cleared for takeoff";
const taxiToMike="Runway 28R, taxi via Bravo, Mike";
const clearing="Runway 28R, cleared to land";
const wholeLap=(call,weather)=>call("At the FBO, you have information "+weather.atisWord+". Tell Ground you’re a student pilot and want taxi for pattern work.",
  "student pilot, FBO ramp, with "+weather.atisWord+", request taxi for closed traffic",
  {atis:true,keywords:[item("Student pilot","student pilot|student solo|solo student"),ramp,taxi,training],forbid:noEntry},{
    study:["The first call","FBO · "+weather.atisWord],goal:"Student pilot at FBO with "+weather.atisWord+". Taxi for closed traffic.",answer:"Squawk Ground, "+taxiToMike});
const readRoute=reply=>reply("Read back the taxi route in order. You can ask for progressive taxi if you need it.",
  "Runway 28R, taxi via Bravo Mike",route(["B","M"],runway),{
    study:["Write the route","Bravo to Mike"],goal:"Taxi to the assigned runway.",
    path:["ramp_edge","twy_b_w","twy_b_f","twy_b_c",...east],answer:"contact Tower one one eight point one"});
const midpoint=update=>update("Now midfield on right downwind. Report your position and a full stop.",
  "midfield right downwind Runway 28R, full stop",{...runway,keywords:[mid,dw,full],forbid:[...noClearance,"will report","touch and go"]},{
    study:["Report now","Right downwind"],goal:"Midfield right downwind, full stop.",answer:clearing});
const readyAtMike=(call,answer,study)=>call("You’re at Mike holding short and ready. Give Tower your location, runway and readiness.",
  byMike,stillShort,{study,goal:"Ready for departure at Mike.",answer});

export const towerFlights=[
  ground({id:"liberty-solo",title:"One lap with Ground and Tower",start:"ramp",established:false,topic:"Pattern",levels:first,
    find:"student pilot solo first full flight ground to tower and back whole circuit closed traffic parking FBO complete flight",
    why:"Follow the whole sequence on one airplane. Ground gives you the route. Tower controls runway entry, takeoff and landing. After landing, get fully clear and follow the frequency instruction."},
    ({call,reply,update,tune,weather})=>{
      wholeLap(call,weather);
      readRoute(reply);
      towerTransfer(reply);
      tune("tower");
      call("At Mike with your checks complete, make your first call to Tower. Request right closed traffic.",
        byMike+", request right closed traffic",{...stillShort,keywords:[ready,close],forbid:[...stillShort.forbid,"left traffic","left closed"]},{
          study:["First call to Tower","At Mike"],goal:"Ready at Mike for right closed traffic.",
          answer:"Squawk Tower, make right closed traffic, report midfield downwind, Runway 28R, cleared for takeoff"});
      reply("Read back the takeoff clearance, traffic direction and the point where Tower wants to hear from you.",
        "right closed traffic, will report midfield downwind, Runway 28R, cleared for takeoff",
        {...runway,keywords:[takeoff,close,mid,report,item("Downwind","downwind")],forbid:[...noTakeoff,"left traffic","left closed"]},{
          study:["Cleared to depart","Report midfield"],goal:"Takeoff, right traffic, future report.",path:[...lift,...patternPath]});
      midpoint(update);
      reply("Confirm the runway and your landing clearance. Fly the rest of the circuit to land.",
        clearing,{...runway,keywords:[land],forbid:noRollout},{
          study:["Cleared to land","Full stop"],goal:"Full stop, then taxi to the FBO.",path:circuitToLand.slice(0,-2),
          answer:"turn right at Foxtrot, contact Ground one two one point seven when clear"});
      exitToParking({call,reply,tune});
    }),
  tower({id:"tower-blocked",title:"Tower missed your transmission",topic:"Departures",start:"hs_28r",levels:first,established:false,ref:radio,
    find:"stepped on blocked interference two pilots transmit say again repeat last call ready holding short no response",
    why:"You may hear nothing unusual while transmitting. Here Tower got your ID but missed the rest. Listen for a clear gap, repeat the relevant information and wait for the actual clearance."},
    ({call,reply})=>{
      readyAtMike(call,"Squawk Tower, your transmission was blocked, say again",["Ready to go","At Mike"]);
      call("Tower didn’t copy the request. The frequency is clear again. Repeat your position, runway and readiness.",
        byMike,stillShort,{
          study:["Blocked call","Try again"],goal:"Repeat your location and readiness. Still short at Mike.",answer:takeRunway});
      clearToGo(reply);
    }),
  tower({id:"report-hold-again",title:"A readback doesn’t get through",start:"hs_28r",levels:mixed,airportId:regional,topic:"Help",ref:radio,
    find:"stepped on blocked read back hold short landing traffic same instruction repeat runway other pilot",
    why:"The controller needs to hear the runway hold-short readback. If it was missed, give it again and remain short. Only a later instruction changes what you may do."},
    ({track,hear,reply})=>{
      track("final_28r",behind);
      hear("At Mike, an arrival is ahead of you. Listen to Tower.","hold short of Runway 28R, landing traffic");
      holdHere(reply,{answer:"your readback was blocked, read back hold short instructions"});
      holdHere(reply,{study:["Repeat the limit","Still short"],goal:"Confirm the hold again. Remain stopped.",moves:[moving("visitor",landPath,7600)],
        cue:"Watch the arrival clear before listening for a new clearance.",answer:takeRunway});
      clearToGo(reply);
    }),
  tower({id:"short-accepted",title:"You can make the short approach",start:"dw_mid",levels:mixed,topic:"Arrivals",
    find:"make short approach approved able accept tighten pattern report base landing clearance full stop",
    why:"You’ve checked that a short approach is safe for this flight. If it would make the approach unstable, say unable. Here Tower gives the turn instruction first and the landing clearance later."},
    ({hear,reply})=>{
      hear("You’re on right downwind and can safely make a shorter approach.","make short approach");
      reply("You can comply. Acknowledge the short approach. You’re still waiting for landing clearance.",
        "making short approach",{keywords:[short],forbid:[...noClearance,"unable","negative","extending"]},{
          study:["Turn in sooner","Short approach"],goal:"A shorter approach is safe.",path:["short_abeam","short_base"],answer:clearing});
      clearToLand(reply);
    }),
  tower({id:"unable-parallel",title:"Decline a parallel runway",start:"base_28r",airportId:regional,levels:hard,topic:"Arrivals",
    find:"unable runway change parallel landing left right decline stay request original runway not able sidestep",
    why:"The late change would destabilize your approach. Tell Tower what you cannot do and which runway you can accept. Wait for a new clearance. Go around if you can’t continue safely."},
    ({hear,reply})=>{
      hear("You’re on right base for 28R. A late switch would make the approach unstable.","can you accept Runway 28L?");
      reply("You cannot safely accept the other runway. Decline and request Runway 28R.",
        "unable, request Runway 28R",{...runway,declineParallel:"28L",keywords:[no,request],forbid:[...noClearance,"affirm","able to accept","will take"]},{
          study:["Late offer","Need the right"],goal:"You need Runway 28R to stay stable.",answer:clearing});
      clearToLand(reply,["final_28r",...landPath]);
    }),
  tower({id:"full-stop-only",title:"Touch-and-go unavailable",start:"dw_mid",topic:"Pattern",levels:first,
    find:"touch and go unable tower full stop only intentions amend clearance readback landing",
    why:"A request and a clearance can sound very different. Here your instructor can accept a full stop. Read back what Tower actually cleared you to do. If you need a different outcome, speak up."},
    ({update,reply})=>{
      update("You want another circuit. Report midfield on right downwind and request a touch-and-go.",
        "midfield right downwind Runway 28R, request touch and go",{...runway,keywords:[mid,dw,touch],forbid:[...noClearance,"full stop","stop and go"]},{
          study:["Pattern request","Touch-and-go"],goal:"Midfield right downwind. Request a touch-and-go.",answer:"unable touch and go, full stop only, "+clearing});
      clearToLand(reply,circuitToLand);
    }),
  tower({id:"another-lap",title:"Amend a landing clearance",start:"dw_mid",topic:"Pattern",levels:mixed,
    find:"amended change plan after landing clearance request another lap touch and go instead new full stop",
    why:"A landing clearance alone doesn’t authorize the next takeoff. Ask early enough for Tower to plan. Wait for the amended clearance and read back the new maneuver."},
    ({hear,reply,update})=>{
      hear("You planned a full stop and are midfield on right downwind.",clearing);
      reply("Acknowledge the landing clearance you have now.",clearing,{...runway,keywords:[land],forbid:noRollout},{
        study:["First clearance","Cleared to land"],goal:"You plan a full stop.",path:["dw_ext"]});
      update("Still on downwind, your instructor wants one more circuit. Ask to change the landing to a touch-and-go.",
        "request touch and go instead",{keywords:[request,touch],forbid:[...noClearance,"full stop","stop and go"]},{
          study:["One more lap","Ask to change"],goal:"Request a touch-and-go.",answer:"make right closed traffic, Runway 28R, cleared touch and go"});
      reply("Read back the new clearance and traffic direction.",
        "right closed traffic, Runway 28R, cleared touch and go",
        {...runway,keywords:[item("Cleared touch-and-go","cleared touch and go|cleared for touch and go|cleared for the touch and go|cleared for a touch and go"),close],
          forbid:["full stop","cleared to land","left closed","left traffic","hold short"]},{
          study:["Amended clearance","Touch-and-go"],goal:"Touch-and-go and assigned pattern.",path:["base_28r","final_28r","short_fin","rwy_28r_td","rwy_28r_md","rwy_28r_rot","upwind_28r"]});
    }),
  tower({id:"first-solo-inbound",title:"Student pilot arriving at Tower",start:"inbound_10mi",topic:"Arrivals",established:false,levels:first,
    find:"student pilot first solo student cross country tower delta landing atis report right downwind",
    why:"Using “student pilot” on initial contact lets a controller know you may need a little more time. Give your location and plan. Separate the acknowledgment of a reporting point from the report itself."},
    ({call,reply,update,weather,run})=>{
      run.altitudeOverride.inbound_10mi=2500;
      call("You’re ten miles east at 2,500 feet, inbound to land with information "+weather.atisWord+". Include “student pilot” in your first call.",
        "student pilot, ten miles east, two thousand five hundred, with "+weather.atisWord+", inbound full stop",
        {atis:true,altitude:2500,keywords:[item("Position","10 miles east"),item("Student","student pilot|student solo|solo student"),full],forbid:[...noClearance,"touch and go"]},{
          study:["First contact","10 NM east"],goal:"Student pilot. 10 miles east, 2,500. Full stop with "+weather.atisWord+".",
          answer:"Squawk Tower, enter right downwind Runway 28R, report midfield"});
      reply("Confirm the entry and the future reporting point.",
        "right downwind Runway 28R, will report midfield",{...runway,keywords:[dw,report,mid],forbid:[...noClearance,"left downwind","base","straight in"]},{
          study:["Entry","Right downwind"],goal:"Copy the entry and where to report.",path:["inbound_5mi","dw_entry","dw_mid"]});
      update("You have reached the assigned reporting point. Tower already knows your landing plan.",
        "midfield right downwind Runway 28R",{...runway,keywords:[mid,dw],forbid:[...noClearance,"will report","left downwind","base"]},{
          study:["At midfield","Midfield"],goal:"Midfield right downwind.",answer:clearing});
      clearToLand(reply,circuitToLand);
    }),
  ground({id:"new-taxi-limit",title:"A new limit on the taxi route",start:"twy_b_w",topic:"Taxi",levels:hard,airportId:regional,
    find:"taxi bravo mike changed hold short taxiway delta resume taxi continue route give way amendment",
    why:"A new hold point interrupts the route, even when you already copied the whole thing. Stop before the named taxiway. Listen for Ground to issue the rest of the route again."},
    ({hear,reply})=>{
      hear("Established on Bravo. Ground issues the route to the departure runway.",taxiToMike);
      reply("Confirm the runway and the taxiways.",taxiToMike,route(["B","M"],runway),{
        study:["Initial route","Bravo to Mike"],goal:"Copy the route to the runway.",
        // The clearance goes to Mike. Ground amends it while we’re still on Bravo.
        route:["twy_b_f","twy_b_c",...east],path:["twy_b_f","twy_b_c"],answer:"hold short of taxiway Delta"});
      reply("Ground has shortened the clearance. Confirm which taxiway now limits your movement.",
        "hold short of Delta",{holdTaxiway:"Delta",forbid:[...noEntry,"mike","foxtrot"]},{
          study:["New limit","Before Delta"],goal:"Acknowledge the taxiway restriction.",path:["b_before_d"],answer:"Runway 28R, continue taxi via Bravo, Mike"});
      reply("Ground has issued the rest of the route. Read it back, then continue to the runway.",
        taxiToMike,route(["B","M"],runway),{
          study:["Continue","Bravo to Mike"],goal:"Follow the new taxi instructions.",path:east});
    }),
  tower({id:"not-in-sight",title:"You never picked up the traffic",start:"dw_mid",topic:"Traffic",airportId:regional,levels:hard,
    find:"unable to follow negative contact still looking not in sight sequence extend tower call traffic final",
    why:"You may follow the controller’s spacing instructions without claiming to see an airplane. If you still don’t have it in sight, say so. Listen for a new instruction before turning."},
    ({track,hear,reply})=>{
      track("final_2mi",behind);
      hear("You’re on right downwind. Tower points out an airplane you cannot find.","traffic two mile final, report in sight");
      reply("You’ve looked outside and don’t have the other aircraft in sight. Tell Tower.",
        "negative contact",{trafficReport:"unseen",forbid:["following","will follow","turning base"]},{
          study:["Look outside","No contact"],goal:"You cannot see the traffic.",answer:"extend downwind, I’ll call your base"});
      reply("Keep flying downwind. Confirm the extension and who will call the turn.",
        "extending downwind, you will call my base",{keywords:[extend,item("Tower calls base","you will call|you ll call|you call|tower will call|wait for your call|wait for you"),item("Base","base")],forbid:[...noClearance,"turning base","following"]},{
          study:["Wait for Tower","Extend"],goal:"Still no visual contact.",path:["dw_ext","extend_28r"],
          moves:[moving("visitor",["final_28r",...landPath],8200)],cue:"Wait for Tower to set spacing.",answer:"turn base now, "+clearing});
      reply("Now Tower has called the turn and issued a landing clearance. Read back both.",
        "turning base, Runway 28R, cleared to land",{...runway,keywords:[base,land],forbid:["unable","extending","hold short","left base"]},{
          study:["Turn and land","Turn base"],goal:"Turn base and land.",path:["wide_base","final_2mi","final_28r",...landPath]});
    })
];

// Longer sequences. The same frequency can carry a restriction, a
// position request and a clearance. Each prompt asks for just the next call.
const outside=item("Remain outside","remain outside|remaining outside|stay outside|staying outside|remain clear|staying clear|stay clear");
const delta=item("Class D","delta|class d");
const flightLine=item("Line up and wait","line up and wait|lining up and waiting|line up wait|lining up and wait");
const toDeparture="contact Departure one two five point two";
const clearedAfter="turn right at Foxtrot, contact Ground one two one point seven when clear";
function inboundRequest({run,call,weather},answer){
  run.altitudeOverride.inbound_10mi=2500;
  call("Ten miles east at 2,500 feet with information "+weather.atisWord+". Call Tower for a full stop.",
    "ten miles east, two thousand five hundred, information "+weather.atisWord+", inbound full stop",
    {atis:true,altitude:2500,keywords:[item("Position","10 miles east"),full],forbid:[...noClearance,"touch and go","the option"]},{
      study:["First contact","10 NM east"],goal:"10 miles east, 2,500 feet. Full stop with "+weather.atisWord+".",answer});
}
function checkDeparture({reply,tune,call}){
  reply("You’re still on Tower. Acknowledge the new frequency before you switch.",
    "Departure one two five point two",{freq:"125.2",freqCritical:true,forbid:["monitor","ground","approach","tower"]},{
      study:["Frequency","To Departure"],goal:"Confirm the handoff."});
  tune("departure");
  call("Switch to Departure. With your full callsign, report passing 1,200 feet and climbing to the assigned 3,000.",
    "passing one thousand two hundred, climbing to three thousand",
    {climbReport:{leaving:1200,target:3000},forbid:["descending","level","maintaining"]},{
      study:["Check in","1,200 for 3,000"],goal:"Passing 1,200 feet for 3,000.",path:["dep_west","dep_oncourse"],answer:"Squawk Departure, radar contact"});
}
function rollToParking(api,path){
  api.reply("You have landing clearance. Read back the runway and clearance, then land.",
    clearing,{...runway,keywords:[land],forbid:noRollout},{
      study:["Landing clearance","Cleared to land"],goal:"Land for a full stop.",path,answer:clearedAfter});
  exitToParking(api);
}
function joiningDownwind(reply){
  reply("Acknowledge the pattern entry and the reporting point. Save the position report until you get there.",
    "right downwind Runway 28R, will report midfield",{...runway,keywords:[dw,report,mid],forbid:[...noClearance,"left downwind","report base","straight in"]},{
      study:["Enter the pattern","Report midfield"],goal:"Enter as assigned. Confirm where to report.",path:["inbound_5mi","dw_entry","dw_mid"]});
}
export const towerJourneys=[
  tower({id:"liberty-home",title:"Inbound to parking with Tower",start:"inbound_10mi",topic:"Arrivals",established:false,levels:first,
    find:"whole flight to parking inbound first call tower atis midfield report right downwind full stop landing taxi to FBO",
    why:"Tower may ask for more than one report. Make each at its actual location. After landing, clear the runway before switching. Give Ground your position and parking request."},
    api=>{
      const {reply,update}=api;
      inboundRequest(api,"Squawk Tower, enter right downwind Runway 28R, report midfield");
      joiningDownwind(reply);
      update("You’re now midfield right downwind. Make the report and confirm your full stop.",
        "midfield right downwind Runway 28R, full stop",{...runway,keywords:[mid,dw,full],forbid:[...noClearance,"will report","touch and go","base"]},{
          study:["Midfield now","Full stop"],goal:"Midfield right downwind. Full stop.",answer:"continue, report one mile final"});
      reply("Tower wants a second report. Acknowledge where, without reading back a landing clearance.",
        "continuing, will report one mile final",
        {reportFinal:1,keywords:[report],forbid:[...noClearance,"number one","report base","going around"]},{
          study:["More to come","Report 1 NM"],goal:"Continue and confirm the requested report.",path:["dw_ext","base_28r","final_28r"]});
      update("You’ve reached one mile on final. Make the report and listen for landing clearance.",
        "one mile final Runway 28R",{...runway,reportFinal:1,forbid:[...noClearance,"will report","turning base"]},{
          study:["Report now","1 NM final"],goal:"On a one-mile final.",answer:clearing});
      rollToParking(api,landPath.slice(0,-2));
    }),
  ground({id:"liberty-away",title:"From the ramp to leaving Tower",start:"ramp",established:false,topic:"Departures",levels:first,
    find:"depart from FBO ramp via Ground and Tower VFR northwestbound straight out frequency change approved after takeoff",
    why:"Giving Ground your direction helps Tower plan the departure. Confirm the runway and taxi route, then switch when instructed. A frequency change lets you leave Tower. It doesn’t assign a new transponder code."},
    ({call,reply,tune,weather})=>{
      call("At the FBO with information "+weather.atisWord+", request taxi for a westbound VFR departure.",
        "FBO ramp, with "+weather.atisWord+", request taxi, westbound",
        {atis:true,travel:"west",keywords:[ramp,taxi],forbid:[...noEntry,"closed traffic"]},{
          study:["Ready at the FBO","FBO · "+weather.atisWord],goal:"FBO with "+weather.atisWord+". Taxi for a westbound departure.",
          answer:"Squawk Ground, Runway 28R, taxi via Bravo, Mike"});
      readRoute(reply);
      towerTransfer(reply);
      tune("tower");
      readyAtMike(call,"Squawk Tower, straight out approved, Runway 28R, cleared for takeoff",["Ready","At Mike"]);
      reply("Your straight-out departure is approved. Confirm it with the takeoff clearance.",
        "straight out, Runway 28R, cleared for takeoff",
        {...runway,straightOut:true,keywords:[takeoff,item("Straight out","straight out|straight ahead")],forbid:[...noTakeoff,"closed traffic"]},{
          study:["Departure","Straight out"],goal:"Take off and depart straight out.",path:[...lift,"dep_ahead","dep_west"],
          answer:"leaving my airspace, frequency change approved"});
      reply("Tower releases you from the frequency. Confirm the change. No transponder change was assigned.",
        "frequency change approved",{keywords:[item("Frequency change","frequency change|changing frequency|switching frequencies|switching over")],
          forbid:["squawk","ident","monitor","staying with you"]},{
          study:["Leaving Tower","Change approved"],goal:"Leave the frequency. Keep the current code.",path:["dep_oncourse"]});
    }),
  tower({id:"outside-for-now",title:"Wait outside the Delta",start:"outside",topic:"Arrivals",established:false,levels:mixed,
    ref:"AIM 3-2-5 · 4-3-2",find:"class D remain outside standby busy tower entry airspace arrival call you back right downwind",
    why:"Hearing your callsign establishes two-way communication. An explicit instruction to remain outside still applies. Wait for Tower to issue a new instruction before going in."},
    ({run,call,weather,reply,update})=>{
      for(const n of ["outside","outside_turn","outside_hold"])run.altitudeOverride[n]=2500;
      call("You’re twelve miles east, 2,500 feet, with information "+weather.atisWord+". Request a full stop early enough to wait outside.",
        "twelve miles east, two thousand five hundred, with "+weather.atisWord+", inbound full stop",
        {atis:true,altitude:2500,keywords:[item("Position","12 miles east"),full],forbid:noClearance},{
          study:["Before entry","12 NM east"],goal:"12 miles east at 2,500, inbound full stop with "+weather.atisWord+".",
          answer:"Squawk Tower, remain outside the Class Delta airspace, I will call you back"});
      reply("Tower answered you by callsign and added a restriction. Acknowledge that restriction.",
        "remaining outside the Delta",{keywords:[outside,delta],forbid:["cleared","entering","transition approved","inbound for landing"]},{
          study:["Outside only","Remain outside"],goal:"Stay outside the Delta.",path:["outside_turn","outside_hold"],
          answer:"enter right downwind Runway 28R, report midfield"});
      joiningDownwind(reply);
      midpoint(update);
      clearToLand(reply,circuitToLand);
    }),
  tower({id:"lineup-departure",title:"Line up, wait, then contact Departure",airportId:regional,topic:"Departures",start:"hs_28r",levels:hard,
    find:"ready to go mike line up and wait LUAW cleared takeoff runway heading contact departure 125.2 passing 1200 climbing 3000",
    why:"Hold the airplane on the centerline until Tower issues takeoff clearance. On the next frequency, identify yourself in full and distinguish the altitude you’re passing from the one you’re climbing to."},
    api=>{
      const {hear,reply}=api;
      hear("You’ve reported ready at Mike. You already have a discrete code and an assigned altitude of 3,000 feet.","Runway 28R, line up and wait");
      reply("Confirm the runway and the instruction to enter and wait.",
        "Runway 28R, line up and wait",{...runway,keywords:[flightLine],forbid:["takeoff","taking off","cleared","hold short","rolling"]},{
          study:["Wait on the runway","Line up and wait"],goal:"Line up and wait. Assigned 3,000 feet.",path:["rwy_28r_lu"],
          answer:"fly runway heading, Runway 28R, cleared for takeoff"});
      reply("You’re lined up. Confirm both the heading and takeoff clearance.",
        "fly runway heading, Runway 28R, cleared for takeoff",
        {...runway,keywords:[heading,takeoff],forbid:[...noTakeoff,"turn left","turn right"]},{
          study:["Takeoff","Runway heading"],goal:"Fly runway heading. Climb to the assigned 3,000 feet.",
          path:[...lift.slice(1),"dep_ahead"],answer:toDeparture});
      checkDeparture(api);
    }),
  tower({id:"decline-short-landing",title:"Decline a land-and-hold-short clearance",airportId:"KSQI",runways:{crosswindBank:true},
    start:"final_19l_long",lahso:true,departureRunway:"22C",topic:"Help",levels:hard,ref:"AIM 4-3-11 · JO 7110.65 3-10-4",
    find:"unable land and hold short operations LAHSO student pilot full runway length decline intersecting runway go around runway heading",
    why:"Student pilots should decline land-and-hold-short operations. Say unable promptly. Asking for the full runway doesn’t give you permission to land. Here Tower responds with a go-around."},
    ({hear,reply,run})=>{
      run.initialTraffic.push({id:"jet",nodeId:"rwy_28c_lu",model:"airliner",role:"traffic1",label:"Express 741"});
      hear("ATIS announced land and hold short operations. Tower doesn’t know you’re a student pilot. Listen for the restriction.",
        "Runway 19 Left, cleared to land, hold short of Runway 28 Center, traffic, a jet departing Runway 28 Center");
      reply("As a student pilot, decline the restriction immediately. Ask for the full runway.",
        "unable to hold short, request full length",{declineLAHSO:true},{
          study:["Intersecting runway","Unable LAHSO"],goal:"Decline land and hold short. You need the full runway.",
          path:["final_19l"],answer:"roger, go around, fly runway heading"});
      reply("You’ve started the go-around. Acknowledge the assigned flight path when able.",
        "going around, runway heading",{keywords:[go,heading],forbid:["cleared","landing","turn left","turn right","closed traffic"]},{
          study:["Tower’s answer","Go around"],goal:"Go around on runway heading.",path:["climb_19l","upwind_19l"],
          moves:[{...moving("jet",["rwy_28c_md","upwind_28c"],6500),removeOnDone:true}],cue:"The jet departs the intersecting runway."});
    }),
  tower({id:"cross-after-landing",title:"Cross the other runway after landing",airportId:regional,
    start:"rwy_28l_roll",topic:"Taxi",levels:hard,ref:surface+" · 3-10-9",
    find:"28L 28R landed parallel exit foxtrot hold short cross after landing contact Ground when clear parking ramp",
    why:"Your first instruction ends between the parallels. Stop short there. The next one authorizes a single runway crossing. Wait until the whole airplane is clear before calling Ground for taxi."},
    api=>{
      const {hear,reply}=api;
      hear("You’ve landed on Runway 28L. To get to the ramp, you’ll need to cross the other runway.",
        "turn right at Foxtrot, hold short of Runway 28R");
      reply("Read back the turn and the exact runway to stop short of.",
        "right at Foxtrot, hold short of Runway 28R",
        {taxiways:["F"],taxiCritical:true,holdShort:"28R",keywords:[right],forbid:["turn left","left at","left on","cross","crossing"]},{
          study:["Between parallels","Hold short 28R"],goal:"Leave Runway 28L, stop before the other runway.",
          path:["rwy_28l_ex","hs_28r_south"],answer:"cross Runway 28R at Foxtrot, contact Ground one two one point seven when clear"});
      reply("Now confirm the crossing, intersection and frequency. Stay on Tower while you cross.",
        "cross Runway 28R at Foxtrot, Ground one two one point seven",
        {crossRunway:"28R",crossAt:"F",crossOnly:true,freq:"121.7",freqCritical:true,forbid:["monitor","hold position","via bravo"]},{
          study:["On Foxtrot","Cross 28R"],goal:"Cross the parallel. Switch when clear.",path:["rwy_28r_ex","clear_f"]});
      callFromFoxtrot(api);
    }),
  tower({id:"hold-on-foxtrot",title:"Clear of the runway, short of Bravo",start:"rwy_28r_md",topic:"Taxi",
    ref:surface+" · AIM 4-3-21",find:"taxi exit runway right at foxtrot hold short of taxiway bravo contact monitor ground hold on taxiway",
    why:"There is space beyond the runway hold line at this exit. Get the whole airplane clear of the runway, then hold before Bravo. When told to monitor, switch and listen for Ground to call you."},
    ({hear,reply,tune})=>{
      hear("On rollout. You can clear the runway and stop on Foxtrot before Bravo. Tower knows you want the ramp.",
        "turn right at Foxtrot, hold short of taxiway Bravo");
      reply("Read back the assigned exit and the limit beyond the runway.",
        "right at Foxtrot, hold short of Bravo",
        {taxiways:["F"],taxiCritical:true,holdTaxiway:"Bravo",keywords:[right],forbid:[...noEntry,"left","contact ground"]},{
          study:["A second limit","Short of Bravo"],goal:"Exit right, stop before Bravo.",path:["rwy_28r_ex","clear_f"],
          answer:"monitor Ground one two one point seven"});
      reply("Confirm the handoff. After switching, let Ground call first.",
        "monitor Ground one two one point seven",
        {keywords:[item("Monitor","monitor|monitoring")],freq:"121.7",freqCritical:true,forbid:[...noEntry,"contact","calling","call ground"]},{
          study:["Handoff","Monitor Ground"],goal:"Stop here. Tune and listen."});
      tune("ground");
      hear("Stay stopped until Ground gives you a route.","Squawk Ground, taxi to the ramp via Bravo");
      reply("Ground has called. Confirm the taxiway to the ramp.",
        "ramp via Bravo",route(["B"],{keywords:[ramp]}),{study:["Ground calls","Via Bravo"],goal:"Taxi to the ramp.",path:park});
    }),
  tower({id:"traffic-acquired",title:"Spot the traffic on the second call",start:"dw_mid",topic:"Traffic",airportId:regional,
    ref:pattern+" · AIM 4-1-15",find:"negative contact looking traffic now in sight follow number two continue runway landing clearance",
    why:"Report what you can actually see. It’s normal to say negative contact first and then call the traffic in sight as it gets closer. Listen for your own landing clearance after you’re sequenced."},
    ({track,hear,reply})=>{
      track("final_2mi",behind);
      hear("On right downwind. You’ve looked for the airplane but can’t identify it outside.",
        "traffic two mile final, report in sight");
      reply("Report that you haven’t located the traffic.",
        "negative contact, looking",{trafficReport:"unseen",forbid:["following","will follow","turning base"]},{
          study:["First look","Still looking"],goal:"No visual contact.",path:["dw_ext"],
          moves:[moving("visitor",["final_28r"],3300)],cue:"Check final again.",answer:"traffic now one mile final, report in sight"});
      reply("Now you’ve positively identified the approaching aircraft. Let Tower know.",
        "traffic in sight",{trafficReport:"sighted",forbid:[...noClearance,"turning base"]},{
          study:["Second look","Traffic in sight"],goal:"You see the airplane on final.",answer:"number two, follow traffic on final, continue"});
      reply("Acknowledge the sequence and who you’ll follow. You haven’t been cleared to land yet.",
        "number two, following traffic",{keywords:[item("Number two","number two|number 2|second|two behind"),follow],
          forbid:[...noLand,"number one","negative contact"]},{
          study:["Sequence","Follow · No. 2"],goal:"Follow the airplane ahead.",path:["extend_28r","wide_base"],
          moves:[moving("visitor",landPath,7000)],cue:"The arrival touches down and exits.",answer:clearing});
      clearToLand(reply,["final_2mi","final_28r",...landPath]);
    }),
  tower({id:"say-course-first",title:"Tower asks your direction first",start:"hs_28r",topic:"Departures",
    ref:departure,levels:first,established:false,find:"holding short runway ready for departure say direction of flight northwestbound straight out",
    why:"A question from Tower can sound like the beginning of a takeoff clearance. Answer the question and wait. You need a runway and the words “cleared for takeoff” before you roll."},
    ({call,reply})=>{
      readyAtMike(call,"Squawk Tower, say direction of departure",["At Mike","Ready to go"]);
      reply("Your route is westbound. Answer Tower’s question and stay short.",
        "westbound",{travel:"west",forbid:[...noEntry,"turning","approved","closed traffic"]},{
          study:["Still short","Direction only"],goal:"Westbound. No takeoff clearance yet.",answer:"straight out approved, "+takeRunway});
      reply("Now confirm your straight-out departure and takeoff clearance.",
        "straight out, Runway 28R, cleared for takeoff",
        {...runway,straightOut:true,keywords:[takeoff,item("Straight out","straight out|straight ahead")],forbid:[...noTakeoff,"closed traffic"]},{
          study:["Released","Straight out"],goal:"Leave straight out.",path:[...lift,"dep_ahead","dep_west"]});
    }),
  tower({id:"missed-handoff",title:"No answer from Departure",airportId:regional,start:"dep_ahead",
    topic:"Help",levels:hard,ref:"AIM 4-2-2 · 4-2-3 · 6-4-3",
    find:"no answer silence lost handoff frequency change departure unable contact go back tower verify radio failed",
    why:"A silent frequency can mean a missed call. Check the selected radio, volume and frequency. Listen before retrying. If you still can’t establish contact, try the last controller. This example ends with contact restored."},
    ({hear,reply,tune,call})=>{
      hear("You’re passing 1,200 feet, climbing to 3,000 on an assigned code. Tower hands you off.",toDeparture);
      reply("Acknowledge Departure and the frequency.",
        "Departure one two five point two",{freq:"125.2",freqCritical:true,forbid:["monitor","approach","ground"]},{
          study:["Leaving Tower","Departure 125.2"],goal:"Copy the frequency before switching."});
      tune("departure");
      const firstTry=call("Check in with Departure. You’re passing 1,200 for 3,000.",
        "passing one thousand two hundred for three thousand",
        {climbReport:{leaving:1200,target:3000},forbid:["descending","level","maintaining"]},{
          study:["First call","1,200 for 3,000"],goal:"Climbing through 1,200 feet.",path:["dep_west"]});
      firstTry.waitForReply=true;
      const retry=call("No answer. You’ve checked COM, volume and 125.2, and listened for a break. Try again with your current altitude, now 1,700.",
        "passing one thousand seven hundred, climbing to three thousand",
        {climbReport:{leaving:1700,target:3000},forbid:["descending","level","maintaining"]},{
          study:["Still quiet","Retry · 1,700"],goal:"No reply. Retry at 1,700 feet.",path:["dep_retry"]});
      retry.waitForReply=true;
      tune("tower");
      call("Still no response. Go back to Tower on 118.1. Identify yourself, say who you couldn’t reach and ask to verify the frequency.",
        "unable to contact Departure, verify frequency",
        {keywords:[item("No contact","unable to contact|unable contact|no answer|no response|no contact|cannot reach|can t reach|unable to reach|not getting|not able to contact"),
            item("Departure","departure"),item("Verify","verify|check|confirm|say again|repeat|request")],
          forbid:["squawk vfr","radar contact","frequency change approved"]},{
          study:["Back to Tower","Verify frequency"],goal:"No reply from Departure. Verify with Tower.",answer:"Squawk Tower, try Departure again on one two five point two"});
      reply("Tower has confirmed the frequency. Acknowledge it, then try again.",
        "Departure one two five point two",{freq:"125.2",freqCritical:true,forbid:["monitor","approach","ground"]},{
          study:["Confirmed","Departure 125.2"],goal:"Try the confirmed frequency.",path:["dep_oncourse"]});
      tune("departure");
      call("You’ve leveled at 3,000 feet. Call Departure again with your full callsign and actual altitude.",
        "level three thousand",{altitude:3000,forbid:["climbing","passing","descending","leaving","unable"]},{
          study:["Third try","Level · 3,000"],goal:"Now level at 3,000 feet.",answer:"Squawk Departure, radar contact"});
    }),
  tower({id:"verify-crossing",title:"Did Tower clear you to cross?",airportId:regional,start:"hs_28r_south",
    topic:"Help",ref:surface+" · AIM 4-3-18",find:"unsure crossing permission parallel runway hold short verify confirm clarify crossing runway at Foxtrot",
    why:"If there’s any doubt, stop before the hold line. Give your position and ask. Here Tower first confirms the hold, then issues the crossing separately. Hearing your callsign or a taxiway name isn’t enough."},
    ({update,reply})=>{
      update("You’ve stopped on Foxtrot between the parallels. You aren’t sure you heard a crossing clearance. Tell Tower where you are and ask.",
        "holding short of Runway 28R at Foxtrot, verify crossing",
        {...runway,verifyAt:"F",keywords:[item("Stopped short","holding short|hold short|stopped short"),
          item("Ask Tower","verify|confirm|say again|check crossing|check our clearance|repeat|can we cross|may we cross")],
          forbid:["entering","crossing now","cleared to cross","will cross","moving","rolling","proceeding","taxiing"]},{
          study:["Unsure","Check first"],goal:"Stopped on Foxtrot. Check before crossing.",answer:"negative, hold short of Runway 28R"});
      holdHere(reply,{answer:"cross Runway 28R at Foxtrot, hold short of taxiway Bravo"});
      reply("Now read back the crossing and where to stop on the far side.",
        "cross Runway 28R at Foxtrot, hold short of Bravo",
        {crossRunway:"28R",crossAt:"F",holdTaxiway:"Bravo",forbid:["via","contact ground","left","continue taxi"]},{
          study:["New authority","Stop at Bravo"],goal:"Cross at Foxtrot. Stop before Bravo.",path:["rwy_28r_ex","clear_f"]});
    }),
  tower({id:"stay-with-tower",title:"Tower needs you on frequency",start:"dep_ahead",topic:"Departures",ref:"AIM 4-2-3 · JO 7110.65 2-1-17",
    find:"request frequency change denied remain this frequency stay with tower airborne departure release when clear",
    why:"You can ask for a frequency change. Wait for the answer before switching. In this case the first answer keeps you on Tower. A later approval lets you change frequencies and leaves the transponder alone."},
    ({update,reply})=>{
      update("Climbing out of Liberty, you’d like to switch to the practice area frequency. Ask Tower before changing.",
        "request frequency change",{keywords:[request,item("Frequency change","frequency change|change frequency|change frequencies|leave your frequency")],forbid:["approved","switching now","squawk vfr"]},{
          study:["On climb-out","Ask to change"],goal:"Request a frequency change.",answer:"remain this frequency"});
      reply("Confirm that you’ll stay on Tower. Keep listening.",
        "staying with you",{keywords:[item("Stay on Tower","staying with you|stay with you|remaining with you|remain with you|remain this frequency|remaining this frequency|staying on tower|stay on tower|remaining on tower|remain on tower|staying on this frequency|remaining on this frequency|will stay|wilco")],
          forbid:["approved","switching","squawk","leaving","contact departure"]},{
          study:["Not yet","Stay on Tower"],goal:"Remain on Tower.",path:["dep_west"],answer:"frequency change approved"});
      reply("You’re outside the Delta. Tower has approved the change now. Acknowledge it.",
        "frequency change approved",{keywords:[item("Frequency change","frequency change|changing frequency|switching frequencies|switching over")],
          forbid:["squawk","ident","monitor","staying with you"]},{
          study:["Now approved","Change frequency"],goal:"Leave Tower. Keep your current code.",path:["dep_oncourse"]});
    }),
];
