const aim = "https://www.faa.gov/air_traffic/publications/atpubs/aim_html/";
const afh = "https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/";
const landing = ["FAA · Approaches and landings", afh+"10_afh_ch9.pdf"];
const traffic = ["FAA · Non-towered airport operations", "https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_90-66C.pdf"];
const control = ["FAA · Maintaining aircraft control", afh+"06_afh_ch5.pdf"];
const feet = n => n.toLocaleString("en-US")+" ft";

export function patternSteps(plan, variant, pick, decision) {
  const {runway, angle, wind, kt} = plan;
  const pattern = {type:"pattern", opts:{right:true, runway, wind, kt}};
  const goAround = {type:"startflow", opts:{flow:"goaround"}};

  function downwind() {
    switch (variant(8)) {
      case 0: {
        // On right base the runway’s right crosswind pushes us toward final.
        const base = (runway * 10 + 270) % 360 || 360;
        const tail = angle > 0;
        const faster = "Tailwind on base. Start the turn to final earlier";
        const slower = "Headwind on base. Expect more time before the turn";
        return decision({
          title:"Anticipate the turn",
          question:"On right downwind, plan your base leg in the reported wind. At the same airspeed and bank, what changes from a calm day?",
          explanation:`Right base tracks ${String(base).padStart(3,"0")}°. The wind comes from ${tail ? "behind" : "ahead of"} your wing on base, so you cover ${tail ? "more" : "less"} ground each second. Watch the centerline. If you overshoot badly, go around instead of forcing the turn with rudder.`,
          lesson:"Wind correction", lessonId:"wx2/wca", source:control,
          practice:"Explore the wind on base", viz:{type:"xwind", opts:{mode:"wca", rwy:base, wind, kt, tas:75}}
        }, [tail ? faster : slower, tail ? slower : faster, "Same turn point. The wind only changes the crab angle"]);
      }
      case 1: {
        const time = pick([6,8,10]);
        return decision({
          title:"Protect the reserve",
          question:"An arrival may delay your turn to base. How many extra minutes does your estimate leave before you eat into your personal landing reserve?",
          note:`Assume 10 gal usable now · 8 gal/hr for this exercise · ${time} min to land without delay · 60 min reserve`,
          explanation:`At this rate, 10 gallons lasts 75 minutes. Set aside 60 for the reserve and ${time} to land. That leaves ${15-time} minutes on paper. Keep a buffer for a go-around and changes in fuel burn.`,
          lesson:"Time and fuel", lessonId:"gl14/calc", source:["FAA · Fuel planning", "https://www.faa.gov/sites/faa.gov/files/18_phak_ch16.pdf#page=12"],
          practice:"Explore usable fuel", viz:{type:"fuellim", opts:{usable:10}}
        }, [`${15-time} minutes`, "15 minutes", `${75-time} minutes`]);
      }
      case 2: {
        const [first, second] = pick([["Archer","Bonanza"],["Skylane","Archer"],["Bonanza","Skylane"]]);
        return decision({
          title:"Find your sequence",
          question:"You see both airplanes ahead. A normal base turn would put you alongside the farther arrival. You have room to extend. Who do you follow?",
          note:`Both pilots have called final for Runway ${runway}. Check their positions on the diagram.`,
          traffic:[{at:"short",label:first},{at:"final",label:second}],
          explanation:`The ${first} is closest to the runway. The ${second} is on the longer final. Announce the extension and keep both in sight. Turn behind the ${second} with room to spare.`,
          lesson:"Traffic pattern spacing", lessonId:"gl4/legs", source:["FAA · Airport traffic patterns", aim+"chap4_section_3.html"],
          practice:"Fly the right-hand pattern", viz:pattern, radio:"spacing"
        }, [`Extend and follow the ${second}`, `Turn right behind the ${first}`, "Turn at the usual point and ask the farther pilot to slow"]);
      }
      case 3: {
        const stall = pick([42,45,48]);
        const accelerated = Math.round(stall * Math.SQRT2);
        return decision({
          title:"The cost of tightening up",
          question:"Your instructor asks why a steep turn to save an overshoot is risky. What would the stall speed be in a coordinated, level 60° bank?",
          note:`Exercise values · 1 g stall speed ${stall} kt calibrated · 60° level turn at 2 g`,
          explanation:`Stall speed scales with the square root of load factor. At 2 g, ${stall} × 1.414 gives about ${accelerated} kt. Leave room for a normal turn or go around. Never try this calculation as a maneuver in the pattern.`,
          lesson:"Load factor", lessonId:"gl3/load", source:control,
          practice:"Compare bank angle and stall speed", viz:{type:"loadfactor"}
        }, [`About ${accelerated} kt`, `About ${stall*2} kt`, `Still ${stall} kt`]);
      }
      case 4:
        return decision({
          title:"An unusually quiet pattern",
          question:"You see a trainer on base but haven’t heard any calls since checking the weather. Your single radio transmits and receives on the active frequency. What do you check first?",
          note:"COM active 122.700 · standby 122.800 · Squawk Field CTAF 122.800",
          traffic:[{at:"base",label:"Trainer"}],
          explanation:"The field frequency is still in standby. Keep the trainer in sight, swap frequencies when workload permits, listen and announce your position. Keep scanning for aircraft you may never hear.",
          lesson:"Radio technique", lessonId:"rc1/tech", source:["FAA · Traffic advisory practices", aim+"chap4_section_1.html"],
          practice:"Review pattern positions", viz:pattern
        }, ["Keep looking outside and switch to 122.800", "Stay on 122.700 and ask the trainer for its position", "Turn up the volume and leave 122.800 in standby"]);
      case 5:
        return decision({
          title:"Interrupted before base",
          question:"A radio call interrupts your before-landing checks. You’ve lost your place. The pattern is quiet and there’s room to extend. How do you get back ahead of the airplane?",
          note:"The call was for another aircraft. You’re approaching the point where you normally start descending.",
          explanation:"Ask for a quiet cockpit. Maintain a lookout and give yourself time to verify the checklist from the beginning. Announce any extension and go around if you can’t get set up in time.",
          lesson:"Before landing", lessonId:"mn1/chk", source:["FAA · Airport traffic patterns", afh+"09_afh_ch8.pdf"],
          practice:"Rehearse the landing checks", viz:{type:"checklist", opts:{flow:"preland"}}
        }, ["Restart the landing checklist on downwind", "Start the descent and finish from the next item you remember", "Turn base on schedule and restart the list on short final"]);
      case 6:
        return decision({
          title:"Lost in the glare",
          question:"You lose sight of the Cub against a bright roof. It hasn’t called final. You have room to extend downwind. What do you do before turning base?",
          note:`Last call · “Squawk Field traffic, Cub, right base ${runway}, Squawk Field.”`,
          traffic:[{at:"base",label:"Cub",lastKnown:true}],
          explanation:"The position report is already aging. Keep scanning, announce the extension and ask for an update as needed. Reestablish visual contact and safe spacing before turning behind the Cub. If you can’t resolve the conflict, stay clear and rejoin when safe.",
          lesson:"Scanning for traffic", lessonId:"gl4/see", source:traffic,
          practice:"Review the right-hand pattern", viz:pattern
        }, ["Extend and locate the Cub before turning", "Count ten seconds from the call and follow", "Turn inside the reported position to keep the Cub behind you"]);
    }
  }

  const patternCall = downwind();
  function final() {
    switch (variant(9)) {
      case 0: {
        const right = angle > 0;
        const a = "Right wing low, left rudder as needed";
        const b = "Left wing low, right rudder as needed";
        return decision({
          title:"Keep the wheels aligned", conflict:"clear",
          question:`On a stable final for Runway ${runway}, you’re transitioning from a crab to the wing-low method. Which inputs match the reported wind?`,
          explanation:`Wind from the ${right?"right":"left"} tends to push you ${right?"left":"right"}. Lower the upwind wing enough to stop drift and use opposite rudder to align the nose. Go around if you can’t maintain both.`,
          lesson:"Crosswind landings", lessonId:"fl8/xwind", source:landing,
          practice:"Change the crosswind", viz:{type:"xwind", opts:{rwy:runway*10, wind, kt}}
        }, [right ? a : b, right ? b : a, "Hold wings level and use rudder alone to stop drift"]);
      }
      case 1: {
        const total = pick([1400,1500,1600]);
        const target = total * 1.5;
        const available = plan.lengthFt - plan.displacedFt;
        return decision({
          title:"Check the stopping margin", conflict:"clear",
          question:"On a stable final, recall your landing brief. Crossing the threshold at 50 ft, how much pavement remains beyond your planned distance including your personal 50% buffer?",
          note:`Exercise figures · ${feet(available)} available · ${feet(total)} total from 50 ft · 600 ft ground roll`,
          explanation:`The ${feet(total)} total already includes the roll. Adding half gives ${feet(target)}, leaving ${feet(available-target)} beyond your plan. Reassess if speed, height or runway conditions change.`,
          lesson:"Landing performance", lessonId:"gl5/perf", source:["FAA · Landing charts", "https://www.faa.gov/sites/faa.gov/files/13_phak_ch11.pdf#page=27"],
          practice:"Review the landing flow", viz:{type:"startflow", opts:{flow:"landing"}}
        }, [feet(available-target), feet(available-total), feet(available-600*1.5)]);
      }
      case 2: {
        const ahead = patternCall.traffic?.find(t=>t.at==="final")?.label || "Archer";
        return decision({
          title:"A premature radio call", conflict:"occupied",
          question:`On short final you see the ${ahead} stopped on the exit with its tail still on the runway side of the holding position. There’s no sign of movement. What now?`,
          note:`“Squawk Field traffic, ${ahead} clear of Runway ${runway} on Alfa, Squawk Field.”`,
          traffic:[{at:"exit",label:ahead}],
          explanation:`Part of the ${ahead} is still inside the holding position. Go around, maintain separation and advise traffic as workload permits. Check that the entire aircraft has passed the marking before treating it as clear.`,
          lesson:"Holding positions", lessonId:"ap3/hold", source:["FAA · Runway holding positions", aim+"chap2_section_3.html"],
          practice:"Inspect the holding position", viz:{type:"holdmarks"}, radio:"occupied"
        }, ["Go around now and announce when able", "Continue because the wheels are past the line", `Keep descending while asking the ${ahead} to confirm clear`]);
      }
      case 3:
        return decision({
          title:"The jet landed long", conflict:"unstable",
          question:"A large jet just exited. You’re close behind on final. Its touchdown was beyond the latest point where you could still land with your required stopping margin. What’s your plan?",
          traffic:[{at:"exit",label:"Jet",clear:true}],
          explanation:"When following a larger aircraft, stay at or above its approach path and touch down beyond its touchdown point. That would leave too little pavement here. Go around early, avoid the wake and allow more spacing.",
          lesson:"Wake turbulence", lessonId:"wx3/wake", source:["FAA · Wake turbulence", aim+"chap7_section_4.html"],
          practice:"Explore wake on landing", viz:{type:"wake", opts:{mode:"land"}}
        }, ["Go around and allow the wake to dissipate", "Land just before the jet’s touchdown point", "Stay high, land beyond the jet’s touchdown and brake harder"]);
      case 4: {
        const narrow = pick([true,false]);
        const high = "You may feel high and descend too low";
        const low = "You may feel low and fly too high";
        return decision({
          title:"An unfamiliar sight picture", conflict:"clear",
          question:`Runway ${runway} is much ${narrow?"narrower":"wider"} than the one you usually fly. Your approach is stable and the visual glidepath indicator shows on path. Which illusion should you guard against?`,
          explanation:`A ${narrow?"narrower":"wider"} runway fills ${narrow?"less":"more"} of the windshield. You may feel ${narrow?"higher":"lower"} than you are. Cross-check your glidepath and aiming point before changing the descent.`,
          lesson:"Visual illusions", lessonId:"gl17/opt", source:["FAA · Illusions in flight", aim+"chap8_section_1.html"],
          practice:"Compare runway widths", viz:{type:"approachillusion", opts:{initial:narrow?"narrow":"wide"}}
        }, [narrow ? high : low, narrow ? low : high, "Width changes the sense of speed only"]);
      }
      case 5:
        return decision({
          title:"A departure wants a gap", conflict:"clear",
          question:`You’re on a stable one-mile final for a full stop on Runway ${runway}. A Bonanza is holding short. What information best helps the other pilot make a decision?`,
          note:"“Aircraft on final at Squawk Field, how far out are you? We’re ready to go.”",
          traffic:[{at:"hold",label:"Bonanza"}],
          explanation:"Report distance, runway and intentions on CTAF. Each pilot decides whether there’s room. Maintain your approach, monitor the Bonanza and be ready to go around if it enters your path.",
          lesson:"Traffic advisories", lessonId:"rc1/tech", source:traffic,
          practice:"Review pattern positions", viz:pattern, radio:"distance"
        }, [`Report one-mile final, Runway ${runway}, full stop`, "Offer to slow below approach speed to make a gap", "Tell the Bonanza it’s cleared for immediate departure"]);
      case 6:
        return decision({
          title:"A gust after the turn", conflict:"unstable",
          question:"A gust carries you well past the extended centerline at 250 ft AGL. You can only get back by making a steep turn close to the ground. The runway is empty. What now?",
          explanation:"A steep correction can erode your stall margin. Using excess rudder to hurry the turn can lead to a skidding stall. Go around promptly using the airplane’s procedure and set up another approach.",
          lesson:"Go-around decisions", lessonId:"fl4/dec", source:control,
          practice:"Rehearse the go-around", viz:goAround, radio:"unstable"
        }, ["Go around and set up again", "Increase bank and pull to arrest the descent", "Keep the bank shallow and use extra inside rudder"]);
    }
  }

  return {8:patternCall, 9:final()};
}
