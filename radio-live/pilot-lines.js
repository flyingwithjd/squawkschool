import {taxiName,ends} from "./runways.js?v=557c2abf23";
import {metroLanes,libertyStrips} from "./fields.js?v=557c2abf23";
import {speakRunway} from "../radio/js/callsign.js?v=557c2abf23";

// These are phrases, **not** clearances. The surface/airspace monitors
// choose them from current traffic, the aircraft's track and live limits.
export const pilotLines=new Map();
const add=(station,key,text)=>pilotLines.set(station+"."+key,text);
const ground=(key,text)=>add("ground",key,text);
const tower=(key,text)=>add("tower",key,text);
ground("pilotStop","stop, stop. Verify your position.");
ground("pilotStopHold","stop. Hold position.");
ground("pilotTraffic","hold position, traffic ahead. I’ll call you back.");
ground("pilotProceed","continue taxi as previously instructed.");
ground("pilotVerify","verify you’re holding position.");
ground("pilotLost","hold position. Say your location if able.");
ground("pilotHoldRead","hold position. Read back the hold short instructions.");
ground("pilotCrossWait","hold short. You do not have a runway crossing clearance.");
ground("pilotReady","say intentions. Are you ready to taxi?");
ground("pilotTaxiStart","are you ready to taxi?");
ground("pilotTaxiContinue","are you able to continue taxiing?");
ground("pilotTaxiOffer","would you like progressive taxi?");
ground("pilotTaxiRepeat","do you need me to repeat that last taxi instruction?");
ground("pilotTaxiCopy","did you copy that last taxi instruction?");
ground("pilotTaxiTime","roger, let me know when you’re ready to continue.");
ground("pilotTaxiCross","are you able to cross?");
ground("pilotTaxiCrossRepeat","do you need the crossing instructions again?");
ground("pilotFinishCross","continue across the runway. I’ll give you the next turn.");
ground("pilotRamp","taxi back to the ramp. Advise when ready.");
ground("pilotReverseRamp","make a one eighty if able, hold short of the ramp entrance.");
ground("pilotReverseHere","make a one eighty if able, taxi back to the last intersection and hold position.");
ground("pilotReturn","make a one eighty if able, taxi back to your previous position and hold.");
ground("pilotReadyStop","hold position. Advise when ready to continue.");
ground("pilotUntil","hold position. I’ll give you the next turn.");
ground("pilotBayDone","roger, stand by for taxi instructions.");
ground("pilotTrafficHold","hold position, give way to the jet.");
ground("pilotSlow","hold position, traffic crossing ahead.");
ground("pilotNorth","taxi to the north ramp via Alpha.");
ground("pilotBay","taxi to the run-up area. Advise when ready.");
ground("pilotWaitRead","hold position, stand by for taxi instructions.");
ground("pilotHoldHere","hold position. I’ll give you progressive taxi.");
tower("pilotStop","stop, stop. Hold position.");
tower("pilotVerify","verify your position.");
tower("pilotReturn","make a one eighty if able, return to the hold line. Remain clear of the runway.");
tower("pilotLost","hold position. Say your location if able.");
tower("pilotReady","are you ready for departure?");
tower("pilotGo","go around, I say again, go around.");
tower("pilotGoTraffic","go around, traffic on the runway.");
tower("pilotContinue","continue upwind. I’ll call your turn.");
tower("pilotBase","turn base now.");
tower("pilotIntent","say intentions.");
tower("pilotHeading","verify your heading.");
tower("pilotStay","remain outside the Class Delta.");
tower("pilotExtend","extend downwind. I’ll call your base.");
tower("pilotRejoin","make a full stop. Advise when clear of the runway.");
add("departure","pilotHeading","verify assigned heading.");
add("departure","pilotLevel","verify assigned altitude.");
add("departure","pilotIntent","say intentions.");
add("departure","pilotUnable","roger. Resume own navigation. Maintain VFR.");
add("departure","deviation","possible pilot deviation. I have a number for you to copy.");

