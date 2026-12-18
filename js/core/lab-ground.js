const faa = "https://www.faa.gov/";
const files = faa + "sites/faa.gov/files/";
const handbooks = files + "regulations_policies/handbooks_manuals/aviation/";
const ground = (topic, page) => ["FAA · " + topic, handbooks + "airplane_handbook/03_afh_ch2.pdf#page=" + page];
const flow = name => ({ type:"checklist", opts:{flow:name} });

function walkaround(index, pick) {
  const [weight, distance] = pick([[44,40], [55,40], [44,50], [55,48]]);
  const shift = (weight * distance / 2200).toFixed(1);

  return [
    [{
      title:"A clean sample in the middle",
      evidence:{title:"After overnight rain", tag:"Wing sump", rows:[
        ["First drain","Water beads"], ["Second drain","Clear blue"], ["After settling","More beads"], ["Other drains","Clear blue"]
      ]},
      question:"You’ve followed the handbook’s draining procedure. Which finding decides whether you can accept this airplane?",
      explanation:"Water settles below avgas. The returning beads mean more water is reaching the sump. Maintenance investigates the source and clears the airplane. You repeat the preflight and get clean samples at every drain.",
      lesson:"Checking a fuel sample", lessonId:"gl2/refuel", source:ground("Fuel contamination", 10),
      practice:"Identify contaminants in a sample", viz:{type:"samples"}
    }, ["Water returned. Hold the airplane for maintenance", "The second sample was clean. Use that result", "Only one drain is affected. Depart on the other tank"]],

    [{
      title:"The camera case moves",
      evidence:{title:"Loading change", tag:"Same load", rows:[
        ["Loaded airplane","2,200 lb"], ["Camera case",weight + " lb"], ["New position",distance + " in forward"]
      ]},
      question:"You relocate the secured camera case from baggage to an approved position farther forward. What changes on your weight and balance sheet?",
      explanation:`The total weight stays at 2,200 lb. Moving ${weight} lb forward by ${distance} inches shifts the center of gravity forward by ${weight} × ${distance} ÷ 2,200 = ${shift} inches. You verify the new loading stays within limits through landing and secure the case.`,
      lesson:"Moving weight", lessonId:"gl5/shift", source:["FAA · Weight shifting", files+"12_phak_ch10.pdf#page=11"],
      practice:"Try other loading combinations", viz:{type:"wb"}
    }, [`CG moves ${shift} in forward`, `CG moves ${shift} in aft`, "CG stays put because the weight hasn’t changed"]],

    [{
      title:"Where did you leave off?",
      evidence:{title:"Ramp interruption", tag:"Preflight", rows:[
        ["Cabin","Complete"], ["Right wing","In progress"], ["Interruption","Fuel truck"], ["Last item checked","Uncertain"]
      ]},
      question:"The driver needed directions and you’ve lost your place. No servicing took place. What gives you a reliable restart point?",
      explanation:"Start the interrupted section again from a known point. A glance at the wing can’t tell you whether you checked the hinges, drains or fuel cap. You repeat the right wing checks and complete the remaining inspection.",
      lesson:"Visual preflight inspection", lessonId:"gl1/walk", source:["FAA · Checklist interruptions", files+"2022-11/AC%20120-71B%2C%20SOPs%20and%20Pilot%20Monitoring%20Duties%20for.pdf#page=22"],
      practice:"Walk through the inspection", viz:flow("walk")
    }, ["Restart the right wing section with the checklist", "Resume at the nearest item to where you’re standing", "Finish the walk and recall any skipped items in the cabin"]],

    [{
      title:"A nick after the gravel ramp",
      evidence:{title:"Propeller inspection", tag:"Engine off", rows:[
        ["Previous stop","Gravel apron"], ["One blade","Sharp nick"], ["Location","Leading edge"], ["Last flight","No vibration"]
      ]},
      question:"A pilot says the engine felt smooth on the way in. How much weight should you give that report?",
      explanation:"A sharp nick can concentrate stress and start a crack even if the propeller feels balanced. Maintenance evaluates and corrects the damage, returns the airplane to service and you repeat the preflight.",
      lesson:"Visual preflight inspection", lessonId:"gl1/walk", source:ground("Propeller inspection", 12),
      practice:"Inspect the nose and propeller", viz:flow("walk")
    }, ["Leave it parked for a propeller inspection", "Use a smooth run-up to rule out a crack", "Accept the nick if both blade tips still line up"]],

    [{
      title:"Tape after a wash",
      evidence:{title:"Fuselage inspection", tag:"Air data", rows:[
        ["Pitot inlet","Open"], ["Pitot drain","Open"], ["Static port","Taped over"], ["Static source","Normal"]
      ]},
      question:"The pitot cover is off, but a strip of tape still seals the static port. Which indications could be wrong in the climb?",
      explanation:"The altimeter and vertical speed indicator rely on static pressure. Airspeed also uses it as a reference for pitot pressure. Before engine start the tape comes off, maintenance verifies the system is clear and you complete a fresh inspection.",
      lesson:"Pitot-static system", lessonId:"gl2/pitot", source:["FAA · Blocked static port", handbooks+"phak/10_phak_ch8.pdf#page=10"],
      practice:"Explore the altimeter", viz:{type:"altimeter"}
    }, ["Altitude, vertical speed and airspeed", "Altitude and vertical speed only", "Airspeed only, once the airplane starts moving"]],

    [{
      title:"The fuel receipt doesn’t match",
      evidence:{title:"Quick turnaround", tag:"Fuel slip", rows:[
        ["School order","100LL"], ["Receipt","Jet A"], ["Tail number","Matches"], ["Fuel sample","Blue tint"]
      ]},
      question:"The driver has left. A bystander says the blue sample proves it’s just a billing error. What’s your next move?",
      explanation:"A mixture can still look blue, and fuel already in the lines may even allow a normal start. Keep the engine off. The supplier and maintenance verify the fuel is 100LL and correct the ticket. You repeat the fuel checks before starting.",
      lesson:"Refueling and fuel samples", lessonId:"gl2/refuel", source:ground("Fuel grades and misfueling", 8),
      practice:"Compare fuel samples", viz:{type:"samples"}
    }, ["Stop and verify what actually went into the tanks", "Trust the color if every drain looks the same", "Check for normal power at run-up before accepting the fuel"]],

    [{
      title:"A hiss under the cap",
      evidence:{title:"Tank inspection", tag:"Fuel vent", rows:[
        ["Fuel quantity","As planned"], ["Opening the cap","Air rushes in"], ["Vent opening","Packed with mud"], ["Sump sample","Clean"]
      ]},
      question:"The tanks hold enough clean fuel. What risk does the blocked vent introduce as the engine uses it?",
      explanation:"Air needs to replace fuel leaving the tank. If venting fails, falling tank pressure can restrict fuel flow and starve the engine. Maintenance restores and checks the vent system. You repeat the preflight before starting.",
      lesson:"Fuel system", lessonId:"gl2/fuel", source:ground("Tank vents", 9),
      practice:"Review the wing inspection", viz:flow("walk")
    }, ["Reduced tank pressure can interrupt fuel flow", "Only the fuel quantity indication is affected", "The vent matters only when filling the tanks"]]
  ][index];
}

