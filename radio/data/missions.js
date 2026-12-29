import {controllerScript} from "./controller-calls.js?v=81b973d36b";
import {bonanza,bonanza44,cherokee,mooney,skyhawk,skyhawk512,vision,visitors,localTraffic,spacingArrival,trafficAt,pickTraffic} from "./traffic.js?v=81b973d36b";
import {departureInfo,departureHandoff,approachCode,approachTransfer,approachCheckIn,towerAtis,afterLanding,weatherReport} from "./regional.js?v=81b973d36b";
import {airspaceMissions,normalPattern,enroute} from "./airspace.js?v=81b973d36b";
// 9 Generic Aviation Radio Missions + Dynamic Random Flight Generator.
// - 5 Towered Class C missions at KSQR (Squawk Regional, Squawk Regional ID)
// - 4 Non-Towered CTAF missions at KSQF (Squawk Field Airport, Squawk Field ID — Right Traffic Rwy 30!)
// Every traffic aircraft uses a 3D model matching its radio identity positioned at an
// actual airport node, and choreographed `trafficMoves` animate them landing, rolling out, and clearing runways
// BEFORE they ever announce "clear of the runway"!

export function buildAwosBroadcast(airport, w) {
  const weather=weatherReport(w,"awos");
  const station=airport.name+" automated weather observation. ";
  return {
    role: "awos",
    speaker: `${airport.shortName} AWOS · ${airport.freqs.awos.freq}`,
    text: station+weather.text,
    tts: station+weather.tts,
  };
}

// Keep the issued clearance and its recording on the same source text.
// Runway labels are expanded by spokenExample after the exercise rotates.
function landingClearance(cs, touch, lead="") {
  const instruction=touch ? "cleared touch and go, make right closed traffic" : "cleared to land";
  return {
    role:"tower", speaker:"Squawk Tower · 118.1", setsAbbrev:true,
    text:`${cs.abbrevSpoken}, ${lead}Runway 28 Right, ${instruction}.`
  };
}
function landingChecks(touch) {
  return touch ? [
    {any:["cleared touch and go","cleared for touch and go","cleared for the touch and go","touch and go"],label:"Cleared touch and go",critical:true},
    {any:["right closed traffic","right traffic","right pattern"],label:"Right closed traffic"}
  ] : [{any:["cleared to land"],label:"Cleared to land",critical:true}];
}
function goAround(cs) {
  return {
    role:"tower", speaker:"Squawk Tower · 118.1", setsAbbrev:true,
    text:`${cs.abbrevSpoken}, go around. Traffic still on 28 Right. Climb straight ahead, right traffic 28 Right.`
  };
}
function followingChecks(){
  return [
    {any:["right downwind","downwind"],label:"Right downwind",critical:true},
    {any:["extend","extending","follow","following","behind","number two","number 2"],label:"Extending or following traffic",critical:true}
  ];
}
function rampRequest(){
  return [
    {any:["fbo","ramp","parking"],label:"Position (the FBO)",critical:true},
    {any:["taxi","taxiing"],label:"Request to taxi",critical:true}
  ];
}
const holdShortPrompt = "Runway 28L is your departure runway. Read back the runway, taxi route and instruction to hold short of Runway 28R.";
function taxiClearance(cs, crossing){
  const route=crossing
    ? "Runway 28 Left, taxi via Bravo, Foxtrot, hold short of Runway 28 Right. Landing traffic."
    : "Runway 28 Right, taxi via Bravo, Mike.";
  return {role:"ground",speaker:"Squawk Ground · 121.7",text:`${cs.fullSpoken}, Squawk Ground, ${route}`};
}
function crossClearance(cs){
  return {
    role:"ground",speaker:"Squawk Ground · 121.7",setsAbbrev:true,
    text:`${cs.abbrevSpoken}, traffic is clear. Cross Runway 28 Right at Foxtrot, continue via Alfa to Runway 28 Left. Contact Tower one one eight point one.`
  };
}
// Keep the arrival on short final until the student is in a position to
// watch it land. Only issue the crossing after it has turned clear at Whiskey.
function holdAtFoxtrot(cs,id,label){
  return {
    id:"wait-28r-traffic",kind:"taxi",routeHint:[],waitForTraffic:true,
    prompt:"You’re holding short at Foxtrot. What can you do while the runway is occupied?",
    trafficCue:`Watch ${label} land, pass Foxtrot and turn off at Whiskey. Wait for Ground.`,
    choices:[
      {label:"Hold short and watch the arrival",correct:true,path:["hs_28r_f"],
       trafficMoves:[{id,path:["rwy_28r_td","rwy_28r_md","rwy_28r_w","twy_b_whiskey","twy_b_w"],durationMs:7200}]},
      {label:"Cross behind the jet",correct:false,incursion:true,
       lesson:"A passing aircraft does not release a hold. Wait for Ground to clear you across."}
    ],
    arrivalAtc:crossClearance(cs)
  };
}
function crossReadback(cs){
  return {
    prompt:"Read back the crossing runway and intersection, onward route, destination runway and Tower frequency.",
    hint:`Cross Runway 28 Right at Foxtrot, Alpha to 28 Left, Tower 118.1, ${cs.abbrevSpoken}.`,
    evalSpec:{callsign:true,allowAbbrev:true,crossRunway:"28R",crossAt:"F",taxiways:["A"],taxiCritical:true,destination:"28L",freq:"118.1",freqCritical:true}
  };
}
function regionalArrivalPrompt(w) {
  return `You’re 12 miles east of Squawk Regional at 5,500 ft, outside Class C. Call Squawk Approach (124.6) with your position, altitude, information ${w.atisWord} and plan for a full stop or touch-and-go.`;
}
function towerCheckInPrompt(intent) {
  return `Approach handed you off. Check in with Squawk Tower (118.1) using your full callsign and state your plan for a ${intent}.`;
}
function entryTrafficPrompt(aircraft) {
  return `You’re still inbound. Read back the downwind entry and runway, then tell Tower whether you see the ${aircraft} or are still looking.`;
}
function departureRequest(){
  return [
    {any:["holding short","hold short","at mike","at the end","full length"],label:"Position at the runway"},
    {any:["ready","departure","takeoff"],label:"Ready for departure",critical:true}
  ];
}
function takeoffClearance(cs, runway, w){
  const wind=String(w.windDir).padStart(3,"0");
  return {
    role:"tower",speaker:"Squawk Tower · 118.1",
    text:`${cs.fullSpoken}, Squawk Tower, straight out approved. Wind ${wind} at ${w.windSpd}, Runway ${runway}, cleared for takeoff.`
  };
}

// ---------- Spoken intentions (AIM 4-1-9, AIM 4-3-2/4-3-3) ----------
// Students SAY their intentions; nothing is pre-selected. The evaluator reports which intention it heard
// (res.intent = "tng" | "full" | ...), and the app rebuilds the run with that choice for the current lap.
export const MAX_LAPS = 8;
const INTENT_ANY = ["touch and go", "full stop", "stop and go", "low approach", "the option", "for the option", "to land", "for landing"];

function intentPhrase(isTnG) {
  return isTnG ? "touch and go" : "full stop";
}

function intentSpec(isTnG, critical = false, optional = false) {
  return {
    intent: true,
    optional,
    any: INTENT_ANY,
    label: optional ? "Intentions (optional on this call)" : "Intentions (full stop or touch and go)",
    critical,
    afterRunway: true,
  };
}

function lapIntent(intents, lap) {
  return lap < MAX_LAPS && ["tng","low","stopgo"].includes(intents?.[lap]);
}

/**
 * Squawk Field (non-towered) Runway 30 RIGHT-traffic circuit from downwind to the end of the circuit.
 * Base call -> final call (intentions spoken here) -> either a full-stop landing and "clear of the runway" call,
 * or a touch-and-go (roll, power up, climb out) followed by crosswind + downwind calls and another circuit.
 * Circuits repeat until the student says "full stop" on final (capped at MAX_LAPS).
 */
function buildFieldPatternTail(cs, isTnG, { prefix = "ctaf", fromExt = false, extended = fromExt, clearHint = null, intents = [], lap = 0, taxiIn, taxiOut } = {}) {
  const sfx = lap ? `-l${lap}` : "";
  const id = (s) => `${prefix}${sfx}-${s}`;
  const intent = intents[lap]==="low"?"low approach":intents[lap]==="stopgo"?"stop and go":intentPhrase(isTnG);
  const lapTag = lap ? `Circuit ${lap + 1}: ` : "";
  const basePath = extended ? ["wide_base_30", "final_30_2mi"] : ["base_30", "final_30"];
  const finalPath = extended ? ["final_30_2mi", "final_30", "short_fin"] : ["final_30", "short_fin"];
  const steps = [];
  const ctafSpec = (keywords) => ({
    facility: ["squawk field"],
    facilityLabel: "Squawk Field traffic",
    callsign: true,
    allowAbbrev: true,
    runway: "30",
    runwayCritical: true,
    ctafClosing: true,
    keywords,
  });

  if (!fromExt) {
    steps.push({
      id: id("to-base"),
      lap,
      kind: "taxi",
      routeHint: ["dw_30", "dw_30_ext"],
      prompt: `${lapTag}Fly past the Runway 30 numbers, check for traffic on final and prepare to turn right base.`,
      choices: [
        {
          label: "Fly to the base turn point",
          detail: "Start descending from 1,000 ft and look along final for traffic",
          correct: true,
          path: ["dw_30_ext"],
          // Free the midfield exit before our own landing. The preceding
          // arrival was still at the hold line when it reported clear.
          ...(taxiIn && {trafficMoves:[{id:taxiIn,path:["twy_a_mid","twy_a_w","ramp"],durationMs:4300}]}),
        },
      ],
    });
  }

  steps.push(
    {
      id: id("base"),
      lap,
      kind: "transmit",
      freqKey: "ctaf",
      prompt: `${lapTag}You’re starting the turn from downwind to right base for Runway 30. Announce the turn.`,
      hint: `Squawk Field traffic, ${cs.fullSpoken}, turning right base Runway 30, Squawk Field.`,
      ref: "AIM 4-1-9 · AC 90-66C",
      evalSpec: ctafSpec([{ any: ["right base"], label: "Right base", critical: true }]),
    },
    {
      id: id("fly-base"),
      lap,
      kind: "taxi",
      routeHint: [extended ? "extend_30" : "dw_30_ext", ...basePath],
      prompt: "Fly right base: flaps 20°, keep descending toward about 600 ft, and look up final before you turn.",
      choices: [
        {
          label: "Fly right base and turn final",
          detail: "Check final is clear of traffic before rolling onto centerline",
          correct: true,
          path: basePath,
          // As we turn final, the departing pilot rolls up and waits outside the runway.
          ...(taxiOut && {trafficMoves:[{id:taxiOut,path:["twy_a_e","hs_30"],durationMs:4700}]}),
        },
      ],
    },
    {
      id: id("final"),
      lap,
      decide: true,
      kind: "transmit",
      freqKey: "ctaf",
      prompt: `${lapTag}You’re on final for Runway 30. Announce final and ${intents[lap] ? "your plan for a " + intent : "whether you’ll make a full stop or a touch and go"}.`,
      hint: `Squawk Field traffic, ${cs.fullSpoken}, final Runway 30, ${intent}, Squawk Field.`,
      ref: "AIM 4-1-9",
      evalSpec: ctafSpec([
        { any: ["final"], label: "Final", critical: true },
        intentSpec(isTnG, false),
      ]),
    }
  );

  if (isTnG) {
    const nextLap = lap + 1;
    const nextTnG = lapIntent(intents, nextLap);
    const low=intent==="low approach", stop=intent==="stop and go";
    const path=[...finalPath,...(low?["low_30","upwind_30"]:
      stop?["rwy_30_td"]:["rwy_30_td","rwy_30_rot","upwind_30"])];
    steps.push(
      {
        id: id("tng-runway"),
        lap,
        kind: "taxi",
        routeHint:path,
        prompt:low?"Fly the low approach without touching down and climb back into the pattern.":stop?"In this exercise the runway is suitable for a stop-and-go. Come to a complete stop before the next departure.":"Touch down, then climb back into the pattern using your aircraft’s procedures.",
        choices:[{label:low?"Fly low approach":stop?"Land and come to a stop":"Touch and go on Runway 30",correct:true,path}],
        tng:intent==="touch and go",
      },
      ...(stop?[{id:id("stopped"),kind:"taxi",prompt:"Stopped on the runway. Continue the simulated departure when ready.",choices:[{label:"Depart from a stop",correct:true,path:["rwy_30_rot","upwind_30"]}]}]:[]),
      {
        id: id("tng-crosswind"),
        lap,
        kind: "transmit",
        freqKey: "ctaf",
        prompt: "You’re past the departure end and starting the turn to right crosswind. Announce the turn and that you’re staying in the pattern.",
        hint: `Squawk Field traffic, ${cs.fullSpoken}, turning right crosswind Runway 30, remaining in the pattern, Squawk Field.`,
        ref: "AC 90-66C",
        evalSpec: ctafSpec([
          { any: ["right crosswind"], label: "Right crosswind", critical: true },
          { any: ["in the pattern", "in the traffic pattern", "closed traffic"], label: "Remaining in the pattern", stayingInPattern: true },
        ]),
      },
      {
        id: id("tng-rejoin"),
        lap,
        kind: "taxi",
        routeHint: ["upwind_30", "cross_30", "dw_30"],
        prompt: "Level off at 1,000 ft (pattern altitude) and turn right onto downwind.",
        choices: [
          {
            label: "Fly crosswind, then turn right downwind",
            detail: "Level at 1,000 ft, about 1/2 to 1 mile from the runway",
            correct: true,
            path: ["cross_30", "dw_30"],
          },
        ],
      },
      {
        id: `${prefix}-l${nextLap}-downwind`,
        lap: nextLap,
        kind: "transmit",
        freqKey: "ctaf",
        prompt: `Circuit ${nextLap + 1}: you're on right downwind for Runway 30. Make your downwind call. (You'll say "touch and go" or "full stop" on final.)`,
        hint: `Squawk Field traffic, ${cs.fullSpoken}, right downwind Runway 30, Squawk Field.`,
        ref: "AIM 4-1-9",
        evalSpec: ctafSpec([
          { any: ["right downwind"], label: "Right downwind", critical: true },
          intentSpec(nextTnG, false, true),
        ]),
      },
      ...buildFieldPatternTail(cs, nextTnG, { prefix, fromExt: false, clearHint, intents, lap: nextLap })
    );
  } else {
    const clearTxt = clearHint || `Squawk Field traffic, ${cs.fullSpoken}, clear of Runway 30 on Alfa Two, Squawk Field.`;
    const path=[...finalPath,"rwy_30_td","rwy_30_mid","rwy_30_ex","clear_mid"];
    steps.push(
      {
        id: id("land"),
        lap,
        kind: "taxi",
        routeHint: path,
        prompt: "Land and turn off on Alpha 2. Continue until the entire airplane is past the hold line.",
        choices: [
          {
            label: "Land Runway 30 and exit at A2",
            detail: "Roll out, then clear past the hold-short line",
            correct: true,
            path,
          },
        ],
      },
      {
        id: id("clear"),
        lap,
        kind: "transmit",
        freqKey: "ctaf",
        prompt: "You’re past the hold line. Report clear of Runway 30 and identify your exit, Alpha 2.",
        hint: clearTxt,
        ref: "AIM 4-1-9",
        evalSpec: {
          ...ctafSpec([{ any: ["clear of", "clear"], label: "Clear of the runway", critical: true }]),
          exitTaxiway: "A2",
        },
      }
    );
  }
  return steps;
}

