// Radio lines for the shared-frequency simulator. The speaker, target and
// station are distinct: a controller talking to a visitor is still the
// controller. Only the exact selected aircraft's identifier is spliced in.
// AIM 4-1-9, 4-2, 4-3; JO 7110.65 3-7 through 3-10.
import {cherokee,bonanza,mooney,cirrus,skyhawk,diamond} from "./traffic.js?v=3f063e549a";
import {spellString,speakRunway} from "../js/callsign.js?v=3f063e549a";
import {pilotVoicesByModel} from "../js/traffic-voices.js?v=3f063e549a";

// Fictional Liberty uses a simple circular Class D surface area. Real
// limits are chart-specific. The 2,500 ft MSL top here is included.
export const frequencyFields=[
  {id:"KSQM",delta:{radius:4.5,top:2500},short:"Liberty",name:"Liberty Municipal",side:"right",rw:"32",hold:"Mike",exit:"Foxtrot",tower:true,station:"tower",freq:"118.1"},
  {id:"KSQA",short:"Butler County",name:"Butler County",side:"left",rw:"24",hold:"Alpha Four",exit:"Alpha Two",station:"ctaf",freq:"122.7"},
  {id:"KSQT",short:"Twin Star",name:"Twin Star",side:"right",rw:"30",hold:"Alpha Four",exit:"Alpha Two",station:"ctaf",freq:"122.8"}
];
export const radioFleet=[cherokee,bonanza,mooney,cirrus,skyhawk,diamond];
export const airportById=id=>frequencyFields.find(f=>f.id===id)||frequencyFields[0];
export const callName=a=>a.short+" "+spellString(a.tail);
export const localRunway=f=>"Runway "+speakRunway(f.rw);
export const conditions=[
  {word:"Bravo",wind:320,speed:5,report:"wind three two zero at five"},
  {word:"Foxtrot",wind:310,speed:7,report:"wind three one zero at seven"},
  {word:"Hotel",wind:330,speed:6,report:"wind three three zero at six"}
];