function runup(index, plan, pick) {
  const alt = (Number(plan.weather.groups.find(([code]) => /^A\d{4}$/.test(code))[0].slice(1)) / 100).toFixed(2);
  const error = pick([20,40,75,100,120,150]);
  const suspect = error >= 75;
  const extra = pick([6,9,12]);
  const gallons = (plan.burn * extra / 60).toFixed(1);
  const [side, reversed] = pick([["Left",true],["Right",true],["Left",false],["Right",false]]);
  const opposite = side === "Left" ? "Right" : "Left";

  return [
    [{
      title:"The altimeter disagrees",
      evidence:{title:"At the run-up pad", tag:"MSL", rows:[
        ["Known pad elevation","0 ft"], ["Current local setting",alt + " inHg"], ["Setting in window",alt + " inHg"], ["Indicated altitude",error + " ft"]
      ]},
      question:"You’ve confirmed the local setting twice. What does this cross-check tell you?",
      explanation:`The altimeter reads ${error} ft high at a known elevation. ` + (suspect ?
        "At 75 ft or more, the FAA calls for evaluation by a rated repair station. Dialing the instrument to zero would hide the error. The repair station resolves the issue and you repeat the checks." :
        "That’s within the FAA’s 75 ft check. Keep the current local setting and continue the instrument checks, observing any tighter aircraft limits."),
      lesson:"Pitot-static system", lessonId:"gl2/pitot", source:["FAA · Altimeter checks", faa+"air_traffic/publications/atpubs/aim_html/chap7_section_2.html"],
      practice:"Set and read an altimeter", viz:{type:"altimeter"}
    }, [suspect ? "Hold departure and have the altimeter evaluated" : "Within the FAA check. Keep the local setting",
        "Set the dial to zero and keep that setting for the flight",
        suspect ? "Accept the reading because it’s within 200 ft" : "Ground the airplane for any difference from field elevation"]],

    [{
      title:"Fuel spent in line",
      evidence:{title:"Recheck the budget", tag:"Delay", rows:[
        ["Local flight",plan.minutes + " min"], ["Flight burn",plan.burn + " gal/hr"], ["Extra ground fuel used",gallons + " gal"], ["Personal reserve","60 min"]
      ]},
      question:"A disabled airplane delayed departures. How many minutes of planned flying does that extra ground fuel represent at your flight burn rate?",
      explanation:`${gallons} gal ÷ ${plan.burn} gal/hr × 60 = ${extra} minutes. Recalculate from usable fuel remaining and keep the full personal reserve. You’ve verified enough fuel for the planned flight, refueling and rechecking the airplane if needed. The runway is open again.`,
      lesson:"Time and fuel", lessonId:"gl14/calc", source:["FAA · Fuel consumption", files+"18_phak_ch16.pdf#page=12"],
      practice:"Check the usable fuel budget", viz:{type:"fuellim"}
    }, [extra + " min", (extra / 2) + " min", (extra * 2) + " min"]],

    [{
      title:"Three places to run up",
      evidence:{title:"Behind the tail", tag:"Run-up bays", rows:[
        ["West · paved","People boarding"], ["Center · gravel","Empty apron"], ["East · paved","Clear pavement"]
      ]},
      question:"All three bays are open and outside the taxi lane. The west bay points into the wind. Which position do you use?",
      explanation:"The east bay gives the propeller clean pavement and leaves clear space for the blast behind you. The west bay would blow into people and the center bay risks loose stones. You check behind again before adding power.",
      lesson:"Run-up and ground operations", lessonId:"gl1/runup", source:ground("Run-up area selection", 21),
      practice:"Walk through the run-up", viz:flow("runup")
    }, ["East, with clean pavement and a clear blast area", "West, for the best cooling airflow", "Center, with extra space behind the airplane"]],

    [{
      title:"Temperature creeping up",
      evidence:{title:"A long ground wait", tag:"Cooling", rows:[
        ["Wind","From behind"], ["Cylinder head temp","Rising near limit"], ["Oil temperature","Green"], ["Traffic delay","Indefinite"]
      ]},
      question:"You’re still at run-up power. What do you do with this trend while you wait?",
      explanation:"Cylinder temperatures can rise before oil temperature shows trouble. Reduce power, follow the handbook and shut down if needed. You park and shut down for the delay. After cooling and fresh checks, temperatures are normal and stable.",
      lesson:"Oil and cooling", lessonId:"gl2/oilcool", source:ground("Ground engine cooling", 22),
      practice:"Read the engine instruments", viz:{type:"enginegauges"}
    }, ["Reduce power and manage cooling before reaching a limit", "Hold run-up power until the oil temperature rises too", "Add power for more propeller airflow throughout the wait"]],

    [{
      title:"Radios on, warning light on",
      evidence:{title:"Electrical check", tag:"Charging", rows:[
        ["Engine","1,800 RPM"], ["Alternator switch","On"], ["Ammeter","Steady −12 A"], ["Low voltage light","On"]
      ]},
      question:"The radios work and both magnetos checked normally. How do you interpret the electrical indications?",
      explanation:"Negative current on this center-zero ammeter means the battery is supplying power. The radios can still work on a draining battery. You hold departure, follow the aircraft checklist and get maintenance help. A fresh run-up confirms normal charging.",
      lesson:"Alternator and battery", lessonId:"gl2/elec", source:["FAA · Electrical system and ammeters", files+"09_phak_ch7.pdf#page=31"],
      practice:"Try the electrical system", viz:{type:"elecsys"}
    }, ["Charging is inadequate. Resolve it before departure", "The battery is recharging after the start", "The alternator is working because both radios transmit"]],

    [{
      title:"The last check changed the trim",
      evidence:{title:"Before taking the runway", tag:"Trim", rows:[
        ["Initial trim check","Takeoff mark"], ["Electric trim test","Passed"], ["Indicator now","Nose up of mark"], ["Traffic","Ready behind"]
      ]},
      question:"The before-takeoff checklist was interrupted by a radio call. What has to happen before you enter the runway?",
      explanation:"The test changed the actual setting after you first checked it. You reset and verify the takeoff trim, then repeat the interrupted checks. Traffic behind can wait while you confirm the airplane is ready.",
      lesson:"Elevator trim", lessonId:"gl2/secondary", source:ground("Before-takeoff checks", 22),
      practice:"Review the before-takeoff checks", viz:flow("runup")
    }, ["Reset and verify takeoff trim, then finish the checks", "Accept the original check since the trim test passed", "Leave the extra nose-up trim for an earlier rotation"]],

    [{
      title:"First flight after control work",
      evidence:{title:"Flight control check", tag:"Ailerons", rows:[
        ["Control wheel",side], [side+" aileron",reversed ? "Down" : "Up"], [opposite+" aileron",reversed ? "Up" : "Down"], ["Movement","Smooth, full range"]
      ]},
      question:"You’re checking each control surface in turn. Does the aileron movement pass the free and correct check?",
      explanation:`Turning the wheel ${side.toLowerCase()} should raise the ${side.toLowerCase()} aileron and lower the ${opposite.toLowerCase()} one. ` + (reversed ?
        "The response is reversed. You shut down and report it. Maintenance corrects the rigging and returns the airplane to service. You repeat the preflight and run-up." :
        "Here the direction and travel are both correct. Complete the checks in both directions and verify elevator and rudder movement too."),
      lesson:"Primary flight controls", lessonId:"gl2/primary", source:["FAA · Aileron movement", files+"2022-03/pilot_handbook.pdf#page=153"],
      practice:"Move the primary controls", viz:{type:"controls"}
    }, [reversed ? "No. The ailerons move backward. Stop the departure" : "Yes. The aileron on the turn side rises",
        reversed ? "Yes. The lower aileron pulls that wing down" : "No. The aileron on the turn side should drop",
        "Yes. Opposite movement through full travel is sufficient"]]
  ][index];
}