/**
 * Squawk Regional (towered) Runway 28R right closed traffic completion.
 * Full stop: land -> exit on Foxtrot (+ optional Ground handoff and taxi to the FBO).
 * Touch-and-go: land -> power up -> climb out -> right closed traffic -> midfield report with intentions ->
 * Tower clearance for the next circuit -> readback -> next circuit. Repeats until "full stop".
 */
function buildRegionalLandingTail(cs, w, realism, isTnG, { prefix = "rgn", fromNode = "dw_mid", intents = [], lap = 0 } = {}) {
  const sfx = lap ? `-l${lap}` : "";
  const id = (s) => `${prefix}${sfx}-${s}`;
  const turn = fromNode === "extend_28r" ? ["wide_base", "final_2mi"] :
    [...(fromNode === "dw_mid" ? ["dw_ext"] : []), "base_28r"];

  if (isTnG) {
    const nextLap = lap + 1;
    const nextTnG = lapIntent(intents, nextLap);
    const nid = (s) => `${prefix}-l${nextLap}-${s}`;
    return [
      {
        id: id("tng-runway"),
        lap,
        kind: "taxi",
        tng: true,
        routeHint: [fromNode, ...turn, "final_28r", "short_fin", "rwy_28r_td", "rwy_28r_rot", "upwind_28r", "crosswind", "dw_mid"],
        prompt: "Touch-and-go on Runway 28R: touch down, flaps up, full power, lift off, and fly right closed traffic back to midfield downwind at 1,000 ft.",
        choices: [
          {
            label: "Touch and go, right closed traffic",
            detail: "Touch down, power up, climb out, turn right crosswind and downwind",
            correct: true,
            path: [...turn, "final_28r", "short_fin", "rwy_28r_td", "rwy_28r_rot", "upwind_28r", "crosswind", "dw_mid"],
          },
        ],
      },
      {
        id: nid("midfield"),
        lap: nextLap,
        decide: true,
        kind: "transmit",
        freqKey: "tower",
        prompt: `Circuit ${nextLap + 1}: you're midfield right downwind for Runway 28R. Report to Squawk Tower and SAY your intentions: "touch and go" for another circuit, or "full stop" to land.`,
        hint: `Squawk Tower, ${cs.abbrevSpoken}, midfield right downwind Runway 28 Right, ${intentPhrase(nextTnG)}.`,
        ref: "AIM 4-3-2",
        evalSpec: {
          callsign: true,
          allowAbbrev: true,
          runway: "28R",
          keywords: [
            { any: ["midfield right downwind", "right downwind"], label: "Midfield right downwind", critical: true },
            intentSpec(nextTnG, false),
          ],
        },
        atcReply: landingClearance(cs, nextTnG),
      },
      {
        id: nid("rb-clr"),
        lap: nextLap,
        kind: "readback",
        freqKey: "tower",
        prompt: nextTnG ? "Read back the runway, touch-and-go clearance and pattern direction." : "Read back the runway and landing clearance.",
        hint: nextTnG
          ? `Runway 28 Right, cleared touch and go, right closed traffic, ${cs.abbrevSpoken}.`
          : `Runway 28 Right, cleared to land, ${cs.abbrevSpoken}.`,
        ref: "AIM 4-4-7",
        evalSpec: {
          callsign: true,
          allowAbbrev: true,
          runway: "28R",
          runwayCritical: true,
          keywords: landingChecks(nextTnG),
        },
      },
      ...buildRegionalLandingTail(cs, w, realism, nextTnG, { prefix, fromNode: "dw_mid", intents, lap: nextLap }),
    ];
  }

  const steps = [
    {
      id: id("land-exit"),
      lap,
      kind: "taxi",
      routeHint: [fromNode, ...turn, "final_28r", "short_fin", "rwy_28r_td", "rwy_28r_md", "rwy_28r_ex", "clear_f"],
      prompt: "Full stop: fly right base and final, land on Runway 28R, and exit right onto Foxtrot until you're completely past the hold-short line.",
      choices: [
        {
          label: "Land Runway 28R and exit on Foxtrot",
          detail: "Touch down, roll out, clear past the hold-short line",
          correct: true,
          path: [...turn, "final_28r", "short_fin", "rwy_28r_td", "rwy_28r_md", "rwy_28r_ex", "clear_f"],
        },
      ],
    },
  ];
  const handoffId=lap ? id("rb-gnd") : prefix==="arr" ? "readback-point-seven" : prefix+"-rb-gnd";
  return afterLanding(steps,cs,"Squawk",realism,handoffId,lap?id("call-ground-ramp"):"call-ground-ramp");
}

