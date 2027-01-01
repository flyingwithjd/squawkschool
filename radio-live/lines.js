// Simulator-only additions to the school's frequency library. An alternate
// take can change the wording, never a runway, restriction, route or pilot.
// A request, approval and readback each have their own key.
import {localWords} from "./fields.js?v=ab3aa35168";
import {metroTrafficLines} from "./metro-traffic.js?v=ab3aa35168";
import {taxiPhrases} from "./taxi-clearances.js?v=ab3aa35168";
import {radioFleet,callName,localRunway,channelBook} from "../radio/data/frequency-calls.js?v=ab3aa35168";
import {pilotVoicesByModel} from "../radio/js/traffic-voices.js?v=ab3aa35168";
import {radarLines,radarName} from "./radar-lines.js?v=ab3aa35168";
import {spellString} from "../radio/js/callsign.js?v=ab3aa35168";

const ground={
  radio:["loud and clear.","reading you five by five.","I hear you loud and clear."],
  goAhead:["Liberty Ground, go ahead.","Liberty Ground."],
  altimeter:["Liberty altimeter three zero zero one."],
  active:["landing and departing Runway three two."],
  standbyTaxi:["Liberty Ground, stand by.","stand by for taxi instructions."],
  needBay:["will you need the run-up area?","do you need a run-up today?","are you ready to go, or do you need the run-up area?"],
  bay:["taxi to the run-up area via Bravo. Advise run-up complete.",
       "taxi via Bravo to the run-up area. Let me know when you’re ready to continue."],
  bayFromF:["continue on Bravo to the run-up area. Advise run-up complete."],
  bayExit:["Runway three two, taxi via Bravo, Mike. Hold short of Runway three two.",
           "Runway three two, taxi via Bravo, Mike. Hold short Runway three two."],
  delayBay:["hold position in the run-up area. I’ll call you back.","hold position, traffic at Mike."],
  bayMike:["taxi straight ahead on Bravo, hold short of Mike."],
  bayWait:["roger, advise when ready.","take your time, let me know when you're ready."],
  verifyReady:["verify run-up complete.","are you ready to taxi out of the run-up area?"],
  backOrPark:["say parking or taxi back.","are you going back to the ramp, or would you like to taxi back for departure?"],
  taxiBack:["Runway three two, taxi back via Bravo, Mike.","Runway three two, taxi via Bravo, Mike."],
  confirmBay:["verify you’re requesting the run-up area."],
  saySpot:["Liberty Ground, say your position on the airport.","where are you parked?"],
  exitHold:["hold position on Foxtrot, traffic on Bravo."],
  askPlan:["will you be staying in the pattern or departing the area?","say direction of flight."],
  holdAtRamp:["hold position on the ramp. Traffic on Bravo."],
  taxiLimit:["Runway three two, taxi via Bravo, Mike, hold short of Runway three two."],
  readyToCopy:["advise when ready to taxi.","let me know when you’re ready."],
  sayParking:["where are you parking?","say parking destination."],
};
const tower={
  radio:["reading you loud and clear.","five by five.","hear you loud and clear."],
  goAhead:["Liberty Tower, go ahead.","Liberty Tower."],
  altimeter:["Liberty altimeter three zero zero one."],
  active:["Runway three two in use, right traffic."],
  immediate:["are you able an immediate departure?","can you take an immediate departure?"],
  holdOnRunway:["hold position."],
  lineup:["Runway three two, line up and wait."],
  holdLine:["hold short of Runway three two. I’ll call you back."],
  cancelHold:["cancel takeoff clearance for traffic. Hold short of Runway three two."],
  cancelOnRunway:["cancel takeoff clearance for traffic. Hold position."],
  continueIn:["Runway three two, continue. Expect a late landing clearance."],
  unableNow:["hold short of Runway three two. Advise when ready."],
  askLocal:["are you staying in the pattern, or departing the area?","verify closed traffic or departing."],
  askAfter:["say intentions after the touch and go.","are you staying in the pattern after the touch and go?"],
  afterLeft:["after the touch and go, left turnout approved."],
  afterRight:["after the touch and go, right turnout approved."],
  afterStraight:["after the touch and go, straight out approved."],
  afterClosed:["after the touch and go, make right closed traffic."],
  changeClosed:["right closed traffic approved. Report midfield right downwind."],
  departLeft:["left turnout approved, proceed on course."],
  departRight:["right turnout approved, proceed on course."],
  departStraight:["straight out approved, proceed on course."],
  holdHeading:["fly runway heading, I’ll call your turn. Runway three two, cleared for takeoff."],
  leftNow:["left turnout approved, on course."],
  rightNow:["right turnout approved, on course."],
  askShort:["are you able a short approach?","can you make a short approach for departing traffic?"],
  askOption:["are you able to make this one a full stop?","unable touch and go due to traffic. Can you accept a full stop?"],
  reportBase:["report right base, Runway three two.","continue right downwind, report turning base for Runway three two."],
  reportAbeam:["report abeam the numbers, Runway three two.","report abeam the approach end of Runway three two."],
  callMile:["continue, Runway three two. Report a one mile final."],
  sayLeg:["say your position in the pattern.","verify your position."],
  sayApproach:["say your landing intentions.","verify full stop or pattern work."],
  delayedReport:["continue, report midfield right downwind."],
  proceedFinal:["continue, report a one mile final, Runway three two."],
  leftOrbit:["make one left three sixty for spacing. Report back on downwind."],
  wideBase:["continue downwind for spacing. I will call your base."],
  highCross:["Liberty Tower, maintain V F R at or above two thousand five hundred. Proceed direct the field. Report overhead."],
  transitionAgain:["verify at or above two thousand five hundred, report overhead."],
  crossingDelay:["remain outside the Delta, traffic over the field. I’ll call you."],
  crossingContinue:["proceed on course. Report clear of the Delta."],
  requestCross:["say your direction of flight across the field."],
  crossingPath:["transition approved at or above two thousand five hundred. Report over the airport."],
  straightToPattern:["enter right downwind Runway three two. Report midfield."],
  returnField:["enter right downwind for Runway three two. Report midfield."],
  waitOutside:["remain outside the Class Delta. Stand by.","remain outside the Delta. I’ll call you back."],
  transitOut:["roger, frequency change approved."],
  exitOnly:["turn right at Foxtrot. Stay with me.","right at Foxtrot, remain this frequency."],
  parkQuery:["what’s your parking destination?"],
  backGround:["contact Ground one two one point seven for taxi back."],
  parkGround:["contact Ground one two one point seven."],
  outboundCheck:["report leaving the Delta.","report clear of the Class Delta."],
  repeatLeg:["say again your position."],
};