// Corrections are addressed turns. They do not replace the original
// clearance, change the hold limit or grant runway entry.
for(const station of ["ground","tower"]){
  add(station,"readAssignment","read back your assigned runway.");
  add(station,"readSide","say the runway number and side.");
}
ground("readCrossing","read back the runway crossing instruction.");
ground("readTaxiHold","read back the taxi route and hold short instructions.");
ground("readCrossHold","read back the runway crossing and hold short instructions.");
ground("readIntersection","verify the taxiway for the crossing.");
ground("readRunup","verify taxi route to the run-up area.");
ground("readParkingRoute","verify your taxi route to the ramp.");
ground("readCrossParking","read back the crossing and the taxi route to the ramp.");
ground("readRunwayHold","read back the assigned runway and hold short instructions.");
ground("readNoCross","negative, no crossing clearance. Hold short.");
ground("readField","verify the airport you’re calling.");
tower("readField","verify the airport you’re calling.");
tower("readStay","verify the exit. Stay with me.");
ground("readTowerFrequency","verify the Tower frequency.");
ground("readTowerCode","verify Tower frequency and squawk code.");
ground("readRequest","say request.");
ground("readStation","you’re on Ground.");
ground("readSquawk","say assigned squawk code.");
ground("readFrequency","read back the departure frequency.");
tower("readSquawk","say assigned squawk code.");
tower("readFrequency","read back the departure frequency.");
tower("readCircuit","say direction of closed traffic.");
tower("readRunway","say runway number and side.");
tower("readHoldPosition","which runway are you holding short of?");
tower("readStation","you’re on Tower.");
tower("readDistance","say distance and direction from the airport.");
tower("readHeight","say altitude.");
tower("readLocationHeight","say position and altitude.");
tower("readHeightPlan","say altitude and intentions.");
tower("readEntry","verify your pattern entry and reporting point.");
tower("readPoint","verify where you’ll report.");
tower("readUpwind","verify you’ll extend upwind.");
tower("readDownwind","verify you’re extending downwind.");
tower("readTurnout","verify direction of turn after departure.");
tower("readExitAndGround","verify the exit and Ground frequency.");
tower("readBase","verify the turn to base.");
tower("readExit","verify your runway exit.");
tower("readGroundFrequency","verify the Ground frequency.");
tower("readFollow","verify you’re following the traffic ahead.");
tower("readOption","read back the option clearance.");
tower("readLineupOnly","negative, line up and wait only.");
tower("readTakeoff","read back the takeoff clearance.");
tower("readLanding","read back the landing clearance.");
tower("readVfrRestriction","say again the V F R altitude restriction.");
tower("readVfrLimit","negative. Maintain V F R at or below two thousand.");
tower("readCopyTakeoff","did you copy the takeoff clearance?");
tower("readCopyLine","did you copy the line up and wait instruction?");
tower("readAssistance","do you require assistance?");
tower("pilotLineReady","are you ready to line up?");
tower("pilotHoldCheck","verify you’re holding short.");
tower("pilotMoving","verify you’re ready for departure.");
tower("readRunwayHeading","read back the runway and assigned heading.");
tower("readRunwayCircuit","verify the runway and direction of closed traffic.");
tower("readRunwayTurn","verify the runway and direction of turn.");
tower("readRunwayBase","read back the runway and the turn to base.");
tower("readFlyHeading","negative, fly runway heading.");
tower("readFullStop","negative, full stop. Read back your landing clearance.");
tower("readTouch","read back your touch and go clearance.");
tower("readLow","read back the low approach clearance.");
tower("readStopGo","read back your stop and go clearance.");
for(const [suffix,side] of [["Left","left"],["Right","right"]]){
  tower("readCircuit"+suffix,"negative, make "+side+" closed traffic.");
  tower("readTurn"+suffix,"negative, "+side+" turnout.");
  tower("readBase"+suffix,"negative, turn "+side+" base.");
}
tower("readHeading","read back the assigned heading.");
tower("readAltitude","read back the assigned altitude.");
add("departure","readHeading","read back the assigned heading.");
add("departure","readAltitude","read back the assigned altitude.");
add("departure","readStation","you’re on Departure.");
add("departure","readVector","read back the heading and altitude.");
add("departure","readDegrees","verify direction and number of degrees to turn.");

const legs=new Set();
for(const [a,x,y,X,Y] of metroLanes){
  for(const [b,u,v,U,V] of metroLanes){
    if(a===b||(x===X)===(u===U)||X<u||x>U||Y<v||y>V)continue;
    legs.add(a+b);
  }
}
for(const {via,ids} of libertyStrips)for(const id of ids){legs.add(via+id);legs.add(id+via);}
for(const pair of legs){
  const [a,b]=pair;
  ground("pilotVia"+pair,"taxi via "+taxiName[a]+", hold short of "+taxiName[b]+".");
}
for(const [id,name] of Object.entries(taxiName)){
  if(id.length>1)continue;
  ground("pilotReverse"+id,"make a one eighty if able, hold short of "+name+".");
  ground("pilotHold"+id,"hold short of "+name+".");
  ground("readStop"+id,"negative, hold short of "+name+".");
  ground("pilotWrong"+id,"stop. You’re on "+name+". Verify your position.");
}
for(const ops of [...ends.KSQM,...ends.KSQX]){
  const {rw,entry,via}=ops;
  const rwName="Runway "+speakRunway(rw);
  ground("pilotEntry"+entry+rw,"taxi via "+taxiName[entry]+", hold short of "+rwName+".");
  ground("pilotViaBay"+via,"taxi via "+taxiName[via]+" to the run-up area.");
  ground("pilotPark"+via,"taxi to the ramp via "+taxiName[via]+".");
  ground("pilotShort"+rw,"hold short of "+rwName+".");
  ground("readStop"+rw,"negative, hold short of "+rwName+".");
  for(const station of ["ground","tower"]){
    add(station,"restateRunway"+rw,rwName+".");
    add(station,"correctRunway"+rw,"negative, "+rwName+".");
  }
}

// Summit's directed turns are already in the ground-route bank. Liberty
// connects each parallel to its own ramp and departure intersections.
for(const {rw,entry,via} of ends.KSQM)for(const hand of ["left","right"]){
  ground("pilotTurn"+hand+entry+rw,"turn "+hand+" on "+taxiName[entry]+", hold short of Runway "+speakRunway(rw)+".");
  ground("pilotPark"+hand+via,"turn "+hand+" on "+taxiName[via]+", taxi to the ramp.");
}

export function installPilotLines(w,includeMovement=true){
  if(!w.field.tower)return;
  for(const [key,text] of pilotLines){
    if(!includeMovement&&key!=="ground.pilotVerify"&&!/\.(?:read[A-Z]|restateRunway|correctRunway)/.test(key))continue;
    const name=key.split(".")[0];
    const other=w.air.book.get(name+".again");
    if(!other)throw Error("Missing station "+name);
    w.air.book.set(key,{...other,key,text,take:undefined,alternateFor:null});
  }
}