// Keep the downwind drill addressable for shared links and saved flights.
// The introductory lesson flies a complete circuit from the ramp.
export const MISSION_CATALOG = [
  {
    id:"sqf-first-flight",airportId:"KSQF",kind:"nontowered",order:1,
    badge:"Non-towered · First flight",level:"Start here",title:"From the ramp to the pattern",
    short:"Start at the ramp. Check the weather, taxi to Runway 30 and fly one right-hand circuit.",
    duration:"5–9 min",skills:["Weather and CTAF","Taxi and departure","Traffic pattern","Clear of runway"],
    build(cs,w,realism,opts={}) {
      const lesson=id=>MISSION_CATALOG.find(m=>m.id===id).build(cs,w,realism,opts);
      const run=lesson("sqf-dep");
      run.initialTraffic=[];
      const [weather,taxi,roll,depart,takeoff]=run.steps;
      weather.prompt="You’re parked on the FBO ramp at Squawk Field. Listen to AWOS for wind and altimeter. Today you’ll fly right traffic for Runway 30.";
      taxi.prompt="The ramp is clear. On CTAF, announce your taxi from the FBO ramp to Runway 30.";
      taxi.evalSpec.keywords=[{any:["taxi","taxiing"],label:"Taxi",critical:true},{any:["ramp","fbo","parking"],label:"Starting position"}];
      roll.prompt="Follow Alpha to the Runway 30 hold line. Stop on the solid-line side for your checks.";
      roll.choices[0].detail="Stay clear of the runway.";
      delete roll.choices[0].trafficMoves;
      delete roll.waitForTraffic;
      delete roll.trafficCue;
      depart.prompt="Checks complete. Base, final and the runway are clear. Announce your departure from Runway 30 and your plan to stay in right traffic.";
      depart.hint=`Squawk Field traffic, ${cs.fullSpoken}, taking Runway 30, right closed traffic, Squawk Field.`;
      delete depart.evalSpec.outbound;
      delete depart.coach;
      depart.evalSpec.keywords=[{any:["taking","departing","rolling","entering"],label:"Departure",critical:true},
        {any:["right closed traffic","right traffic","right pattern","remaining in the pattern","staying in the pattern"],label:"Staying in the pattern",critical:true}];
      const path=["rwy_30_lu","rwy_30_mid","upwind_30"];
      takeoff.prompt="Check the runway and approach once more. Depart and climb straight ahead.";
      takeoff.choices=[{label:"Depart Runway 30",correct:true,path}];
      takeoff.routeHint=["hs_30",...path];
      const practice=lesson("sqf-pattern-first");
      const circuit=buildFieldPatternTail(cs,true,{prefix:"first",intents:["tng"]});
      const cross=circuit.find(s=>s.id==="first-tng-crosswind");
      const rejoin=circuit.find(s=>s.id==="first-tng-rejoin");
      run.steps.push(cross,rejoin,...practice.steps);
      return run;
    },
  },
  ...airspaceMissions,
  // ======================== TOWERED CLASS C · KSQR (SQUAWK REGIONAL · FICTIONAL) ========================
  {
    id: "sqr-cold-dep",
    airportId: "KSQR",
    kind: "towered",
    badge: "Towered · Departure",
    level: "Towered 1",
    title: "Towered departure from the ramp",
    short: "Copy ATIS, request taxi from Ground, then call Tower for takeoff. After liftoff, wait for the handoff to Departure.",
    duration: "4 min",
    skills: ["ATIS letter", "Taxi readback", "Ready for departure", "Takeoff clearance"],
    order: 6,
    build(cs, w, realism) {

      return {
        startNode: "ramp",
        startFreq: "127.4",
        initialTraffic: [
          { id: "boi-jet1", nodeId: "twy_a_c", model: "airliner", label: "Express 412" },
        ],
        steps: [
          towerAtis(w),
          {
            id: "call-ground",
            kind: "transmit",
            freqKey: "ground",
            prompt: "You're at the FBO on the north ramp ready to taxi VFR westbound toward Twin Star. Call Squawk Ground (121.7) with full callsign, location, ATIS letter, and request.",
            hint: `Squawk Ground, ${cs.fullSpoken}, at the FBO with information ${w.atisWord}, ready to taxi, VFR west.`,
            evalSpec: {
              facility: ["squawk ground", "ground"],
              facilityLabel: "Squawk Ground",
              callsign: true,
              allowAbbrev: false,
              atis: true,
              keywords: rampRequest(),
              departureDirection: "west",
            },
            atcReply: taxiClearance(cs, false),
          },
          {
            id: "readback-taxi",
            kind: "readback",
            freqKey: "ground",
            prompt: "Read back Squawk Ground's taxi clearance — assigned runway (28R) and route (Bravo, Mike).",
            hint: `Runway 28 Right via Bravo Mike, ${cs.fullSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              runwayCritical: true,
              taxiways: ["B","M"],
              taxiCritical: true,
            },
            readbackChallenge: {
              role: "ground",
              speaker: "Squawk Ground · 121.7",
              text: `${cs.fullSpoken}, Runway 28 Right, taxi via Bravo, Mike.`,
            },
            atcConfirm: {
              role: "ground",
              speaker: "Squawk Ground · 121.7",
              text: `${cs.fullSpoken}, readback correct.`,
            },
          },
          ...departureInfo(cs),
          {
            id: "taxi-to-runup",
            kind: "taxi",
            routeHint: ["ramp", "ramp_edge", "twy_b_w", "twy_b_f", "twy_b_c", "twy_b_d", "runup"],
            prompt: "You're cleared via Bravo to Runway 28R. Taxi east along Taxiway Bravo to the Runway 28R run-up pad.",
            choices: [
              {
                label: "Taxi via Bravo East → Runway 28R Run-Up Pad",
                detail: "Stay north of Runway 10L/28R on Bravo",
                correct: true,
                path: ["ramp_edge", "twy_b_w", "twy_b_f", "twy_b_c", "twy_b_d", "runup"],
                trafficMoves: [{id:"boi-jet1",path:["twy_a_d","twy_a_m","hs_28l"],durationMs:5700}],
              },
              {
                label: "Turn south onto Foxtrot across Runway 28R",
                detail: "Cut across to central Taxiway Alpha",
                correct: false,
                incursion: true,
                atcScold: {
                  role: "ground",
                  speaker: "Squawk Ground · 121.7",
                  text: `${cs.fullSpoken}, stop immediately. You are not cleared across Runway 28 Right. Stay on Bravo.`,
                },
                lesson: "Never cross an active runway without an explicit crossing clearance. Stay on Taxiway Bravo.",
              },
            ],
          },
          {
            id: "taxi-to-hold28r",
            kind: "taxi",
            routeHint: ["runup", "twy_b_m", "hs_28r"],
            prompt: "Run-up complete, mags & controls checked. Pull up to the Runway 28R hold-short line on Mike.",
            choices: [
              {
                label: "Hold Short of Runway 28R at Mike (solid lines)",
                detail: "Stop cleanly behind the double solid yellow lines",
                correct: true,
                path: ["twy_b_m", "hs_28r"],
                trafficMoves: [{id:"boi-jet1",path:["rwy_28l_lu","rwy_28l_md","upwind_28l"],durationMs:6300,removeOnDone:true}],
              },
              {
                label: "Pull onto Runway 28R to wait for Tower",
                detail: "Cross the hold-short line without clearance",
                correct: false,
                incursion: true,
                atcScold: {
                  role: "tower",
                  speaker: "Squawk Tower · 118.1",
                  text: `${cs.fullSpoken}, hold position. You entered Runway 28 Right without clearance.`,
                },
                lesson: "A taxi clearance to a runway NEVER authorizes crossing the hold-short line. Stop and call Squawk Tower on 118.1.",
              },
            ],
          },
          {
            id: "call-tower",
            kind: "transmit",
            freqKey: "tower",
            prompt: "Switch COM1 to Squawk Tower (118.1) and report holding short of Runway 28R at Mike, ready for westbound departure.",
            hint: `Squawk Tower, ${cs.fullSpoken}, holding short Runway 28 Right at Mike, ready for departure, VFR west.`,
            evalSpec: {
              facility: ["squawk tower", "tower"],
              facilityLabel: "Squawk Tower",
              callsign: true,
              allowAbbrev: false,
              runway: "28R",
              runwayCritical: true,
              keywords: departureRequest(),
              departureDirection: "west",
            },
            atcReply: takeoffClearance(cs, "28 Right", w),
          },
          {
            id: "readback-takeoff",
            kind: "readback",
            freqKey: "tower",
            prompt: "Read back the takeoff clearance, runway and approved departure direction before entering the runway.",
            hint: `Cleared for takeoff Runway 28 Right, straight out, ${cs.fullSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              runwayCritical: true,
              straightOut: true, keywords: [{ any: ["cleared for takeoff", "cleared takeoff"], label: "Cleared for takeoff", critical: true }],
            },
            readbackChallenge: {
              role: "tower",
              speaker: "Squawk Tower · 118.1",
              text: `${cs.fullSpoken}, confirm cleared for takeoff Runway 28 Right.`,
            },
            atcConfirm: null,
          },
          {
            id: "takeoff-roll",
            kind: "taxi",
            routeHint: ["hs_28r", "rwy_28r_lu", "rwy_28r_md", "upwind_28r"],
            prompt: "Cleared for takeoff Runway 28R, straight out westbound toward Twin Star! Check final and depart.",
            choices: [
              {
                label: "Take Runway 28R & Depart Westbound",
                detail: "Full power, rotate 55 kt, climb runway heading 280°",
                correct: true,
                path: ["rwy_28r_lu", "rwy_28r_md", "upwind_28r"],
              },
            ],
          },
          ...departureHandoff(cs),
        ],
      };
    },
  },

  {
    id: "sqr-holdshort-hs1",
    airportId: "KSQR",
    kind: "towered",
    badge: "Towered · Runway crossing",
    level: "Towered 2",
    title: "Hold short and cross a runway",
    short: "Read back a hold-short instruction at a hot spot while a regional jet lands, cross Runway 28R only when cleared, then line up and wait on 28L.",
    duration: "5 min",
    skills: ["Hold-short readback", "Crossing clearance", "Line up and wait"],
    order: 7,
    build(cs, w, realism) {

      return {
        startNode: "ramp",
        startFreq: "127.4",
        initialTraffic: [],
        steps: [
          towerAtis(w),
          {
            id: "call-ground-hs",
            stageTraffic: [{id:"sw412",nodeId:"final_2mi",model:"airliner",role:"traffic1",label:"Express 412"}],
            kind: "transmit",
            freqKey: "ground",
            prompt: `You copied Squawk ATIS Information ${w.atisWord} (Altimeter ${w.altimeter}, Runways 28R/28L in use). Call Squawk Ground (121.7) from the FBO ready to taxi.`,
            hint: `Squawk Ground, ${cs.fullSpoken}, at the FBO with information ${w.atisWord}, ready to taxi.`,
            evalSpec: {
              facility: ["squawk ground", "ground"],
              facilityLabel: "Squawk Ground",
              callsign: true,
              allowAbbrev: false,
              atis: true,
              keywords: rampRequest(),
            },
            atcReply: taxiClearance(cs, true),
          },
          {
            id: "readback-hs28r",
            kind: "readback",
            freqKey: "ground",
            prompt: holdShortPrompt,
            hint: `Runway 28 Left via Bravo, Foxtrot, hold short of Runway 28 Right, ${cs.fullSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28L",
              runwayCritical: true,
              taxiways: ["B", "F"],
              taxiCritical: true,
              holdShort: "28R",
            },
            readbackChallenge: {
              role: "ground",
              speaker: "Squawk Ground · 121.7",
              text: `${cs.fullSpoken}, read back hold short Runway 28 Right!`,
            },
            atcConfirm: {
              role: "ground",
              speaker: "Squawk Ground · 121.7",
              text: `${cs.fullSpoken}, readback correct.`,
            },
          },
          ...departureInfo(cs),
          {
            id: "taxi-to-hs28r",
            kind: "taxi",
            routeHint: ["ramp", "ramp_edge", "twy_b_w", "twy_b_f", "hs_28r_f"],
            prompt: "Taxi out via Bravo to Foxtrot approaching Hot Spot HS 1 (Runway 10L/28R). Watch the Express jet landing on 28R!",
            choices: [
              {
                label: "Taxi via Bravo & Foxtrot — HOLD SHORT of Runway 28R",
                detail: "Stop behind the solid yellow bars and watch Express 412 land and clear 28R",
                correct: true,
                path: ["ramp_edge", "twy_b_w", "twy_b_f", "hs_28r_f"],
                trafficMoves: [{id:"sw412",path:["final_28r","short_fin"],durationMs:4200}],
              },
              {
                label: "Continue south across Runway 28R onto Alpha",
                detail: "Roll straight across without waiting",
                correct: false,
                incursion: true,
                atcScold: {
                  role: "ground",
                  speaker: "Squawk Ground · 121.7",
                  text: `${cs.fullSpoken}, stop! Hold position! You were instructed to hold short of Runway 28 Right!`,
                },
                lesson: "Hot Spot HS 1: Stop completely behind the double solid yellow lines until ATC explicitly clears you across Runway 28R.",
              },
            ],
          },
          holdAtFoxtrot(cs,"sw412","Express 412"),
          {
            id: "readback-cross28r",
            kind: "readback",
            freqKey: "ground",
            ...crossReadback(cs),
            readbackChallenge: {
              role: "ground",
              speaker: "Squawk Ground · 121.7",
              text: `${cs.fullSpoken}, confirm crossing Runway 28 Right at Foxtrot.`,
            },
          },
          {
            id: "taxi-across-28r",
            kind: "taxi",
            routeHint: ["hs_28r_f", "cross_28r", "twy_a_f", "twy_a_c", "twy_a_d", "twy_a_m", "hs_28l"],
            prompt: "Clear left and right on Runway 28R, cross promptly at Foxtrot, and follow central Taxiway Alpha east to Runway 28L.",
            choices: [
              {
                label: "Cross Rwy 28R at Foxtrot → Alpha → Hold Short Rwy 28L",
                detail: "Cross without delay and taxi east along Alpha to Mike",
                correct: true,
                path: ["cross_28r", "twy_a_f", "twy_a_c", "twy_a_d", "twy_a_m", "hs_28l"],
              },
            ],
          },
          {
            id: "tower-luaw-call",
            kind: "transmit",
            freqKey: "tower",
            prompt: "Switch to Squawk Tower (118.1) and report holding short of Runway 28L at Mike, ready for departure.",
            hint: `Squawk Tower, ${cs.fullSpoken}, holding short Runway 28 Left at Mike, ready for departure.`,
            evalSpec: {
              facility: ["squawk tower", "tower"],
              facilityLabel: "Squawk Tower",
              callsign: true,
              allowAbbrev: false,
              runway: "28L",
              runwayCritical: true,
              keywords: departureRequest(),
            },
            atcReply: {
              role: "tower",
              speaker: "Squawk Tower · 118.1",
              text: `${cs.fullSpoken}, Squawk Tower, Runway 28 Left, line up and wait.`,
            },
          },
          {
            id: "readback-luaw",
            kind: "readback",
            freqKey: "tower",
            prompt: "Read back the runway and line-up instruction. Wait for a separate takeoff clearance.",
            hint: `Runway 28 Left, line up and wait, ${cs.fullSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28L",
              runwayCritical: true,
              forbid:["takeoff","take off","departing"],
              keywords: [{ any: ["line up and wait","line up wait","lining up and waiting"], label: "Line up and wait", critical: true }],
            },
          },
          {
            id: "lineup-move",
            kind: "taxi",
            routeHint: ["hs_28l", "rwy_28l_lu"],
            prompt: "Pull onto Runway 28L and hold in position — do NOT start your takeoff roll yet!",
            choices: [
              {
                label: "Line Up on Runway 28L and WAIT",
                detail: "Align on centerline, brakes held, await takeoff clearance",
                correct: true,
                path: ["rwy_28l_lu"],
              },
              {
                label: "Line up and immediately take off",
                detail: "Full throttle without clearance",
                correct: false,
                incursion: true,
                atcScold: {
                  role: "tower",
                  speaker: "Squawk Tower · 118.1",
                  text: `${cs.fullSpoken}, cancel takeoff, hold position. You were only cleared to line up and wait.`,
                },
                lesson: "AIM 4-3-14: 'Line up and wait' authorizes taxiing onto the runway to await takeoff clearance — NEVER takeoff.",
              },
            ],
            arrivalAtc: {
              role: "tower",
              speaker: "Squawk Tower · 118.1",
              text: `${cs.abbrevSpoken}, fly runway heading, Runway 28 Left, cleared for takeoff.`,
              setsAbbrev: true,
            },
          },
          {
            id: "readback-luaw-to",
            kind: "readback",
            freqKey: "tower",
            prompt: "Read back the heading instruction and takeoff clearance for Runway 28L.",
            hint: `Fly runway heading, Runway 28 Left, cleared for takeoff, ${cs.abbrevSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28L",
              runwayCritical: true,
              straightOut: true, keywords: [{ any: ["cleared for takeoff", "cleared takeoff"], label: "Cleared for takeoff", critical: true }],
            },
          },
          {
            id: "depart-hs1",
            kind: "taxi",
            routeHint: ["rwy_28l_lu", "rwy_28l_md", "upwind_28l"],
            prompt: "Cleared for takeoff Runway 28L — roll and climb out!",
            choices: [
              { label: "Takeoff Runway 28L", detail: "Climb runway heading 280°", correct: true, path: ["rwy_28l_md", "upwind_28l"] },
            ],
          },
          ...departureHandoff(cs),
        ],
      };
    },
  },

  {
    id: "sqr-arrival",
    airportId: "KSQR",
    kind: "towered",
    badge: "Towered · Arrival",
    level: "Towered 3",
    title: "Class C arrival: Approach, Tower, Ground",
    short: "Copy ATIS, call Squawk Approach 12 miles out with the ATIS, switch to Tower, extend downwind behind a Cherokee, say your intentions, land 28R, and taxi in with Ground.",
    duration: "5 min",
    skills: ["Initial call", "Extend downwind", "Landing clearance", "Ground handoff"],
    order: 8,
    build(cs, w, realism, opts = {}) {
      const isTnG = lapIntent(opts.intents, 0);
      const intent = intentPhrase(isTnG);

      return {
        startNode: "outside",
        startFreq: "127.4",
        initialTraffic: [],
        steps: [
          towerAtis(w),
          {
            id: "inbound-approach",
            kind: "transmit",
            freqKey: "approach",
            prompt: regionalArrivalPrompt(w),
            hint: `Squawk Approach, ${cs.fullSpoken}, 12 miles east at 5,500 with information ${w.atisWord}, inbound Squawk Regional ${intent}.`,
            evalSpec: {
              facility: ["squawk approach", "squawk approach", "approach"],
              facilityLabel: "Squawk Approach",
              callsign: true,
              allowAbbrev: false,
              atis: true,
              altitude: 5500,
              keywords: [
                { any: ["12 miles east", "12 east"], label: "Position (12 miles east)", critical: true },
                intentSpec(isTnG, false),
              ],
            },
            atcReply: approachCode(cs),
          },
          ...approachTransfer(cs),
          {
            id: "inbound-tower",
            kind: "transmit",
            freqKey: "tower",
            prompt: towerCheckInPrompt(intent),
            hint: `Squawk Tower, ${cs.fullSpoken}, inbound ${intent}.`,
            evalSpec: {
              facility: ["squawk tower", "tower"],
              facilityLabel: "Squawk Tower",
              callsign: true,
              allowAbbrev: false,
              keywords: [intentSpec(isTnG, false)],
            },
            atcReply: {
              role: "tower",
              speaker: "Squawk Tower · 118.1",
              text: `${cs.fullSpoken}, Squawk Tower, enter right downwind Runway 28 Right, report midfield.`,
            },
          },
          {
            id:"readback-entry",kind:"readback",freqKey:"tower",
            prompt:"Read back the assigned downwind and where you’ll report. You’re still five miles out.",
            hint:`Right downwind Runway 28 Right, report midfield, ${cs.fullSpoken}.`,
            evalSpec:{callsign:true,allowAbbrev:true,runway:"28R",runwayCritical:true,
              keywords:[{any:["right downwind"],label:"Right downwind",critical:true},{any:["midfield"],label:"Report midfield",critical:true}]},
          },
          {
            id: "fly-midfield",
            kind: "taxi",
            routeHint: ["inbound_5mi", "dw_entry", "dw_mid"],
            prompt: "Descend to pattern altitude (1,000 ft MSL) and join midfield right downwind Runway 28R.",
            choices: [
              {
                label: "Fly to Midfield Right Downwind (Runway 28R)",
                detail: "Descend smoothly to 1,000 ft north of Runway 28R",
                correct: true,
                path: ["dw_entry", "dw_mid"],
              },
            ],
          },
          {
            id: "report-midfield",
            stageTraffic:[trafficAt(cherokee,"ch412","final_2mi")],
            kind: "transmit",
            freqKey: "tower",
            prompt: `You’re now midfield on right downwind for Runway 28R. Report your position and plan for a ${intent} to Squawk Tower.`,
            hint: `Squawk Tower, ${cs.fullSpoken}, midfield right downwind Runway 28 Right, ${intent}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              keywords: [
                { any: ["midfield right downwind", "right downwind"], label: "Midfield right downwind", critical: true },
                intentSpec(isTnG, false),
              ],
            },
            atcReply: {
              role: "tower",
              speaker: "Squawk Tower · 118.1",
              text: `${cs.abbrevSpoken}, extend downwind, I will call your base. Number two following a Cherokee on two mile final Runway 28 Right.`,
              setsAbbrev: true,
            },
          },
          {
            id: "readback-extend",
            kind: "readback",
            freqKey: "tower",
            prompt: "Read back the extension and tell Tower whether you see the Cherokee or are still looking. Tower will call your base turn.",
            hint: `Extend downwind, looking for the Cherokee, ${cs.abbrevSpoken}.`,
            sightedReadback: "Extend downwind, Cherokee in sight",
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              trafficReport:"either",
              towerCallsBase:true,
              keywords: [{ any: ["extend downwind","extending downwind","extend right downwind"],label:"Extend downwind",critical:true }],
            },
          },
          {
            id: "fly-extend",
            waitForTraffic:true,
            trafficCue:"Stay on downwind until Tower calls your base. Watch the Cherokee land and turn off at Charlie.",
            kind: "taxi",
            routeHint: ["dw_mid", "dw_ext", "extend_28r"],
            prompt: "Extend eastbound on right downwind while Cherokee 412M lands on 28R and clears onto Charlie!",
            choices: [
              {
                label: "Extend Right Downwind & Watch Cherokee 412M Land",
                detail: "Maintain 1,000 ft while Cherokee touches down and exits onto Charlie",
                correct: true,
                path: ["dw_ext", "extend_28r"],
                // Choreographed: Cherokee 412M actually lands on 28R, rolls out, and turns off onto Charlie!
                trafficMoves: [
                  { id: "ch412", path: ["final_28r", "short_fin", "rwy_28r_td", "rwy_28r_c", "clear_c_s"], durationMs: 6100 },
                ],
              },
              {
                label: "Turn Base Immediately",
                detail: "Cut in ahead of Cherokee 412M",
                correct: false,
                incursion: true,
                atcScold: {
                  role: "tower",
                  speaker: "Squawk Tower · 118.1",
                  text: `${cs.abbrevSpoken}, roll back out on downwind. I instructed you to extend downwind.`,
                },
                lesson: "When Tower says 'Extend downwind, I'll call your base,' keep flying downwind until cleared to turn base.",
              },
            ],
            arrivalAtc: landingClearance(cs, isTnG, "Cherokee is clear, turn right base now. "),
          },
          {
            id: "readback-land",
            kind: "readback",
            freqKey: "tower",
            prompt: isTnG
              ? "Tower has called your base. Acknowledge the turn and read back the runway, touch-and-go clearance and pattern direction."
              : "Tower has called your base. Acknowledge the turn and read back your runway and landing clearance.",
            hint: isTnG
              ? `Turn base, Runway 28 Right cleared touch and go, right closed traffic, ${cs.abbrevSpoken}.`
              : `Turn base, Runway 28 Right cleared to land, ${cs.abbrevSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              runwayCritical: true,
              keywords: landingChecks(isTnG),
            },
          },
          ...buildRegionalLandingTail(cs, w, realism, isTnG, { intents: opts.intents || [], lap: 0,
            prefix: "arr",
            fromNode: "extend_28r",
          }),
        ],
      };
    },
  },

  {
    id: "sqr-pattern-slang",
    airportId: "KSQR",
    kind: "towered",
    badge: "Towered · Pattern work",
    level: "Towered 4",
    title: "Tower pattern work: short approach, option, go-around",
    short: "Fast real-world Tower cadence: accept or refuse a short approach, fly the option, and go around when the runway isn't clear.",
    duration: "4 min",
    skills: ["Short approach", "Cleared for the option", "Go-around readback"],
    order: 9,
    build(cs, w, realism, opts = {}) {
      const isTnG = lapIntent(opts.intents, 0);

      return {
        startNode: "dw_mid",
        startFreq: "118.1",
        initialTraffic: [
          { id: "c172-94k", nodeId: "rwy_28r_td", model: "c172", role: "traffic1", label: "Skyhawk 94K" },
        ],
        steps: [
          {
            id: "opt-request",
            kind: "transmit",
            freqKey: "tower",
            prompt: "You’re midfield on right downwind for Runway 28R. Use your full callsign to report your position and request the option from Squawk Tower.",
            hint: `Squawk Tower, ${cs.abbrevSpoken}, midfield right downwind Runway 28 Right, request the option.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              keywords: [{ any: ["midfield right downwind", "right downwind"], label: "Midfield right downwind", critical: true }, { any: ["option", "touch and go"], label: "Request the option" }],
            },
            atcReply: {
              role: "tower",
              speaker: "Squawk Tower · 118.1",
              text: `${cs.abbrevSpoken}, make short approach, Runway 28 Right cleared for the option.`,
              setsAbbrev: true,
            },
          },
          {
            id: "readback-option",
            kind: "readback",
            freqKey: "tower",
            ...(opts.unable && {atcReply:{role:"tower",speaker:"Squawk Tower",
              text:cs.fullSpoken+", roger. Cancel option clearance. Extend downwind, I will call your base."}}),
            prompt: "If you can make the short approach, read back the instruction and option clearance. Otherwise, tell Tower you’re unable to make the short approach.",
            hint: `Make short approach, Runway 28 Right cleared for the option, ${cs.abbrevSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              runwayCritical: true,
              shortApproach: true,
              keywords: [{any:["cleared for the option"],label:"Option clearance",critical:true},{any:["short approach"],label:"Short approach",critical:true}],
            },
          },
          ...(opts.unable ? normalPattern(cs,realism) : [
          {
            id: "fly-short-app",
            kind: "taxi",
            waitForTraffic: true,
            trafficCue: "Watch Skyhawk 94K rolling down the runway as you turn short final.",
            routeHint: ["dw_mid", "short_base", "short_fin"],
            prompt: "Turn an early right base onto short final for Runway 28R — keep your eyes on Skyhawk 94K ahead on the runway!",
            choices: [
              {
                label: "Fly Short Approach → Short Final Runway 28R",
                detail: "Watch Skyhawk 94K rolling slowly down Runway 28R",
                correct: true,
                path: ["short_base", "short_fin"],
                // Skyhawk 94K is still rolling down the runway -> genuine reason for Tower's Go-Around!
                trafficMoves: [
                  { id: "c172-94k", path: ["rwy_28r_md"], durationMs: 4800 },
                ],
              },
            ],
            arrivalAtc: goAround(cs),
          },
          {
            id: "readback-goaround",
            kind: "readback",
            freqKey: "tower",
            prompt: "Fly the go-around using your aircraft’s procedure. When able, acknowledge the go-around and pattern instructions.",
            hint: `Going around, right traffic Runway 28 Right, ${cs.abbrevSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway:"28R",runwayCritical:true,keywords: [{ any: ["go around", "going around"], label: "Going around", critical: true },{any:["right traffic","right closed traffic"],label:"Right traffic",critical:true}],
            },
          },
          {
            id: "fly-goaround",
            kind: "taxi",
            routeHint: ["short_fin", "go_around", "upwind_28r", "crosswind", "dw_mid"],
            prompt: "Climb straight ahead as instructed, then rejoin right downwind for Runway 28R.",
            choices: [
              {
                label: "Execute Go-Around → Rejoin Right Downwind 28R",
                detail: "Watch Skyhawk 94K clear Runway 28R at Foxtrot",
                correct: true,
                path: ["go_around", "upwind_28r", "crosswind", "dw_mid"],
                // Skyhawk 94K finishes rolling out and physically exits onto Foxtrot clear of Runway 28R!
                trafficMoves: [
                  { id: "c172-94k", path: ["rwy_28r_ex", "clear_f", "twy_b_f", "twy_b_w", "ramp_edge", "ramp"], durationMs: 6100, removeOnDone:true },
                ],
              },
              {
                label: "Ignore Tower & land anyway",
                detail: "Touch down behind Skyhawk 94K",
                correct: false,
                incursion: true,
                atcScold: {
                  role: "tower",
                  speaker: "Squawk Tower · 118.1",
                  text: `${cs.abbrevSpoken}, go around immediately. Runway 28 Right is occupied.`,
                },
                lesson: "A Tower go-around instruction is mandatory. Never land on an occupied runway.",
              },
            ],
            arrivalAtc: landingClearance(cs, isTnG, "Skyhawk is clear. "),
          },
          {
            id: "readback-final-land",
            kind: "readback",
            freqKey: "tower",
            prompt: isTnG
              ? "Runway 28R is clear! Read back cleared touch and go Runway 28R, right closed traffic."
              : "Runway 28R is clear! Read back cleared to land Runway 28R.",
            hint: isTnG
              ? `Runway 28 Right cleared touch and go, right closed traffic, ${cs.abbrevSpoken}.`
              : `Runway 28 Right cleared to land, ${cs.abbrevSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              runwayCritical: true,
              keywords: landingChecks(isTnG),
            },
          },
          ...buildRegionalLandingTail(cs, w, realism, isTnG, { intents: opts.intents || [], lap: 0,
            prefix: "pat",
            fromNode: "dw_mid",
          }),
          ]),
        ],
      };
    },
  },

  {
    id: "sqr-standby-trap",
    airportId: "KSQR",
    kind: "towered",
    badge: "Towered · Class C entry",
    level: "Towered 5",
    title: "Class C entry: when \"standby\" is not permission",
    short: "Listen for your callsign. “Aircraft calling, standby” leaves you outside Class C. Hearing your callsign establishes two-way communication. Follow any instruction to remain outside.",
    duration: "4 min",
    skills: ["Two-way communication", "Hold outside Class C", "Traffic advisory"],
    order: 10,
    build(cs, w, realism, opts = {}) {
      const isTnG = lapIntent(opts.intents, 0);
      const intent = intentPhrase(isTnG);

      return {
        startNode: "outside",
        startFreq: "127.4",
        initialTraffic: [
          { id: "sw901", nodeId: "final_2mi", model: "airliner", label: "Express 901" },
        ],
        steps: [
          towerAtis(w),
          {
            id: "st-call1",
            kind: "transmit",
            freqKey: "approach",
            prompt: regionalArrivalPrompt(w),
            hint: `Squawk Approach, ${cs.fullSpoken}, 12 miles east at 5,500 with information ${w.atisWord}, inbound Squawk Regional ${intent}.`,
            evalSpec: {
              facility: ["squawk approach", "squawk approach", "approach"],
              facilityLabel: "Squawk Approach",
              callsign: true,
              allowAbbrev: false,
              atis: true,
              altitude: 5500,
              keywords: [
                { any: ["12 miles east", "12 east"], label: "Position (12 miles east)", critical: true },
                intentSpec(isTnG, false),
              ],
            },
            atcReply: {
              role: "approach",
              speaker: "Squawk Approach · 124.6",
              text: "Aircraft calling, standby.",
            },
          },
          {
            id: "st-decision",
            waitForTraffic:true,
            trafficCue:"Watch Express 901 land and clear while you remain outside Class C.",
            kind: "taxi",
            routeHint: ["outside", "outside_turn", "outside_hold"],
            prompt: "Approach hasn’t used your callsign yet. Turn away and remain outside Class C while the jet lands.",
            choices: [
              {
                label: "Remain outside Class C",
                detail: "Maintain safe separation from the boundary.",
                correct: true,
                path: ["outside_turn", "outside_hold"],
                // Express 901 lands and clears while we wait outside Class C
                trafficMoves: [
                  { id: "sw901", path: ["final_28r", "short_fin", "rwy_28r_td", "rwy_28r_md", "rwy_28r_w", "twy_b_whiskey"], durationMs: 7500 },
                ],
              },
              {
                label: "Continue straight into Squawk Regional Class C",
                detail: "Proceed toward the airport",
                correct: false,
                incursion: true,
                atcScold: {
                  role: "approach",
                  speaker: "Squawk Approach · 124.6",
                  text: "Unidentified aircraft east of Squawk Regional, turn away immediately. You entered Class Charlie without two way communications.",
                },
                lesson: "14 CFR 91.130 & AIM 3-2-4: 'Aircraft calling, standby' does NOT establish two-way comms. You MUST hear YOUR callsign before entering Class C!",
              },
            ],
            arrivalAtc: approachCode(cs),
          },
          ...approachTransfer(cs),
          {
            id: "st-call-twr",
            stageTraffic:[trafficAt(mooney,"m77x","dw_mid")],
            kind: "transmit",
            freqKey: "tower",
            prompt: towerCheckInPrompt(intent),
            hint: `Squawk Tower, ${cs.fullSpoken}, inbound ${intent}.`,
            evalSpec: {
              facility: ["squawk tower", "tower"],
              facilityLabel: "Squawk Tower",
              callsign: true,
              allowAbbrev: false,
              keywords: [intentSpec(isTnG, false)],
            },
            atcReply: {
              role: "tower",
              speaker: "Squawk Tower · 118.1",
              text: `${cs.fullSpoken}, Squawk Tower, enter right downwind Runway 28 Right. Traffic Mooney midfield downwind.`,
            },
          },
          {
            id: "st-rb-entry",
            kind: "readback",
            freqKey: "tower",
            prompt: entryTrafficPrompt("Mooney"),
            hint: `Enter right downwind Runway 28 Right, looking for the Mooney, ${cs.fullSpoken}.`,
            sightedReadback: "Enter right downwind Runway 28 Right, Mooney in sight",
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              runwayCritical: true,
              trafficReport:"either",
              keywords: [{ any: ["right downwind", "downwind"], label: "Right downwind", critical: true }],
            },
          },
          {
            id: "st-fly-dw",
            waitForTraffic:true,
            trafficCue:"Watch the Mooney turn base, land ahead of you and clear at Charlie.",
            kind: "taxi",
            routeHint: ["inbound_5mi", "dw_entry", "dw_mid"],
            prompt: "Descend to 1,000 ft and enter right downwind Runway 28R while Mooney 77X turns base and lands ahead of you.",
            choices: [
              {
                label: "Enter Right Downwind Runway 28R",
                detail: "Keep visual separation as Mooney 77X lands and clears onto Charlie",
                correct: true,
                path: ["dw_entry", "dw_mid"],
                trafficMoves: [
                  { id: "m77x", path: ["dw_ext", "base_28r", "final_28r", "short_fin", "rwy_28r_td", "rwy_28r_c", "clear_c_s"], durationMs: 7800 },
                ],
              },
            ],
            arrivalAtc: landingClearance(cs, isTnG, "Mooney is clear. "),
          },
          {
            id: "st-rb-land",
            kind: "readback",
            freqKey: "tower",
            prompt: isTnG
              ? "Read back cleared touch and go Runway 28R, right closed traffic!"
              : "Read back your landing clearance for Runway 28R!",
            hint: isTnG
              ? `Runway 28 Right cleared touch and go, right closed traffic, ${cs.abbrevSpoken}.`
              : `Runway 28 Right cleared to land, ${cs.abbrevSpoken}.`,
            evalSpec: {
              callsign: true,
              allowAbbrev: true,
              runway: "28R",
              runwayCritical: true,
              keywords: landingChecks(isTnG),
            },
          },
          ...buildRegionalLandingTail(cs, w, realism, isTnG, { intents: opts.intents || [], lap: 0,
            prefix: "st",
            fromNode: "dw_mid",
          }),
        ],
      };
    },
  },

  // ======================== START HERE · FIRST PATTERN (SQUAWK FIELD) ========================
  {
    id: "sqf-pattern-first",
    airportId: "KSQF",
    kind: "nontowered",
    badge: "Non-towered · Pattern",
    level: "Pattern drill",
    title: "Downwind to landing",
    short: "You're already on right downwind for Runway 30 at Squawk Field. Call downwind, base and final. On final, say \"touch and go\" to fly another lap or \"full stop\" to land.",
    duration: "3–8 min",
    skills: ["Downwind, base, final", "Say your intentions", "Touch-and-go laps"],
    order: 1.5,
    build(cs, w, realism, opts = {}) {
      const isTnG = lapIntent(opts.intents, 0);
      return {
        startNode: "dw_30",
        startFreq: "122.8",
        initialTraffic: [],
        steps: [
          {
            id: "pf-downwind",
            lap: 0,
            kind: "transmit",
            freqKey: "ctaf",
            prompt: "Announce right downwind for Runway 30 at Squawk Field. Give your callsign and repeat the airport name at the end.",
            hint: `Squawk Field traffic, ${cs.fullSpoken}, right downwind Runway 30, Squawk Field.`,
            ref: "AIM 4-1-9",
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: true,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [
                { any: ["right downwind"], label: "Right downwind", critical: true },
                intentSpec(isTnG, false, true),
              ],
            },
          },
          ...buildFieldPatternTail(cs, isTnG, { intents: opts.intents || [], lap: 0, prefix: "pf", fromExt: false }),
        ],
      };
    },
  },

  // ======================== NON-TOWERED CTAF · KSQF (SQUAWK FIELD · FICTIONAL) ========================
  {
    id: "sqf-dep",
    airportId: "KSQF",
    kind: "nontowered",
    badge: "Non-towered · Departure",
    level: "Non-towered 2",
    title: "Non-towered departure on Runway 30",
    short: "Check the weather, taxi and announce a northbound departure. Fly a 45° exit on the traffic side at pattern altitude.",
    duration: "4 min",
    skills: ["AWOS", "Taxi call", "Takeoff call", "Departing the pattern"],
    order: 2,
    build(cs, w, realism) {
      return {
        startNode: "ramp",
        startFreq: "118.325",
        initialTraffic: [
          { id: "eul-c172", nodeId: "runup", model: "c172", label: "Skyhawk 214E" },
        ],
        steps: [
          {
            id: "awos",
            kind: "listen",
            freqKey: "awos",
            prompt: "Copy the wind and altimeter on AWOS 118.325. Check CTAF for traffic. Runway 30 uses right traffic, Runway 12 uses left traffic.",
            broadcast: buildAwosBroadcast({ name: "Squawk Field", shortName: "Squawk Field", type: "nontowered", activeRunway: "30", freqs: { awos: { freq: "118.325" } } }, w, realism),
            nextLabel: "Switch to Squawk Field CTAF (122.8)",
            autoTuneNext: "122.8",
            coaching: "KSQF Runway 30 uses RIGHT traffic (northeast of the field) to stay clear of the helicopter training area to the southwest!",
          },
          {
            id: "ctaf-taxi",
            kind: "transmit",
            freqKey: "ctaf",
            prompt: "Call Squawk Field Traffic (122.8). Give your callsign, the FBO ramp and your taxi route via Alpha to Runway 30. Say the airport name at both ends.",
            hint: `Squawk Field traffic, ${cs.fullSpoken}, taxiing from the FBO ramp to Runway 30 via Alpha, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: false,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [{any:["taxi","taxiing"],label:"Taxi intention",critical:true}],
              taxiways: ["A"], taxiCritical:true, announceTaxi:true,
            },
          },
          {
            id: "taxi-eul",
            kind: "taxi",
            waitForTraffic: true,
            trafficCue: "Watch Skyhawk 214E depart. Stay behind the line until the runway is clear.",
            routeHint: ["ramp", "twy_a_w", "twy_a_mid", "twy_a_a3", "twy_a_e", "hs_30"],
            prompt: "Taxi southeast down parallel Taxiway Alpha to the Runway 30 hold-short line while Skyhawk 214E departs ahead.",
            choices: [
              {
                label: "Taxi via Alpha → Hold Short Runway 30",
                detail: "Watch Skyhawk 214E take off and continue straight out.",
                correct: true,
                path: ["twy_a_w", "twy_a_mid", "twy_a_a3", "twy_a_e", "hs_30"],
                trafficMoves: [
                  { id: "eul-c172", path: ["twy_a_e", "hs_30", "rwy_30_lu", "rwy_30_mid", "upwind_30", "dep_axis"], durationMs: 6800 },
                ],
              },
            ],
          },
          {
            id: "ctaf-depart",
            kind: "transmit",
            freqKey: "ctaf",
            prompt: "The runway, base and final are clear. Announce Runway 30 and your northbound departure before entering.",
            coach: "You plan to leave the area. Climb past the departure end to pattern altitude, then take the right 45° exit. Save a crosswind report for when you’re flying that leg.",
            hint: `Squawk Field traffic, ${cs.fullSpoken}, departing Runway 30, northbound departure, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: true,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              outbound: {direction:"north",exitSide:"right"},
              keywords: [
                {any:["departing","departure","taking","rolling","entering","takeoff"],label:"Departing Runway 30",critical:true}
              ],
            },
          },
          {
            id: "takeoff-eul",
            kind: "taxi",
            routeHint: ["hs_30", "rwy_30_lu", "rwy_30_mid", "upwind_30", "dep_axis", "dep_diagonal"],
            prompt: "Check for traffic. Climb straight ahead past the departure end to pattern altitude, then leave on a right 45°.",
            choices: [
              { label: "Runway 30 · Right 45° departure", detail: "Turn toward the traffic side once beyond the runway at pattern altitude.", correct: true, path: ["rwy_30_lu", "rwy_30_mid", "upwind_30", "dep_axis", "dep_diagonal"],
                trafficMoves:[{id:"eul-c172",path:["dep_straight"],durationMs:3500,removeOnDone:true}] },
            ],
          },
        ],
      };
    },
  },

  {
    id: "sqf-inbound",
    airportId: "KSQF",
    kind: "nontowered",
    badge: "Non-towered · Arrival",
    level: "Non-towered 3",
    title: "Arriving: the 45° entry to downwind",
    short: "Make the 10-mile call, enter right downwind on the 45° at pattern altitude, call every leg, and say your intentions on final.",
    duration: "5 min",
    skills: ["10-mile call", "45° entry", "Every pattern leg", "Intentions on final"],
    order: 3,
    build(cs, w, realism, opts = {}) {
      const isTnG = lapIntent(opts.intents, 0);
      const waiting = cs.body === "412M" ? mooney : cherokee;
      return {
        startNode: "inbound_ne",
        startFreq: "122.8",
        initialTraffic: [trafficAt(waiting, waiting.id, "runup")],
        steps: [
          {
            id: "ctaf-10mi",
            kind: "transmit",
            freqKey: "ctaf",
            prompt: `Squawk Field AWOS reports wind ${w.windDir} at ${w.windSpd}. You’re 10 miles northeast at 4,500 ft. Report your position and plan to join right downwind for Runway 30.`,
            hint: `Squawk Field traffic, ${cs.fullSpoken}, 10 miles northeast at 4,500, inbound for right downwind Runway 30, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: false,
              altitude: 4500,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [
                { any: ["10 miles northeast","10 northeast"], label: "Position (10 miles northeast)", critical: true },
                { any: ["right downwind"], label: "Inbound for right downwind Runway 30", critical: true },
              ],
            },
          },
          {
            id: "fly-to-45",
            kind: "taxi",
            routeHint: ["inbound_ne", "entry_45", "dw_30"],
            prompt: "Descend to pattern altitude (1,000 ft MSL) and fly the 45° entry into midfield Right Downwind Runway 30.",
            choices: [
              { label: "Join 45° Entry → Right Downwind Runway 30", detail: "Standard AC 90-66C right-traffic pattern entry at KSQF", correct: true, path: ["entry_45", "dw_30"] },
            ],
          },
          {
            id: "ctaf-downwind",
            kind: "transmit",
            freqKey: "ctaf",
            prompt: "You’re now joining right downwind for Runway 30 at 1,000 ft. Announce the entry and close with the airport name.",
            hint: `Squawk Field traffic, ${cs.fullSpoken}, entering right downwind Runway 30, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: true,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [
                { any: ["right downwind", "downwind"], label: "Right downwind", critical: true },
                intentSpec(isTnG, false, true),
              ],
            },
          },
          ...buildFieldPatternTail(cs, isTnG, { intents: opts.intents || [], lap: 0,
            prefix: "ctaf",
            taxiOut: waiting.id,
            fromExt: false,
            clearHint: `Squawk Field traffic, ${cs.fullSpoken}, clear of Runway 30 on Alfa Two, taxiing to the FBO, Squawk Field.`,
          }),
        ],
      };
    },
  },

  {
    id: "sqf-busy-saturday",
    airportId: "KSQF",
    kind: "nontowered",
    badge: "Non-towered · Traffic",
    level: "Non-towered 4",
    title: "Busy pattern: follow traffic",
    short: "A Cub is rolling out and a Bonanza is on a straight-in. Extend downwind to follow the Bonanza.",
    duration: "5 min",
    skills: ["Listen and picture traffic", "Extend downwind", "Follow traffic"],
    order: 4,
    build(cs, w, realism, opts = {}) {
      const isTnG = lapIntent(opts.intents, 0);
      // 88B's existing clear call uses Alpha 2, so route its wheels there too.
      const alternate = cs.body === bonanza44.tail;
      const arrival = alternate ? bonanza : bonanza44;
      const {call,displaySpoken,spoken,role} = arrival;
      const speaker = `CTAF Traffic (${call}) · 122.8`;
      const exit = alternate ? "Alfa Two" : "Alfa Three, thanks for the spacing";
      return {
        startNode: "dw_30",
        startFreq: "122.8",
        initialTraffic: [
          // High-poly V-Tail Bonanza on 3-mile straight-in + Yellow J-3 Cub rolling out on Runway 30!
          trafficAt(arrival,"bonanza","final_3mi"),
          { id: "cub", nodeId: "rwy_30_mid", model: "cub", role: "traffic2", label: "Yellow Cub" },
        ],
        steps: [
          {
            id: "listen-busy-1",
            kind: "listen",
            freqKey: "ctaf",
            prompt: "Listen for the Bonanza. Where is it relative to you?",
            broadcast: {
              role,
              trafficId: "bonanza",
              speaker,
              text: `Squawk Field traffic, ${displaySpoken}, three-mile straight-in Runway 30, full stop, Squawk Field.`,
              tts: `Squawk Field traffic, ${spoken}, three mile straight in runway three zero, full stop, Squawk Field.`,
              cue: "Look for the Bonanza on final. Extend downwind to follow it.",
            },
            nextLabel: "Respond to Bonanza",
            coaching: "A straight-in call does not give the other pilot priority. In this exercise you see the Bonanza ahead and extend downwind for spacing.",
          },
          {
            id: "ctaf-sequence",
            kind: "transmit",
            freqKey: "ctaf",
            prompt: `You're on right downwind Runway 30 and spot ${call} on a 3-mile straight-in. Announce extending right downwind to follow the Bonanza.`,
            hint: `Squawk Field traffic, ${cs.fullSpoken}, right downwind Runway 30, extending downwind to follow the Bonanza on final, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: true,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [
                ...followingChecks(),
              ],
            },
          },
          {
            id: "extend-eul-move",
            kind: "taxi",
            waitForTraffic: true,
            trafficCue: "Fly past the usual base turn as the Cub exits and the Bonanza lands.",
            routeHint: ["dw_30", "extend_30"],
            prompt: `Extend right downwind while the Cub exits Runway 30. Keep ${call} in sight through landing and turnoff.`,
            choices: [
              {
                label: "Extend Right Downwind (Watch Cub & Bonanza Clear Runway 30)",
                detail: `Give ${call} spacing to land and pull off onto Alpha ${alternate ? 2 : 3}`,
                correct: true,
                path: ["extend_30"],
                // CHOREOGRAPHED TRUTH: Both aircraft PHYSICALLY exit Runway 30 onto Alpha BEFORE anyone calls clear!
                trafficMoves: [
                  alternate ? spacingArrival("bonanza","rwy_30_mid","rwy_30_ex","clear_mid")
                            : spacingArrival("bonanza","rwy_30_a3","clear_a3"),
                  { id: "cub", path: ["rwy_30_ex", "clear_mid", "twy_a_mid", "twy_a_w", "ramp"], durationMs: 4200 },
                ],
              },
              {
                label: "Turn Base Right in Front of the Bonanza",
                detail: "Cut inside the 3-mile straight-in",
                correct: false,
                incursion: true,
                atcScold: {
                  role,
                  trafficId: "bonanza",
                  speaker,
                  text: `Squawk Field traffic, ${displaySpoken}, ${alternate ? "short final" : "final"} Runway 30, Squawk Field.`,
                  cue: "You turned inside the Bonanza on final. It was already ahead. Keep it in sight and extend for spacing.",
                },
                lesson: "Being 'right' about right-of-way isn't worth a midair. Extending downwind keeps everyone safe and smooth.",
              },
            ],
            // Fired ONLY AFTER both Cub & Bonanza have physically rolled off Runway 30 onto Taxiway Alpha!
            arrivalAtc: {
              role,
              trafficId: "bonanza",
              speaker,
              text: `Squawk Field traffic, ${displaySpoken} clear of Runway 30 on ${exit}, Squawk Field.`,
              tts: `Squawk Field traffic, ${spoken} clear of runway three zero on ${exit.toLowerCase()}, Squawk Field.`,
              cue: `${call} is off Runway 30. Check the runway and final for other traffic.`,
            },
          },
          // Only the lap following the Bonanza uses the longer approach.
          ...buildFieldPatternTail(cs, isTnG, { intents: opts.intents || [], lap: 0, prefix: "busy", fromExt: true }),
        ],
      };
    },
  },

  {
    id: "sqf-teardrop",
    airportId: "KSQF",
    kind: "nontowered",
    badge: "Non-towered · Entry",
    level: "Non-towered 5",
    title: "Arriving from the wrong side: midfield crossing",
    short: "Arrive from the southwest, cross midfield 500 ft above pattern altitude (1,500 ft), teardrop back to the 45°, and fly the pattern.",
    duration: "6 min",
    skills: ["Midfield crossing", "TPA + 500 ft", "Teardrop to the 45°"],
    order: 5,
    build(cs, w, realism, opts = {}) {
      const isTnG = lapIntent(opts.intents, 0);
      const arrival = cs.body === skyhawk512.tail ? skyhawk : skyhawk512;
      const {call,displaySpoken,spoken,role} = arrival;
      const speaker = `CTAF (${call}) · 122.8`;
      return {
        startNode: "inbound_sw",
        startFreq: "122.8",
        initialTraffic: [trafficAt(arrival,"td-c172","dw_30")],
        steps: [
          {
            id: "td-8mi",
            kind: "transmit",
            freqKey: "ctaf",
            pilotGoal: "At 4,500 ft. Plan to overfly midfield at 1,500 ft for right downwind.",
            prompt: "You’re 8 miles southwest of Squawk Field at 4,500 ft. Report your position and altitude, then your plan to overfly midfield at 1,500 ft for right downwind Runway 30.",
            hint: `Squawk Field traffic, ${cs.fullSpoken}, 8 miles southwest at 4,500, inbound to overfly midfield at 1,500 for right downwind Runway 30, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: false,
              altitude: 4500,
              crossingFt: 1500,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [
                { any: ["8 miles southwest","8 southwest"], label: "Position (8 miles southwest)", critical: true },
                { any: ["midfield", "overfly", "overflying", "crossing midfield"], label: "Plan to overfly midfield", critical: true }, { any: ["right downwind", "teardrop"], label: "Joining right downwind (teardrop)" },
              ],
            },
          },
          {
            id: "td-fly-mid",
            kind: "taxi",
            waitForTraffic: true,
            trafficCue: `Watch ${call} turn base and final below you as you cross midfield.`,
            routeHint: ["inbound_sw", "midfield_over"],
            prompt: `Cross midfield at 1,500 ft. Keep ${call} in sight as it turns from right downwind to base and final.`,
            choices: [
              {
                label: "Overfly Midfield at 1,500 ft (TPA + 500)",
                detail: `Stay level and keep ${call} in sight. Check for other traffic at your altitude.`,
                correct: true,
                path: ["midfield_over"],
                trafficMoves: [
                  { id: "td-c172", path: ["dw_30_ext", "base_30", "final_30"], durationMs: 5600 },
                ],
              },
              {
                label: "Descend to TPA & cut straight through downwind",
                detail: "Shortcut right across the active pattern",
                correct: false,
                incursion: true,
                atcScold: {
                  role,
                  trafficId: "td-c172",
                  speaker,
                  text: `Squawk Field traffic, ${displaySpoken}, right downwind Runway 30, Squawk Field.`,
                  cue: `${call} is on downwind below you. Descend only once you are well clear of the pattern (the teardrop).`,
                },
                lesson: "For this overhead entry, cross at 1,500 feet. Check for higher traffic and fly clear of the pattern before descending. Level off before turning onto the 45°.",
              },
            ],
          },
          {
            id: "td-call-mid",
            kind: "transmit",
            freqKey: "ctaf",
            pilotGoal: "Crossing midfield at 1,500 ft. Plan a teardrop to right downwind.",
            prompt: "Announce crossing midfield at 1,500 ft now. You’ll make a teardrop entry to the 45° for right downwind Runway 30.",
            hint: `Squawk Field traffic, ${cs.fullSpoken}, overflying midfield at 1,500, teardrop for right downwind Runway 30, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: true,
              altitude: 1500,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              patternEntry: "overhead",
              keywords: [{ any: ["right downwind"], label: "Right downwind", critical: true }],
            },
          },
          {
            id: "td-fly-tear",
            kind: "taxi",
            waitForTraffic: true,
            trafficCue: `Watch ${call} land and turn off as you rejoin the pattern.`,
            routeHint: ["midfield_over", "beyond_pattern", "tear_level", "tear_return", "entry_45", "dw_30"],
            prompt: `Fly about two miles clear of the pattern. Check again for traffic, descend to 1,000 feet and level off before turning onto the 45° for right downwind.`,
            choices: [
              {
                label: "Clear the pattern, descend and turn back for the 45°",
                detail: `Watch ${call} land and exit Runway 30 onto Alpha 2`,
                correct: true,
                path: ["beyond_pattern", "tear_level", "tear_return", "entry_45", "dw_30"],
                trafficMoves: [
                  { id: "td-c172", path: ["short_fin", "rwy_30_td", "rwy_30_mid", "rwy_30_ex", "clear_mid"], durationMs: 5200 },
                ],
              },
            ],
            arrivalAtc: {
              role,
              trafficId: "td-c172",
              speaker,
              text: `Squawk Field traffic, ${displaySpoken} clear of Runway 30 on Alfa Two, Squawk Field.`,
              tts: `Squawk Field traffic, ${spoken} clear of runway three zero on alfa two, Squawk Field.`,
              cue: `${call} has cleared Runway 30.`,
            },
          },
          {
            id: "td-call-dw",
            kind: "transmit",
            freqKey: "ctaf",
            prompt: `${call} is clear on Alpha 2. Announce entering Right Downwind Runway 30.`,
            hint: `Squawk Field traffic, ${cs.fullSpoken}, entering right downwind Runway 30, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: true,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [
                { any: ["right downwind", "downwind"], label: "Right downwind", critical: true },
                intentSpec(isTnG, false, true),
              ],
            },
          },
          ...buildFieldPatternTail(cs, isTnG, { intents: opts.intents || [], lap: 0, prefix: "td", fromExt: false, taxiIn:"td-c172" }),
        ],
      };
    },
  },
].map(controllerScript);