function postflight(index, pick) {
  const target = pick([28,31,34]);
  const space = pick([15,17,20]);
  const side = pick(["Left","Right"]);
  const other = side === "Left" ? "Right" : "Left";
  const toward = other.toLowerCase();

  return [
    [{
      title:"Before the gusts arrive",
      evidence:{title:"Outside overnight", tag:"Tie-downs", rows:[
        ["Control lock","Installed"], ["Wheels","Chocked"], ["Wing chains","Pulled tight"], ["Tail rope","Secure"]
      ]},
      question:"The airplane is shut down. The ramp crew has cinched the wing chains as tightly as a rope. What would you change?",
      explanation:"Rigid chains need a little allowance for movement to avoid loading the airframe as it rocks. Set them per the parking procedure, keep the approved control lock installed and recheck the tail line and chocks.",
      lesson:"Securing the airplane", lessonId:"fw1/sec", source:ground("Securing and servicing", 23),
      practice:"Review the securing checks", viz:flow("secure")
    }, ["Adjust the chains to allow slight movement", "Keep the chains taut and tighten the tail rope further", "Remove the control lock so the surfaces can move with the gusts"]],

    [{
      title:"A fuel order for the next crew",
      evidence:{title:"Next departure", tag:"Usable fuel", rows:[
        ["Next crew’s target",target+" gal"], ["Loading limit today",(target+3)+" gal"], ["Full tanks","53 gal"], ["Fuel truck","Standing by"]
      ]},
      question:"After shutdown the driver offers to top off the airplane. The next crew has already verified its fuel plan. What instruction do you confirm with them?",
      explanation:`The request is for ${target} gal usable in total. Measure what remains and add only the difference if needed. Full tanks would exceed the next crew’s loading limit. They must verify quantity, fuel quality and loading before flight.`,
      lesson:"Refueling and fuel samples", lessonId:"gl2/refuel", source:ground("Fuel for the next flight", 23),
      practice:"Compare total and usable fuel", viz:{type:"fuellim", opts:{usable:target}}
    }, [`Bring the total to ${target} gal usable`, `Add ${target} gal to what’s on board`, "Fill both tanks to prevent condensation"]],

    [{
      title:"Parking near a departing jet",
      evidence:{title:"Open tie-downs", tag:"No assigned spot", rows:[
        ["Wind forecast","From the west"], ["Row A · faces west","Behind a jet"], ["Row B · faces east","Clear of blast"], ["Row C · faces west","Clear of blast"]
      ]},
      question:"All three rows have room to maneuver and working tie-downs. Which best protects the airplane while it’s parked?",
      explanation:"Row C keeps the airplane out of the jet’s blast and points the nose into the forecast wind. Wait clear of the jet’s path and exhaust, then park, straighten the nosewheel, shut down and secure the airplane.",
      lesson:"Securing the airplane", lessonId:"fw1/sec", source:ground("Parking", 23),
      practice:"Practice shutdown and parking", viz:flow("secure")
    }, ["Row C, into wind and clear of exhaust", "Row A, into wind behind the departing jet", "Row B, with the tail into wind and clear of exhaust"]],

    [{
      title:"Through a narrow hangar door",
      evidence:{title:"Wingtip clearance", tag:"Tow stopped", rows:[
        [side+" tip",space+" in"], [other+" tip",(60-space)+" in"], ["School minimum","24 in each side"], ["Airplane","Square to door"]
      ]},
      question:"Your wing walkers stop the tow before the doorway. How should you realign to give both tips the same clearance?",
      explanation:`There are 60 inches to share, so each side should have 30. Shift the path ${30-space} inches to the ${toward}. With the engine off, realign outside, verify both clearances with the crew and inspect the airplane again after parking.`,
      lesson:"Securing the airplane", lessonId:"fw1/sec", source:["FAA · Aircraft towing", faa+"documentLibrary/media/Advisory_Circular/AC_00-65A_Ed_Upd.pdf#page=7"],
      practice:"Review the securing checks", viz:flow("secure")
    }, [`Move ${30-space} in to the ${toward}`, `Move ${30-space} in to the ${side.toLowerCase()}`, `Move ${60-2*space} in to the ${toward}`]],

    [{
      title:"A wet brake fitting",
      evidence:{title:"After shutdown", tag:"Main gear", rows:[
        ["Taxi in","Pulled "+toward], [side+" brake line","Fresh drip"], ["Tire","Inflated"], ["Next flight","Boarding soon"]
      ]},
      question:"The brakes felt uneven on the way in. What should the next crew learn from your handoff?",
      explanation:`The pull toward the ${toward} could fit a weaker ${side.toLowerCase()} brake. Report the symptoms and exact leak location without guessing at the repair. Chock and secure the airplane, alert the operator and keep it out of use pending maintenance.`,
      lesson:"Visual preflight inspection", lessonId:"gl1/walk", source:ground("Brake inspection", 11),
      practice:"Inspect the landing gear", viz:flow("walk")
    }, [`Report the pull and the ${side.toLowerCase()} brake leak. Hold for inspection`, `Report a dragging ${toward} brake as the confirmed cause`, "Wipe the fitting and let the next crew decide during taxi"]],

    [{
      title:"One blade blocks the tow bar",
      evidence:{title:"A rushed handoff", tag:"Propeller", rows:[
        ["Engine","Stopped"], ["Key","In your hand"], ["Master","Off"], ["Helper","Reaching for blade"]
      ]},
      question:"A helper wants to turn the propeller a few inches. Which failure could still let the engine fire?",
      explanation:"Stop the helper and keep people clear. A broken grounding connection can leave a magneto live with the key out. Turning the propeller can produce a spark independently of the battery. Get qualified help with the tow.",
      lesson:"Is a stopped propeller safe?", lessonId:"gl1/handprop", source:ground("Propeller safety", 16),
      practice:"Review shutdown precautions", viz:flow("secure")
    }, ["A magneto grounding lead has opened", "The alternator is disconnected from the battery", "A starter circuit breaker has tripped"]],

    [{
      title:"A streak that wasn’t there before",
      evidence:{title:"Postflight walk", tag:"Cowling", rows:[
        ["Before flight","Clean cowling"], ["After shutdown","Fresh oil streak"], ["Oil pressure in flight","Normal"], ["Dipstick","Within range"]
      ]},
      question:"Another pilot wants the airplane for a short local flight. What does the normal oil reading tell you about the new streak?",
      explanation:"The dipstick measures quantity. It can’t establish where the oil came from or how fast it’s escaping. Secure the airplane, document the new streak and normal indications, and have the source evaluated before further flight.",
      lesson:"Oil and cooling", lessonId:"gl2/oilcool", source:ground("Postflight inspection", 23),
      practice:"Inspect the engine area", viz:flow("walk")
    }, ["The source is still unknown. Report it and hold the airplane", "Normal pressure confirms the oil came from the breather", "The level is safe for one short flight before inspection"]]
  ][index];
}

export function groundSteps(plan, variant, pick, decision) {
  const [walk, walkChoices] = walkaround(variant(4), pick);
  const [run, runChoices] = runup(variant(6), plan, pick);
  const [secure, secureChoices] = postflight(variant(11), pick);
  return {
    4: decision({...walk, panel:"walk", checklist:["bstart","Before starting"]}, walkChoices),
    6: decision({...run, panel:"evidence"}, runChoices),
    11: decision({...secure, panel:"secure"}, secureChoices)
  };
}