// These are complete instructions following the radio address. No text is
// generated from what the recognizer *thinks* the student said.
export function stationPhrases(){
  const tower={
    wind0:conditions[0].report,wind1:conditions[1].report,wind2:conditions[2].report,
    again:"say again.",slow:"say again slowly.",standby:"stand by.",
    position:"say position.",intent:"say intentions.",direction:"say direction of departure.",
    arrivalPattern:"Liberty Tower, enter right downwind, Runway three two. Report midfield.",
    arrivalStraight:"Liberty Tower, make straight in, Runway three two. Report three mile final.",
    check0:"Liberty Tower, verify you have information Bravo.",
    check1:"Liberty Tower, verify you have information Foxtrot.",
    check2:"Liberty Tower, verify you have information Hotel.",
    enterPattern:"enter right downwind, Runway three two. Report midfield.",
    enterStraight:"make straight in, Runway three two. Report three mile final.",
    reportThree:"report three mile final, Runway three two.",
    checkReady:"verify ready for departure.",moreTime:"roger, advise when ready.",
    short:"hold short of Runway three two, landing traffic.",
    shortIn: "hold short of Runway three two. Traffic on short final.",
    shortDepart:"hold short of Runway three two, departing traffic.",
    shortBusy:"hold short of Runway three two, runway occupied.",
    repeatShort:"read back hold short instructions.",
    trafficShort:"traffic will hold short of Runway three two.",
    takeoffCheck:"verify ready for immediate departure.",
    correctShort:"negative, hold short of Runway three two.",
    wrongRunway:"negative, Runway three two.",
    stop:"cancel takeoff clearance, hold short of Runway three two, traffic on final.",
    cancel:"cancel takeoff clearance, hold short of Runway three two. Advise when ready.",
    clearStraight:"Runway three two, cleared for takeoff.",
    clearAndAsk:"Runway three two, cleared for takeoff. Say direction of departure.",
    waitInPosition:"hold position, traffic departing.",
    notReady:"hold position. Advise when ready.",
    cancelInPosition:"cancel takeoff clearance, hold position. Advise when ready.",
    cancelLineUp:"hold short of Runway three two. Advise when ready.",
    readbackLineup:"read back line up and wait instructions.",
    squawkVFR:"when able, squawk V F R.",
    clearClosed:"make right closed traffic, Runway three two, cleared for takeoff.",
    clearLeft:"left turnout approved, Runway three two, cleared for takeoff.",
    askRight:"verify requesting right closed traffic.",
    onCourse:"on course approved.",
    clearRight:"right turnout approved, Runway three two, cleared for takeoff.",
    extendUp:"extend upwind, I’ll call your crosswind.",
    cross:"turn right crosswind, report midfield downwind.",
    downwind:"report midfield right downwind Runway three two.",
    approved:"right closed traffic approved, report midfield downwind.",
    released:"frequency change approved, good day.",
    extend:"extend right downwind, I’ll call your base.",
    keepExtending:"continue downwind, I’ll call your base.",
    cannotShort:"unable short approach, extend downwind, I’ll call your base.",
    shortOK:"make short approach, Runway three two, cleared to land.",
    base:"turn right base now, Runway three two, continue.",
    baseFull:"turn right base now, Runway three two, cleared to land.",
    baseTouch:"turn right base now, Runway three two, cleared touch and go.",
    baseOption:"turn right base now, Runway three two, cleared for the option.",
    baseStopGo:"turn right base now, Runway three two, cleared stop and go.",
    baseLow:"turn right base now, Runway three two, cleared low approach.",
    land:"Runway three two, cleared to land.",
    landAfter:"traffic no factor, Runway three two, cleared to land.",
    touch:"Runway three two, cleared touch and go.",
    option:"Runway three two, cleared for the option.",
    stopGo:"Runway three two, cleared stop and go.",
    low:"Runway three two, cleared low approach.",
    delayAck:"roger, advise when ready to continue.",
    followCheck:"verify you are following number one.",
    changeAck:"roger, advise any delay on the runway.",
    onlyFull:"unable touch and go, can you accept a full stop?",
    occupied:"Runway three two, continue, traffic on the runway.",
    exiting:"Runway three two, continue, traffic turning off.",
    negativeLand:"negative, landing clearance not issued, continue.",
    waitLand:"negative, continue. Landing clearance will be delayed.",
    final:"Runway three two, continue, report one mile final.",
    go:"go around, traffic on the runway, make right closed traffic.",
    goSpacing:"go around, make right closed traffic, spacing.",
    goConfirm:"verify going around.",
    goAck:"roger, make right closed traffic, report midfield downwind.",
    exit:"turn right at Foxtrot, contact Ground one two one point seven when clear.",
    handoff:"contact Ground one two one point seven.",
    stay:"stay with me, taxi to the ramp via Bravo.",
    negativeTakeoff:"negative, hold short Runway three two. I’ll call you.",
    roger:"roger.",sayFull:"say full call sign.",
    downwindPlan:"verify full stop or touch and go.",
    confirm:"verify you have the traffic in sight.",
    repeatBase:"extend downwind. I will call your base.",
    // The other airplane can clear or go around before our pilot answers.
    gone:"traffic no factor, report one mile final.",
    aheadAround:"traffic ahead is going around. Runway three two, continue."
  };
  const ground={
    again:"say again.",position:"say position.",parking:"say parking.",sayFull:"say full call sign.",
    wind0:conditions[0].report,wind1:conditions[1].report,wind2:conditions[2].report,
    taxi:"Runway three two, taxi via Bravo, Mike.",
    limit:"Runway three two, taxi via Bravo, hold short of Foxtrot.",
    hold:"hold short of Foxtrot on Bravo.",
    proceed:"continue taxi to Runway three two via Bravo, Mike.",
    first:"turn left on Bravo, hold short of Foxtrot.",
    second:"continue on Bravo, hold short of Mike.",
    last:"turn right on Mike, hold short of Runway three two.",
    short:"negative, hold short of Runway three two.",
    tower:"contact Tower one one eight point one.",
    towerCode:"squawk four two six three, contact Tower one one eight point one.",
    park:"taxi to the F B O ramp via Bravo.",
    parkFirst:"turn left on Bravo. Continue straight ahead to the F B O ramp.",
    roger:"roger.",standby:"stand by.",
    repeatHold:"read back hold short instructions.",
    stop:"hold position.",
    code0:"verify you have information Bravo.",
    code1:"verify you have information Foxtrot.",
    code2:"verify you have information Hotel."
  };
  for(const a of radioFleet){
    const name=a.short;
    tower["lineup-"+a.id]=`Runway three two, line up and wait. Traffic, ${name} departing.`;
    tower["traffic-"+a.id]=`traffic, ${name} on final for Runway three two, report in sight.`;
    tower["trafficBase-"+a.id]=`traffic, ${name} turning right base, report in sight.`;
    tower["follow-"+a.id]=`number two, follow the ${name} on final. Runway three two, continue.`;
    tower["followingBase-"+a.id]=`number two, follow the ${name} on right base. Runway three two, continue.`;
    ground["yield-"+a.id]=`hold short of Foxtrot, give way to the ${name} exiting the runway.`;
  }
  return {tower,ground};
}