// ==================== MULTI-VOICE TRAFFIC & RANDOM FLIGHT GENERATOR ====================

const JET_ACTORS = [
  vision,
  { id: "tr-sw",  call: "Express 412",  spoken: "Express four twelve",  short: "Express jet", model: "airliner", role: "traffic1" },
  { id: "tr-qxe", call: "Express 845",  spoken: "Express eight forty five", short: "Express jet", model: "airliner", role: "traffic2" },
  { id: "tr-cit", call: "Citation 92C", spoken: "Citation niner two charlie", short: "Citation", model: "jet", role: "traffic3" },
];

// Background radio calls from other pilots during "real" pace flights. Every aircraft heard here is
// also put into the 3D scene and onto the GPS (the `spawn` block) at the position the call states,
// so you can find it and plan around it.
export function pickAmbientChatter(airportId, freqKey, excludeLabels = [], route = [], run = null) {
  // Background calls create moving aircraft. Don't invent conflicting traffic
  // on a runway or taxiway that was just assigned to the student.
  if (airportId==="KSQR" && freqKey==="ground" && route.some(id=>/^(ramp|twy_b_|runup)/.test(id))) return null;
  if (airportId==="KSQR" && freqKey==="tower" && route.some(id=>/28r|^final_|^short_fin$|^go_around$|^dw_|^crosswind$|^short_base$/.test(id))) return null;
  let pool=freqKey==="ground"?visitors:localTraffic;
  if (freqKey==="ctaf" && run) {
    // Reserve each scripted pilot's aircraft type for the entire flight.
    // Otherwise 88B can speak with 44B's voice after 44B leaves the scene.
    const traffic=[...(run.initialTraffic||[]),...run.steps.flatMap(s=>s.stageTraffic||[])];
    const booked=new Set(traffic.map(a=>a.model));
    pool=pool.filter(a=>!booked.has(a.model));
  }
  const actor=pickTraffic(pool,excludeLabels);
  if(!actor)return null;
  const trafficId = `amb-${actor.id}`;
  // The controller addresses the traffic on Ground and Tower. On CTAF the pilot speaks.
  const base = { trafficId };
  if (airportId === "KSQR" && freqKey === "ground") {
    return {
      ...base,
      role: "ground",
      speaker: "Squawk Ground · 121.7",
      text: `${actor.call}, taxi to the FBO via Bravo.`,
      tts: `${actor.spoken}, taxi to the FBO via bravo.`,
      cue: `${actor.call} is taxiing on Taxiway Bravo toward the FBO ramp. Watch for it if you taxi on Bravo too.`,
      spawn: { id: trafficId, label: actor.call, model: actor.model, role: "ambient", nodeId: "twy_b_d", path: ["twy_b_c", "twy_b_f", "twy_b_w", "ramp"], durationMs: 26000 },
    };
  }
  if (airportId === "KSQR" && freqKey === "tower") {
    return {
      ...base,
      role: "tower",
      speaker: "Squawk Tower · 118.1",
      text: `${actor.call}, Runway 28 Right, cleared touch and go.`,
      tts: `${actor.spoken}, runway two eight right cleared touch and go.`,
      cue: `${actor.call} is on final for 28 Right doing a touch and go. If Tower sequences you behind it, you follow it.`,
      spawn: { id: trafficId, label: actor.call, model: actor.model, role: "ambient", nodeId: "final_2mi", path: ["final_28r", "short_fin", "rwy_28r_td", "rwy_28r_md", "upwind_28r"], durationMs: 22000 },
    };
  }
  if ((airportId === "KSQF" || airportId === "KSQT") && freqKey === "ctaf") {
    // 6 NM east (90 scene units per NM east of the field centre), 4,500 ft above the sea-level field.
    return {
      ...base, voiceRole: actor.role,
      role: "ambient",
      speaker: `CTAF (${actor.call}) · 122.8`,
      text: `Squawk Field traffic, ${actor.call}, 6 miles east at 4,500, inbound right downwind Runway 30, Squawk Field.`,
      tts: `Squawk Field traffic, ${actor.spoken}, six miles east at four thousand five hundred, inbound right downwind runway three zero, Squawk Field.`,
      cue: `${actor.call} is 6 miles east, inbound for the same right downwind. Look for it, and if it gets to downwind ahead of you, follow it.`,
      spawn: { id: trafficId, label: actor.call, model: actor.model, role: "ambient", x: 540, y: 4500/22, z: 0, hdg: 270, path: [{ x: 300, y: 2500/22, z: -150, hdg: 300 }, "entry_45"], durationMs: 60000 },
    };
  }
  return null;
}