// These include all the information in the matching instruction. For
// instance, a hold limit is never added to an ordinary taxi clearance.
const alternate={
  "ground.again":["say again your request."],
  "ground.position":["say your location on the airport."],
  "ground.parking":["say parking destination."],
  "ground.taxi":["Runway three two, taxi via Bravo, then Mike."],
  "ground.first":["left on Bravo, hold short of Foxtrot."],
  "ground.last":["right on Mike, hold short of Runway three two."],
  "ground.tower":["contact Liberty Tower one one eight point one.","over to Tower, one one eight point one."],
  "ground.park":["taxi to the ramp via Bravo.","via Bravo to the F B O ramp."],
  "ground.parkFirst":["left on Bravo, straight ahead to the F B O ramp."],
  "tower.direction":["which way are you headed today?","say direction of flight.","what direction will you be departing?"],
  "tower.extend":["extend your downwind. I’ll call your base.","continue on the right downwind, I’ll call the base."],
  "tower.short":["landing traffic, hold short of Runway three two."],
  "tower.intent":["what are your intentions?"],
  "tower.position":["say your present position."],
  "tower.clearClosed":["right closed traffic approved. Runway three two, cleared for takeoff."],
  "tower.clearAndAsk":["Runway three two, cleared for takeoff, say direction of flight."],
  "tower.moreTime":["roger. Let me know when you’re ready for departure."],
  "tower.squawkVFR":["squawk V F R when able."],
  "tower.downwind":["report midfield on the right downwind."],
  "tower.extendUp":["extend your upwind, I’ll call the crosswind."],
  "tower.landAfter":["traffic’s no factor. Runway three two, cleared to land."],
  "tower.checkReady":["are you ready to go?"],
  "tower.downwindPlan":["what are your landing intentions?","say full stop or touch and go."],
  "tower.exit":["right turn at Foxtrot, contact Ground one two one point seven when clear."],
  "tower.released":["frequency change approved. Have a good flight.","frequency change approved, see you next time."],
  "tower.handoff":["contact Liberty Ground one two one point seven."],
  "tower.goAck":["roger, right closed traffic, report midfield downwind."],
  "tower.check0":["Liberty Tower, do you have Bravo?"],
  "tower.check1":["Liberty Tower, do you have Foxtrot?"],
  "ground.code0":["do you have information Bravo?"],
  "ground.code1":["verify you have Foxtrot."],
};
const greetings=["good morning","good afternoon","good evening"];
export function extraLines(field){
  const lines=new Map();
  const add=(key,who,station,text,target=null,own=false,alternateFor=null)=>{
    if(lines.has(key))throw Error("Duplicate radio line "+key);
    const voice=who?pilotVoicesByModel[who.model].at(who.voiceSlot??-1):station==="tower"?"James":station==="departure"?"Greggy":"af_kore";
    const speaker=who?who.call:station==="departure"?radarName:field.short+" "+(station==="ground"?"Ground":"Tower");
    lines.set(key,{key,who,station,voice,text,target,own,role:who?who.role:station,speaker,alternateFor});
  };
  if(field.tower){
    radarLines(add);
    const control=(key,text,variant)=>add(key,null,key.split(".")[0],text,"own",true,variant);
    const variants={
      ground:{sayParking:"parking",readyToCopy:"bayWait"},
      tower:{callMile:"final",sayLeg:"position",delayedReport:"downwind",proceedFinal:"final",wideBase:"extend",
        straightToPattern:"enterPattern",returnField:"enterPattern",transitOut:"released"}
    };
    for(const [station,commands] of Object.entries({ground,tower}))
      for(const [id,choices] of Object.entries(commands)){
        const key=station+"."+id;
        const base=variants[station][id];
        choices.forEach((text,i)=>control(i?key+"_"+i:key,text,base?station+"."+base:i?key:null));
      }
    for(const [key,choices] of Object.entries(alternate))
      choices.forEach((text,i)=>control(key+"_v"+i,text,key));
    for(const [station,label] of [["ground","Liberty Ground"],["tower","Liberty Tower"]]){
      for(const [i,hello] of greetings.entries())
        control(station+".hello"+i,label+", "+hello+", go ahead.");
    }
    for(const [i,weather] of ["three two zero at five","three one zero at seven","three three zero at six"].entries()){
      const wind="wind "+weather+". Runway three two, ";
      control("tower.windTakeoff"+i,wind+"cleared for takeoff.");
      control("tower.windLand"+i,wind+"cleared to land.");
      control("tower.windTouch"+i,wind+"cleared touch and go.");
    }
  }
  for(const a of radioFleet){
    const id=callName(a),n="November "+spellString(a.tail),rw=localRunway(field),side=field.side,ap=field.short;
    if(!field.tower){
      const ctaf=(key,line,alt)=>add(a.id+"."+key,a,"ctaf",`${ap} traffic, ${id}, ${line}, ${ap}.`,null,false,alt?a.id+"."+alt:null);
      ctaf("inboundV",`entering ${side} downwind ${rw} on the forty-five, full stop`,"inbound");
      ctaf("downwindV",`${side} downwind, ${rw}, full stop`,"downwind");
      ctaf("baseV",`${side} base for ${rw}`,"base");
      ctaf("finalV",`on final for ${rw}, full stop`,"final");
      ctaf("shortV",`short final, ${rw}, full stop`,"short");
      ctaf("taxiV",`on the ramp, taxiing via Alpha for ${rw}`,"taxi");
      ctaf("departV",`taking ${rw} at Alpha Four for a straight out departure`,"depart");
      ctaf("stayV",`departing ${rw}, staying in the pattern, ${side} traffic`,"stay");
      ctaf("crosswindV",`${side} crosswind ${rw}`,"crosswind");
      ctaf("readyV",`holding short at Alpha Four for the traffic on final, ${rw}`);
      ctaf("aroundV",`going around, back into ${side} traffic, ${rw}`,"around");
      ctaf("clearV",`off ${rw} at Alpha Two, taxiing to the ramp`,"clear");
      ctaf("second",`number two, ${side} downwind ${rw} behind the traffic`);
      ctaf("extended",`we’ll extend our ${side} downwind for spacing, ${rw}`);
      ctaf("holding",`holding short of ${rw} at Alpha Four`);
      ctaf("touchIntent",`${side} downwind for ${rw}. We'll be a touch and go`);
      ctaf("inboundTouch",`on the forty-five for ${side} downwind ${rw}, touch and go`);
      ctaf("stayShort",`holding short for your arrival, ${rw}`);
      ctaf("passFirst",`we have you in sight, we’ll follow you on the forty-five for ${rw}`);
      ctaf("spacingCheck",`on the forty-five for ${rw}. Aircraft on downwind, say position`);
      ctaf("extendReady",`holding short of ${rw}, are you able to extend downwind`);
      ctaf("waitingTakeoff",`holding short, we'll wait for you to land on ${rw}`,"waitingFor");
      ctaf("thanks",`we'll be departing ${rw} straight out, thanks for the spacing`);
      ctaf("holdFinal",`holding short at Alpha Four, traffic on final for ${rw} in sight`,"readyV");
      ctaf("followDownwind",`turning ${side} downwind, number two for ${rw}`);
      ctaf("runup",`in the run-up area for ${rw}`);
      ctaf("longFinal",`two mile final, ${rw}, full stop`);
      ctaf("patternCheck",`aircraft on downwind, are you full stop or staying in the pattern`);
      ctaf("distanceCheck",`holding short of ${rw}. Aircraft on final, what’s your distance`,"howFar");
      ctaf("followUp",`we’ll wait for you, holding short of ${rw}`,"wait");
      ctaf("fromNorth","six miles north, southbound at two thousand five hundred, will cross midfield");
      ctaf("fromSouth","six miles south, northbound at two thousand five hundred, will cross midfield");
      ctaf("midfieldSouth","over midfield at two thousand five hundred, southbound");
      ctaf("outSouth","five miles south, clear of the area");
      ctaf("crossingV","crossing midfield northbound at two thousand five hundred","overhead");
      ctaf("landingAgain",`turning ${side} base ${rw} for a full stop`);
      ctaf("fullOnBase",`${side} base for ${rw}, full stop`);
      ctaf("shortTouch",`short final ${rw}, touch and go`);
      ctaf("mileTouch",`one mile final ${rw}, touch and go`);
      ctaf("touchOnBase",`${side} base for ${rw}, touch and go`);
      ctaf("touchBase",`turning ${side} base ${rw}, touch and go`);
      ctaf("rollout",`rolling out on ${rw}, still on the runway`);
      ctaf("rollingAfter",`departing ${rw} after the touch and go, staying in the pattern`);
      ctaf("waitingFor",`we’ll stay clear of ${rw} until you’re down`);
      add(a.id+".radio",a,"ctaf",`${id}, loud and clear.`);
      add(a.id+".radioAlt",a,"ctaf",`Reading you five by five, ${id}.`);
    }else{
      const pilot=(station,key,text,alt)=>add(a.id+".to"+station+"."+key,a,station.toLowerCase(),text,null,false,alt?a.id+".to"+station+"."+alt:null);
      const atc=(station,key,text,alt)=>add(a.id+".from"+station+"."+key,null,station.toLowerCase(),n+", "+text+".",a.id,false,alt?a.id+".from"+station+"."+alt:null);
      add("tower.onBase-"+a.id,null,"tower",`traffic, ${a.short} on right base. Report in sight.`,"own",true);
      pilot("Tower","readyV",`Liberty Tower, ${id}, ready to go, Runway three two at Mike, straight out.`,"ready");
      pilot("Tower","readyClosedV",`Liberty Tower, ${id}, holding short at Mike, Runway three two, requesting right traffic.`,"readyClosed");
      pilot("Tower","onFinal",`${id}, on final for Runway three two, full stop.`);
      pilot("Tower","mileV",`${id}, one mile final for three two.`,"mile");
      pilot("Tower","downwindV",`Liberty Tower, ${id} on right downwind Runway three two, full stop.`,"downwind");
      pilot("Tower","takeoffV",`cleared for takeoff three two, ${id}.`,"takeoff");
      pilot("Tower","landV",`cleared to land three two, ${id}.`,"land");
      pilot("Tower","holdV",`holding short of Runway three two, ${id}.`,"hold");
      pilot("Tower","baseV",`${id}, turning right base, Runway three two.`,"base");
      pilot("Tower","touchDown",`${id}, midfield right downwind, Runway three two, request touch and go.`);
      pilot("Tower","touchLeg",`Liberty Tower, ${id}, right downwind for Runway three two, request touch and go.`);
      pilot("Tower","turnTouch",`right base, runway three two, cleared touch and go, ${id}.`);
      pilot("Tower","pastMidfield",`past midfield, two thousand five hundred, ${id}.`);
      pilot("Tower","fromNorth",`Liberty Tower, ${id}, six miles north, two thousand five hundred, request southbound transition overhead.`);
      atc("Tower","enterSouth","Liberty Tower, southbound transition approved, at or above two thousand five hundred, report midfield");
      pilot("Tower","windCheck",`Liberty Tower, ${id}, wind check please.`);
      pilot("Tower","trafficThanks",`roger, ${id}.`);
      pilot("Tower","northReady",`Liberty Tower, ${id}, ready at Mike for Runway three two, northbound.`);
      pilot("Tower","southReady",`Tower, ${id}, holding short Runway three two at Mike, southbound departure.`);
      pilot("Tower","northRead",`right turnout, three two, cleared for takeoff, ${id}.`);
      pilot("Tower","southRead",`left turnout, three two, cleared for takeoff, ${id}.`);
      atc("Tower","north","right turnout approved, Runway three two, cleared for takeoff");
      atc("Tower","south","left turnout approved, Runway three two, cleared for takeoff");
      atc("Tower","turnTouch","turn right base now, Runway three two, cleared touch and go");
      atc("Tower","contact","contact Ground one two one point seven");
      atc("Tower","holdLine","hold short of Runway three two");
      atc("Tower","cancel","cancel takeoff clearance for traffic. Hold short of Runway three two");
      atc("Ground","bayExit","Runway three two, taxi via Bravo, Mike. Contact Tower one one eight point one");
      pilot("Ground","bayExit",`Runway three two via Bravo, Mike, over to Tower one one eight point one, ${id}.`);
      atc("Tower","holdV","landing traffic, hold short of Runway three two","hold");
      atc("Tower","clearV","right at Foxtrot, contact Ground one two one point seven","clear");
      for(const [i,wind] of ["three two zero at five","three one zero at seven","three three zero at six"].entries())
        atc("Tower","wind"+i,"wind "+wind);
      pilot("Ground","taxiV",`Liberty Ground, ${id} at the F B O ramp, request taxi to the run-up area.`,"taxi");
      pilot("Ground","checkedV",`Ground, ${id}, ready to continue from the run-up area.`,"checked");
      pilot("Ground","clearV",`Ground, ${id} off Runway three two at Foxtrot for the F B O.`,"clear");
      pilot("Ground","needRunup",`affirmative, we need a run-up, ${id}.`);
      pilot("Ground","location",`Liberty Ground, ${id}, we're on the F B O ramp.`);
      pilot("Ground","runupV",`Bravo to the run-up area, ${id}.`,"runup");
      atc("Ground","askRunup","will you need a run-up");
      atc("Ground","runupV","taxi via Bravo to the run-up area","runup");
      atc("Ground","parkV","taxi via Bravo to the F B O ramp","park");
    }
  }
  if(field.metro){
    // Only record lines with a changed airport name, handoff or taxi
    // instruction. Identical takes share their original files.
    for(const [key,line] of [...channelBook(field),...lines]){
      const text=key==="ground.active"?"expect Runway three two left for departure.":
        key==="tower.active"?"Runway three two left for arrivals, right traffic. Expect parallel departures.":
        key==="departure.active"?"Summit is landing Runway three two left.":localWords(field,line.text);
      if(text===line.text)lines.delete(key);
      else lines.set(key,{...line,text});
    }
    // A second marked exit keeps the parallel moving when a pilot
    // stopped at Foxtrot is still working out a taxi clearance.
    for(const a of radioFleet){
      const id=callName(a),n="November "+spellString(a.tail);
      add(a.id+".fromTower.golf",null,"tower",`${n}, right at Golf, contact Ground point niner.`,a.id);
      add(a.id+".toTower.golf",a,"tower",`Right at Golf, over to Ground point niner, ${id}.`);
      add(a.id+".toGround.clearGolf",a,"ground",`Summit Ground, ${id}, clear of three two left at Golf, taxi to the ramp.`);
      add(a.id+".fromTower.turnContinue",null,"tower",`${n}, turn right base now, continue.`,a.id);
      add(a.id+".toTower.turnContinue",a,"tower",`Right base, continuing, ${id}.`);
    }
    add("ground.copyRoute",null,"ground","did you copy your taxi instructions?","own",true);
    add("ground.copyCross",null,"ground","did you copy the runway crossing clearance?","own",true);
    add("ground.waitGolf",null,"ground","hold position on Foxtrot. I’ll call you for taxi.","own",true);
    metroTrafficLines(add);
    for(const [name,text] of taxiPhrases())add("ground."+name,null,"ground",text,"own",true);
  }
  return lines;
}