function onAdvisory(field,a){
  const rw=localRunway(field), side=field.side, name=field.short;
  const call=words=>`${name} traffic, ${callName(a)}, ${words}, ${name}.`;
  return {
    inbound:call(`on the forty-five for ${side} downwind ${rw}, full stop`),
    downwind:call(`midfield ${side} downwind ${rw}, full stop`),
    touchDownwind:call(`${side} downwind ${rw}, touch and go`),
    extend:call(`extending ${side} downwind ${rw} for the traffic ahead`),
    base:call(`turning ${side} base ${rw}`),
    touchFinal:call(`final ${rw}, touch and go`),
    final:call(`final ${rw}, full stop`),
    short:call(`short final ${rw}`),
    mile:call(`one mile final ${rw}, full stop`),
    clear:call(`clear of ${rw} on Alpha Two`),
    rolling:call(`still on ${rw}, turning off at Alpha Two`),
    leaving:call(`leaving the pattern straight out, ${rw}`),
    taxi:call(`taxiing from the ramp to ${rw} via Alpha`),
    ready:call(`holding short of ${rw} for landing traffic`),
    depart:call(`departing ${rw}, straight out`),
    stay:call(`departing ${rw}, staying in ${side} traffic`),
    crosswind:call(`turning ${side} crosswind ${rw}`),
    around:call(`going around ${rw}, staying in the pattern`),
    away:call(`departing the pattern straight out, ${rw}`),
    howFar:call(`holding short ${rw}. Traffic on final, how far out are you`),
    where:call(`holding short of ${rw}. Traffic on downwind, where are you now`),
    wait:call(`we have the traffic, we’ll hold short of ${rw}`),
    spacing:call(`we’re turning ${side} base behind the traffic, ${rw}`),
    behind:call(`we’ll follow you, ${side} downwind ${rw}`),
    transit:call("six miles south, two thousand five hundred, crossing overhead northbound"),
    overhead:call("over midfield at two thousand five hundred, northbound"),
    out:call("five miles north, clear of the area")
  };
}