export function generateRandomMission(scope = "any") {
  return controllerScript(randomMission(scope));
}

function randomMission(scope) {
  const pickKind = scope === "towered" ? "towered" : scope === "nontowered" ? "nontowered" : Math.random() < 0.5 ? "towered" : "nontowered";
  const actorA=pickTraffic(visitors);
  const actorB=pickTraffic(localTraffic.filter(a=>a.role!==actorA.role));
  const jetA=pickTraffic(JET_ACTORS);
  const id = `rand-${pickKind}-${Date.now().toString(36)}`;

  if (pickKind === "towered") {
    const isDep = Math.random() < 0.45;
    const inboundAlt = [4800, 5200, 5500, 6000][Math.floor(Math.random() * 4)];
    const doHoldShort = Math.random() < 0.7;
    const doGoAround = Math.random() < 0.55;

    if (isDep) {
      return {
        id,
        airportId: "KSQR",
        kind: "towered",
        isRandom: true,
        badge: "Random · KSQR Departure",
        level: "Live Generator",
        title: `Random Squawk Departure · ${doHoldShort ? "Hold Short 28R → 28L" : "Bravo → Runway 28R"}`,
        short: `Unscripted KSQR Class C departure with fresh ATIS, ${doHoldShort ? "parallel-runway hold short for a landing jet" : "straight taxi via Bravo"}, and live Tower clearance.`,
        duration: "4 min",
        skills: ["Fresh ATIS", doHoldShort ? "Hold short 28R" : "Bravo to 28R", "Squawk Tower 118.1"],
        build(cs, w, realism) {
          const assignedRwy = doHoldShort ? "28L" : "28R";

          const steps = [
            towerAtis(w),
            {
              id: "rd-gnd",
              ...(doHoldShort && {stageTraffic:[trafficAt(jetA,jetA.id,"final_2mi")]}),
              kind: "transmit",
              freqKey: "ground",
              prompt: "Call Squawk Ground (121.7) from the FBO with current ATIS ready to taxi VFR westbound.",
              hint: `Squawk Ground, ${cs.fullSpoken}, at the FBO with information ${w.atisWord}, ready to taxi, VFR west.`,
              evalSpec: {
                facility: ["squawk ground", "ground"],
                facilityLabel: "Squawk Ground",
                callsign: true,
                allowAbbrev: false,
                atis: true,
                keywords: rampRequest(),
                departureDirection: "west",
              },
              atcReply: taxiClearance(cs, doHoldShort),
            },
            {
              id: "rd-rb-gnd",
              kind: "readback",
              freqKey: "ground",
              prompt: doHoldShort ? holdShortPrompt : "Read back Runway 28R via Bravo and Mike.",
              hint: doHoldShort ? `Runway 28 Left via Bravo, Foxtrot, hold short of Runway 28 Right, ${cs.fullSpoken}.` : `Runway 28 Right via Bravo Mike, ${cs.fullSpoken}.`,
              evalSpec: {
                callsign: true,
                allowAbbrev: true,
                runway: assignedRwy,
                runwayCritical: true,
                taxiways: doHoldShort ? ["B", "F"] : ["B","M"],
                taxiCritical: true,
                ...(doHoldShort ? { holdShort: "28R" } : {}),
              },
            },
            ...departureInfo(cs),
          ];

          if (doHoldShort) {
            steps.push(
              {
                id: "rd-taxi-hs",
                kind: "taxi",
                routeHint: ["ramp", "ramp_edge", "twy_b_w", "twy_b_f", "hs_28r_f"],
                prompt: `Taxi via Bravo & Foxtrot and hold short of Runway 28R while ${jetA.call} lands and clears!`,
                choices: [
                  {
                    label: "Hold Short of Runway 28R at Foxtrot",
                    detail: `Wait for ${jetA.call} to land and exit 28R`,
                    correct: true,
                    path: ["ramp_edge", "twy_b_w", "twy_b_f", "hs_28r_f"],
                    trafficMoves: [{id:jetA.id,path:["final_28r","short_fin"],durationMs:4200}],
                  },
                ],
              },
              holdAtFoxtrot(cs,jetA.id,jetA.call),
              {
                id: "rd-rb-cross",
                kind: "readback",
                freqKey: "ground",
                ...crossReadback(cs),
              },
              {
                id: "rd-taxi-28l",
                kind: "taxi",
                routeHint: ["hs_28r_f", "cross_28r", "twy_a_f", "twy_a_c", "twy_a_d", "twy_a_m", "hs_28l"],
                prompt: "Cross Runway 28R and continue via Alpha to hold short of Runway 28L.",
                choices: [{ label: "Cross 28R → Alpha → Hold Short 28L", detail: "Stop at 28L hold-short bar", correct: true, path: ["cross_28r", "twy_a_f", "twy_a_c", "twy_a_d", "twy_a_m", "hs_28l"] }],
              }
            );
          } else {
            steps.push({
              id: "rd-taxi-28r",
              kind: "taxi",
              routeHint: ["ramp", "ramp_edge", "twy_b_w", "twy_b_f", "twy_b_c", "twy_b_d", "twy_b_m", "hs_28r"],
              prompt: "Taxi east on Bravo to hold short of Runway 28R at Mike.",
              choices: [{ label: "Taxi via Bravo → Mike → Hold Short Runway 28R", detail: "Stop behind solid yellow lines", correct: true, path: ["ramp_edge", "twy_b_w", "twy_b_f", "twy_b_c", "twy_b_d", "twy_b_m", "hs_28r"] }],
            });
          }

          const rwySpoken = assignedRwy === "28L" ? "28 Left" : "28 Right";
          steps.push(
            {
              id: "rd-twr",
              kind: "transmit",
              freqKey: "tower",
              prompt: `You’re holding short of Runway ${assignedRwy} at Mike. Call Squawk Tower (118.1) with your position and readiness for departure.`,
              hint: `Squawk Tower, ${cs.fullSpoken}, holding short Runway ${rwySpoken} at Mike, ready for departure.`,
              evalSpec: {
                facility: ["squawk tower", "tower"],
                facilityLabel: "Squawk Tower",
                callsign: true,
                allowAbbrev: false,
                runway: assignedRwy,
                runwayCritical: true,
                keywords: departureRequest(),
              },
              atcReply: takeoffClearance(cs, rwySpoken, w),
            },
            {
              id: "rd-rb-to",
              kind: "readback",
              freqKey: "tower",
              prompt: `Read back cleared for takeoff Runway ${assignedRwy}!`,
              hint: `Cleared for takeoff Runway ${rwySpoken}, ${cs.fullSpoken}.`,
              evalSpec: { callsign: true, allowAbbrev: true, runway: assignedRwy, runwayCritical: true, straightOut: true, keywords: [{ any: ["cleared for takeoff", "cleared takeoff"], label: "Cleared for takeoff", critical: true }] },
            },
            {
              id: "rd-depart",
              kind: "taxi",
              routeHint: doHoldShort ? ["hs_28l", "rwy_28l_lu", "rwy_28l_md", "upwind_28l"] : ["hs_28r", "rwy_28r_lu", "rwy_28r_md", "upwind_28r"],
              prompt: `Take Runway ${assignedRwy} and climb out!`,
              choices: [
                {
                  label: `Takeoff Runway ${assignedRwy}`,
                  detail: "Rotate 55 kt, climb runway heading 280°",
                  correct: true,
                  path: doHoldShort ? ["rwy_28l_lu", "rwy_28l_md", "upwind_28l"] : ["rwy_28r_lu", "rwy_28r_md", "upwind_28r"],
                },
              ],
            },
            ...departureHandoff(cs)
          );

          return {
            startNode: "ramp",
            startFreq: "127.4",
            initialTraffic: [],
            steps,
          };
        },
      };
    }

    // Random KSQR Class C Arrival (randomized altitude + surprise go-around or choreographed landing traffic!)
    return {
      id,
      airportId: "KSQR",
      kind: "towered",
      isRandom: true,
      badge: "Random · KSQR Arrival",
      level: "Live Generator",
      title: `Random Squawk Regional Arrival (${inboundAlt.toLocaleString()} ft) · ${doGoAround ? "Surprise Go-Around" : "Traffic Sequencing"}`,
      short: "Unscripted Squawk Regional Class C arrival with randomized altitude, ATIS, choreographed landing traffic, and a sequencing twist.",
      duration: "5 min",
      skills: [`Altitude (${inboundAlt.toLocaleString()} ft)`, "Squawk Tower 118.1", doGoAround ? "Go-around" : "Sequencing", "Ground 121.7"],
      build(cs, w, realism, opts = {}) {
        const isTnG = lapIntent(opts.intents, 0);
        const intent = intentPhrase(isTnG);
        return {
          startNode: "outside",
          startFreq: "127.4",
          altitudeOverride: { outside: inboundAlt },
          initialTraffic: [],
          steps: [
            towerAtis(w),
            approachCheckIn(cs,w,inboundAlt,intent),
            ...approachTransfer(cs),
            {
              id: "ra-in",
              stageTraffic:[trafficAt(actorA,actorA.id,"final_2mi")],
              kind: "transmit",
              freqKey: "tower",
              prompt: towerCheckInPrompt(intent),
              hint: `Squawk Tower, ${cs.fullSpoken}, inbound ${intent}.`,
              evalSpec: {
                facility: ["squawk tower", "tower"],
                facilityLabel: "Squawk Tower",
                callsign: true,
                allowAbbrev: false,
                keywords: [intentSpec(isTnG, false)],
              },
              atcReply: {
                role: "tower",
                speaker: "Squawk Tower · 118.1",
                text: `${cs.fullSpoken}, Squawk Tower, enter right downwind Runway 28 Right, number two following a ${actorA.short} on final.`,
              },
            },
            {
              id: "ra-rb-ent",
              kind: "readback",
              freqKey: "tower",
              prompt: entryTrafficPrompt(actorA.short),
              hint: `Right downwind Runway 28 Right, looking for the ${actorA.short}, ${cs.fullSpoken}.`,
              sightedReadback: `Right downwind Runway 28 Right, ${actorA.short} in sight`,
              evalSpec: { trafficReport:"either", callsign: true, allowAbbrev: true, runway: "28R", runwayCritical: true, keywords: [{ any: ["right downwind", "downwind"], label: "Right downwind", critical: true }] },
            },
            {
              id: "ra-fly-dw",
              waitForTraffic:true,
              trafficCue:doGoAround ? `Watch ${actorA.call} on the runway ahead.` : `Watch ${actorA.call} land and turn clear at Charlie.`,
              kind: "taxi",
              routeHint: ["inbound_5mi", "dw_entry", "dw_mid", ...(doGoAround ? ["dw_ext", "base_28r", "final_28r", "short_fin"] : [])],
              prompt: doGoAround
                ? `Fly right downwind, base, and short final Runway 28R while ${actorA.call} lands ahead!`
                : `Join midfield right downwind Runway 28R while ${actorA.call} lands and clears onto Charlie!`,
              choices: [
                {
                  label: doGoAround ? "Fly Downwind → Base → Short Final 28R" : "Join Midfield Right Downwind 28R",
                  detail: `Watch ${actorA.call} on Runway 28R`,
                  correct: true,
                  path: doGoAround ? ["dw_entry", "dw_mid", "dw_ext", "base_28r", "final_28r", "short_fin"] : ["dw_entry", "dw_mid"],
                  trafficMoves: doGoAround
                    ? [{ id: actorA.id, path: ["final_28r", "short_fin", "rwy_28r_td", "rwy_28r_md"], durationMs: 5600 }]
                    : [{ id: actorA.id, path: ["final_28r", "short_fin", "rwy_28r_td", "rwy_28r_c", "clear_c_s"], durationMs: 6100 }],
                },
              ],
              arrivalAtc: doGoAround ? goAround(cs) : landingClearance(cs, isTnG, "Traffic is clear. "),
            },
            ...(doGoAround
              ? [
                  {
                    id: "ra-rb-ga",
                    kind: "readback",
                    freqKey: "tower",
                    prompt: "Fly first. When able, acknowledge the go-around and pattern direction.",
                    hint: `Going around, right traffic Runway 28 Right, ${cs.abbrevSpoken}.`,
                    evalSpec: { callsign: true, allowAbbrev: true, runway:"28R", keywords: [
                      {any:["go around", "going around"], label:"Going around", critical:true},
                      {any:["right traffic","right closed traffic"],label:"Right traffic",critical:true}
                    ]},
                  },
                  {
                    id: "ra-fly-ga",
                    kind: "taxi",
                    routeHint: ["short_fin", "go_around", "upwind_28r", "crosswind", "dw_mid"],
                    prompt: `Execute go-around to right downwind 28R while ${actorA.call} exits onto Foxtrot!`,
                    choices: [
                      {
                        label: "Go Around → Right Downwind 28R",
                        detail: "Full power, climb, watch traffic clear 28R",
                        correct: true,
                        path: ["go_around", "upwind_28r", "crosswind", "dw_mid"],
                        trafficMoves: [{ id: actorA.id, path: ["rwy_28r_ex", "clear_f", "twy_b_f", "twy_b_w", "ramp_edge", "ramp"], durationMs: 6100,removeOnDone:true }],
                      },
                    ],
                    arrivalAtc: landingClearance(cs, isTnG, "Traffic is clear. "),
                  },
                ]
              : []),
            {
              id: "ra-rb-land",
              kind: "readback",
              freqKey: "tower",
              prompt: isTnG
                ? "Read back cleared touch and go Runway 28R, right closed traffic."
                : "Read back cleared to land Runway 28R.",
              hint: isTnG
                ? `Runway 28 Right cleared touch and go, right closed traffic, ${cs.abbrevSpoken}.`
                : `Runway 28 Right cleared to land, ${cs.abbrevSpoken}.`,
              evalSpec: {
                callsign: true,
                allowAbbrev: true,
                runway: "28R",
                runwayCritical: true,
                keywords: landingChecks(isTnG),
              },
            },
            ...buildRegionalLandingTail(cs, w, realism, isTnG, { intents: opts.intents || [], lap: 0,
              prefix: "ra",
              fromNode: "dw_mid",
            }),
          ],
        };
      },
    };
  }

  // Random Non-Towered KSQF Live Pattern (Choreographed Multi-Voice Traffic + Random Altitude!)
  const inboundAlt = [4200, 4500, 4800, 5000][Math.floor(Math.random() * 4)];
  const hasStraightIn = Math.random() < 0.7;
  const pilots = [actorA,actorB];

  return {
    id,
    airportId: "KSQF",
    kind: "nontowered",
    isRandom: true,
    badge: "Random · KSQF CTAF",
    level: "Live Generator",
    title: `Random Squawk Field (${inboundAlt.toLocaleString()} ft) · ${actorA.short} & ${actorB.short} in Pattern`,
    short: `Unscripted Squawk Field (KSQF) arrival on 122.8 with randomized altitude, choreographed high-poly traffic (${actorA.call} + ${actorB.call}), and full Right Pattern 30.`,
    duration: "5 min",
    skills: [`Altitude (${inboundAlt.toLocaleString()} ft)`, "CTAF 122.8", "Right Traffic 30", "Full Stop or Touch-and-Go"],
    build(cs, w, realism, opts = {}) {
      // This generator picks its pilots before it knows the student’s tail.
      // Keep any substitute stable when the student requests another lap.
      const [actorA,actorB] = pilots.map(p=>p.tail===cs.body
        ? localTraffic.find(other=>other.role===p.role && other.tail!==cs.body) : p);
      const isTnG = lapIntent(opts.intents, 0);
      return {
        startNode: "inbound_ne",
        startFreq: "122.8",
        altitudeOverride: { inbound_ne: inboundAlt },
        initialTraffic: [
          ...(hasStraightIn ? [trafficAt(actorA,actorA.id,"final_3mi")] : []),
          trafficAt(actorB,actorB.id,"cross_30"),
        ],
        steps: [
          {
            id: "rk-listen",
            kind: "listen",
            freqKey: "ctaf",
            prompt: `You're 10 miles northeast of Squawk Field at ${inboundAlt.toLocaleString()} ft. Listen to ${actorB.call} on right crosswind first!`,
            broadcast: {
              role: actorB.role,
              trafficId: actorB.id,
              speaker: `CTAF (${actorB.call}) · 122.8`,
              text: `Squawk Field traffic, ${actorB.call}, turning right crosswind Runway 30, departing north, Squawk Field.`,
              tts: `Squawk Field traffic, ${actorB.spoken}, turning right crosswind runway three zero, departing north, Squawk Field.`,
              cue: `${actorB.call} is turning crosswind and leaving the pattern to the north. Look for it before joining downwind.`,
            },
            nextLabel: "Frequency clear — make 10-mile call",
          },
          {
            id: "rk-10mi",
            kind: "transmit",
            freqKey: "ctaf",
            prompt: `You’re 10 miles northeast at ${inboundAlt.toLocaleString()} ft. Report your position and plan to join right downwind for Runway 30.`,
            hint: `Squawk Field traffic, ${cs.fullSpoken}, 10 miles northeast at ${inboundAlt.toLocaleString()}, inbound for right downwind Runway 30, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: false,
              altitude: inboundAlt,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [
                { any: ["10 miles northeast","10 northeast"], label: "Position (10 miles northeast)", critical: true },
                { any: ["right downwind"], label: "Inbound for right downwind Runway 30", critical: true },
              ],
            },
            atcReply: hasStraightIn
              ? {
                  role: actorA.role,
                  trafficId: actorA.id,
                  speaker: `CTAF (${actorA.call}) · 122.8`,
                  text: `Squawk Field traffic, ${actorA.call}, 3-mile straight-in final Runway 30, full stop, Squawk Field.`,
                  tts: `Squawk Field traffic, ${actorA.spoken}, three mile straight in final runway three zero, full stop, Squawk Field.`,
                  cue: `${actorA.call} is on a 3-mile straight-in final. Plan to follow it: let it land before you turn final.`,
                }
              : null,
          },
          {
            id: "rk-45",
            kind: "taxi",
            routeHint: ["inbound_ne", "entry_45", "dw_30"],
            prompt: `Descend to 1,000 ft and join the 45° entry to Right Downwind Runway 30 while ${actorB.call} departs north!`,
            choices: [
              {
                label: "45° Entry → Right Downwind Runway 30",
                detail: "Watch traffic ahead on final",
                correct: true,
                path: ["entry_45", "dw_30"],
                trafficMoves: [
                  { id: actorB.id, path: ["dep_ne"], durationMs: 5200, removeOnDone: true },
                ],
              },
            ],
          },
          {
            id: "rk-dw",
            kind: "transmit",
            freqKey: "ctaf",
            prompt: hasStraightIn
              ? `You're right downwind 30 and spot ${actorA.call} on straight-in final. Announce right downwind 30 and extending to follow it.`
              : `Announce entering right downwind Runway 30 on 122.8.`,
            hint: hasStraightIn
              ? `Squawk Field traffic, ${cs.fullSpoken}, right downwind Runway 30, extending downwind to follow the ${actorA.short}, Squawk Field.`
              : `Squawk Field traffic, ${cs.fullSpoken}, entering right downwind Runway 30, Squawk Field.`,
            evalSpec: {
              facility: ["squawk field"],
              facilityLabel: "Squawk Field traffic",
              callsign: true,
              allowAbbrev: true,
              runway: "30",
              runwayCritical: true,
              ctafClosing: true,
              keywords: [
                ...(hasStraightIn
                  ? followingChecks()
                  : [{ any: ["right downwind", "downwind"], label: "Right downwind", critical: true }]),
                intentSpec(isTnG, false, true),
              ],
            },
          },
          {
            id: "rk-to-base",
            kind: "taxi",
            ...(hasStraightIn && {waitForTraffic:true, trafficCue:"Watch the arrival land and turn off before turning base."}),
            routeHint: ["dw_30", hasStraightIn ? "extend_30" : "dw_30_ext"],
            prompt: hasStraightIn
              ? `Fly past the usual base turn while ${actorA.call} lands and clears on Alpha 3.`
              : "Fly past the Runway 30 numbers to the base turn point. Check final for traffic.",
            choices: [
              {
                label: hasStraightIn ? `Extend to Base Turn Point (Watch ${actorA.short} Clear 30)` : "Fly to Base Turn Point (45° Past Numbers)",
                detail: "Scan final approach corridor before beginning your base turn",
                correct: true,
                path: [hasStraightIn ? "extend_30" : "dw_30_ext"],
                trafficMoves: hasStraightIn ? [
                  spacingArrival(actorA.id,"rwy_30_a3","clear_a3"),
                ] : [],
              },
            ],
            // actorA only calls clear AFTER physically rolling off Runway 30 onto Taxiway Alpha!
            arrivalAtc: hasStraightIn ? {
              role: actorA.role,
              trafficId: actorA.id,
              speaker: `CTAF (${actorA.call}) · 122.8`,
              text: `Squawk Field traffic, ${actorA.call} clear of Runway 30 on Alfa Three, Squawk Field.`,
              tts: `Squawk Field traffic, ${actorA.spoken} clear of runway three zero on alfa three, Squawk Field.`,
              cue: `${actorA.call} has cleared Runway 30.`,
            } : null,
          },
          ...buildFieldPatternTail(cs, isTnG, { intents: opts.intents || [], lap: 0, prefix: "rk", fromExt: true, extended:hasStraightIn }),
        ],
      };
    },
  };
}