function onTower(a){
  const id=callName(a);
  const n="November "+spellString(a.tail);
  const tower=body=>n+", "+body+".";
  const pilot=body=>body+", "+id+".";
  return {
    toTower:{
      downwind:pilot("midfield right downwind, three two, full stop"),
      base:pilot("right base, three two"),
      mile:pilot("one mile final, Runway three two"),
      ready:`Liberty Tower, ${id}, holding short three two at Mike, ready for departure, straight out.`,
      readyClosed:`Liberty Tower, ${id}, holding short three two at Mike, ready for right closed traffic.`,
      hold:pilot("hold short Runway three two"),
      continue:pilot("continuing, three two"),
      extend:pilot("extending downwind, you’ll call my base"),
      turn:pilot("right base, Runway three two, cleared to land"),
      land:pilot("Runway three two, cleared to land"),
      touch:pilot("Runway three two, cleared touch and go"),
      takeoff:pilot("Runway three two, cleared for takeoff"),
      closed:pilot("right closed traffic, three two, cleared for takeoff"),
      around:pilot("going around, three two"),
      right:pilot("right traffic, report midfield"),
      clear:pilot("over to Ground, point seven"),
      transit:`Liberty Tower, ${id}, six miles south, two thousand five hundred, request northbound transition overhead.`,
      enter:pilot("at or above two thousand five hundred, report midfield"),
      overhead:pilot("over midfield, two thousand five hundred"),
      out:pilot("frequency change approved, thanks")
    },
    fromTower:{
      hold:tower("hold short of Runway three two, landing traffic"),
      continue:tower("Runway three two, continue, traffic on the runway"),
      extend:tower("extend downwind, I’ll call your base"),
      turn:tower("turn right base now, Runway three two, cleared to land"),
      land:tower("Runway three two, cleared to land"),
      touch:tower("Runway three two, cleared touch and go"),
      takeoff:tower("Runway three two, cleared for takeoff"),
      closed:tower("make right closed traffic, Runway three two, cleared for takeoff"),
      right:tower("roger, make right traffic, report midfield downwind"),
      clear:tower("turn right at Foxtrot, contact Ground point seven"),
      enter:tower("Liberty Tower, northbound transition approved, at or above two thousand five hundred, report midfield"),
      roger:tower("roger"),
      out:tower("frequency change approved")
    },
    toGround:{
      taxi:`Liberty Ground, ${id}, at the ramp, ready to taxi for departure.`,
      runup:pilot("via Bravo to the run-up area"),
      checked:`Liberty Ground, ${id}, run-up complete, ready to taxi.`,
      mike:pilot("Runway three two via Mike, over to Tower one one eight point one"),
      clear:`Liberty Ground, ${id}, clear of three two at Foxtrot, taxi to the ramp.`,
      park:pilot("to the ramp via Bravo")
    },
    fromGround:{
      runup:tower("taxi to the run-up area via Bravo"),
      mike:tower("Runway three two, taxi via Mike. Contact Tower one one eight point one"),
      park:tower("taxi to the ramp via Bravo")
    }
  };
}

// Both the audio build and the running simulation draw from this registry.
// Every variant has an unambiguous speaker, even in a Tower exchange.
export function channelBook(field){
  const book=new Map();
  const put=(key,who,station,voice,text,target=null,own=false)=>{
    book.set(key,{key,who,station,voice,text,target,own,role:who?who.role:station,
      speaker:who?who.call:field.short+" "+(station==="ground"?"Ground":"Tower")});
  };
  if(field.tower){
    for(const [station,commands] of Object.entries(stationPhrases())){
      for(const [k,text] of Object.entries(commands))put(station+"."+k,null,station,station==="tower"?"James":"af_kore",text,"own",true);
    }
  }
  for(const a of radioFleet){
    const voice=pilotVoicesByModel[a.model].at(-1);
    if(!field.tower){
      for(const [k,text] of Object.entries(onAdvisory(field,a)))
        put(a.id+"."+k,a,"ctaf",voice,text);
      continue;
    }
    for(const [side,sentences] of Object.entries(onTower(a))){
      const who=side.startsWith("to") ? a : null;
      const station=side.endsWith("Tower")?"tower":"ground";
      for(const [k,text] of Object.entries(sentences))
        put(a.id+"."+side+"."+k,who,station,who?voice:station==="tower"?"James":"af_kore",text,who?null:a.id);
    }
  }
  return book;
}