// Cross-country legs use independent airport scenes and weather with one shared debrief.
export const journey={
  id:"field-to-regional",airportId:"KSQF",kind:"nontowered",level:"Complete flight",badge:"KSQF → KSQR",order:12,
  title:"Squawk Field to Regional",duration:"12–18 min",
  short:"Start at the ramp, depart on CTAF, request flight following and arrive at a Class C airport. Cruise is time-compressed.",
  skills:["Flight following","Squawk code","Traffic","Arrival"],
  build(cs,w,realism,options){return MISSION_CATALOG.find(m=>m.id==="sqf-dep").build(cs,w,realism,options)}
};
export const secondLeg=controllerScript({...journey,title:"Twin Star to Regional",airportId:"KSQR",kind:"towered",arrival:true,
  build(cs,w,realism,options) {
    const arrival=MISSION_CATALOG.find(m=>m.id==="sqr-arrival").build(cs,w,realism,options);
    const [atis,...inbound]=arrival.steps;
    return {...arrival,initialTraffic:[],startNode:"cruise",startFreq:"124.6",steps:[
      ...enroute(cs),
      atis,
      {id:"inbound-leg",kind:"taxi",stageTraffic:arrival.initialTraffic,prompt:"Fly toward Regional, staying outside Class C until communications are established.",
        choices:[{label:"Proceed to 12 miles east",correct:true,path:["outside"]}]},
      ...inbound
    ]};
  }
});
MISSION_CATALOG.push(journey);
