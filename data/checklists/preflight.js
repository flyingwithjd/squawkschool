// Original walk-through of two distinct 172S examples. See the referenced
// §4 Fig 4-1, §§7–8 (fuel drains), AFH 2 and the aircraft records lesson.
// "at" is a point on the shared 360 × 252 Skyhawk plan, not a dimension.
import { row as r, group, doIt, set, toggle, inspect, selector, sump, tie, noProp } from "./items.js?v=1b8537ec57";

const brake = r("brake","brake","Parking brake","Set",
  "Hold both toe brakes, set the parking brake and verify the airplane stays put.",
  "Keep the airplane secured during the cockpit checks. The parking brake is for holding a stopped airplane.",
  set("Set","Released","Set"));
const fuel = r("gauges","gauges","Fuel indications","Read both",
  "Read the left and right gauges. Check that neither low-fuel warning is showing. Remember the readings for the walk-around.",
  "You’ll verify each tank visually. Indications alone cannot tell you that you have enough fuel for the trip.",
  inspect("Read gauges","Each gauge indicates about 18 usable gallons. Both low-fuel warnings are out.",
    "The left gauge reads nearly empty with a low-fuel warning. The right reads about 18 gallons.",
    "Check the actual quantity and resolve the low indication before moving on."));
const source = r("static","static","Alternate static","Off",
  "Find the alternate static air control. Verify the valve is closed, pushed fully in on this example.",
  "The instruments should use the normal outside static port. Cabin pressure can change their readings.",toggle(false));
const select = r("both","selector","Fuel selector","Both",
  "Look down between the seats. Match the handle’s pointer to the BOTH detent.",
  "This selects the supply from both wing tanks. The separate shutoff controls flow to the engine.", selector());
const testHeat = r("heat","pitot","Pitot heat","Test, then off",
  "With the cover off, briefly turn on pitot heat. Verify warming within 30 seconds using the instructor’s safe method. Turn it back off.",
  "The probe can burn skin. Keep clear of the hot element. The time is a check window, not a reason to leave the heat on.",
  doIt("Heat on","Confirm warming","Heat off"), [66,69]);
const masterOff = r("dark","master","Master","Off",
  "Turn both halves off. Check the panel goes dark as expected.",
  "Leaving the master on during the exterior inspection can drain the battery.", toggle(false));
const trim = r("trim","trim","Elevator trim","Takeoff",
  "Move the trim wheel until the pointer aligns with the takeoff mark. Find the indicator, not just the wheel.",
  "Look at the trim tab when you reach the tail. A mis-set trim can create a surprise control force.", set("Takeoff","Nose up","Takeoff","Nose down"));
const bag = r("bag","door","Baggage door","Latched & locked",
  "Check the load is secured, then close and lock the baggage door with the key. Pull gently to check the latch.",
  "A latch can look flush without engaging. Loose baggage or an open door needs attention before flight.", doIt("Lock door","Check latch"),[163,129]);
const fan = (id,name,which) => r(id,"switch",name,"On, listen, off",
  "Power "+which+". Listen for its cooling fan, then switch it off again.",
  "A silent fan can mean the electronics lack cooling. Check an unexpected indication with your instructor.",doIt("Switch on","Verify fan","Switch off"));

function cabin(glass) {
  return group("Cabin",
    r("survey","survey","First look","Stance & leaks",
      "Start a few steps back. Compare the wingtips, look at how the airplane sits on its tires and scan the ground beneath it. Stay clear of the propeller.",
      "Stepping back makes a low wing, a sagging strut or a fresh leak easier to spot. Bring anything unusual to your instructor before moving closer.",
      inspect("Inspect the ramp","The airplane sits level. The area under the engine and both wings is dry.",
        "A wet patch is growing below the cowling. There’s a fresh drip above it.",
        "Leave the engine off and report the leak. Have its source and the aircraft’s condition checked before flight.",false,["Continue inspection","Stop & investigate"])),
    r("pitot","pitot","Pitot cover","Off & clear",
      "Find the tube under the left wing. Remove its cover and look into the opening. Check the drain hole underneath, too.",
      "A plug, insect nest or forgotten cover can cause a false airspeed indication. Never probe the tube or blow into it.",
      inspect("Remove cover","The inlet and drain are open. No tape or debris.","The inlet is open but the small drain hole is plugged.",
        "Both openings matter. Keep the airplane parked and get help. Don’t put a tool into the opening.",false,["Both clear","Blocked"]),[66,69]),
    r("papers","papers","Aircraft documents","Aboard & current",
      "Match the registration and airworthiness certificate to the airplane. Find its operating limitations, applicable handbook and supplements, and current weight and balance records.",
      "AROW stands for Airworthiness certificate, Registration, Operating limitations and Weight and balance. Look for the displayed certificate and check the placards and markings too.",
      inspect("Compare records","Airframe N172SQ · Registration N172SQ. The other documents match and are current.",
        "Airframe N172SQ · Registration N127SQ. The names and dates look right.",
        "The registration number belongs to a different airplane. Resolve the paperwork before flight.",false,["Match","Mismatch"])),
    glass && r("guide","papers","G1000 guide","Within reach",
      "Locate the cockpit reference guide for this installed system where the pilot can reach it.",
      "A different software or equipment version can change the steps on the display."),
    r("load","balance","Weight & balance","Within limits",
      "Use the current empty weight and moment. Include people, bags and fuel. Check weight, baggage limits and center of gravity at departure and as fuel burns.",
      "An airplane below maximum weight can still be outside its balance envelope. Use the actual loading data and the correct category.",
      inspect("Plot example","The departure and arrival points and the path between them stay inside the example envelope.",
        "The takeoff point is inside. The landing point falls aft of the rear limit.",
        "The weight is only part of the check. Rework the load and verify the entire flight before departure.",false,["Within limits","Rework load"])),
    brake,
    r("lock","lock","Control wheel lock","Remove",
      "Find the flagged pin on the pilot’s control column. Remove and stow it. Check the control wheel is free.",
      "The flag reminds you the controls are locked. Look for other installed locks during the walk-around.",
      doIt("Pull & stow lock")),
    r("key","key",glass?"Magnetos":"Ignition","Off",
      "Read the key position and verify OFF. Keep control of the key during the walk-around.",
      noProp,set("Off","Off","Both")),
    r("avoff","switch",glass?"Avionics buses":"Avionics master","Off",
      glass?"Verify BUS 1 and BUS 2 are both off.":"Confirm the avionics master is off before powering the panel.",
      "Establish the correct switch positions before energizing the electrical system.",glass?doIt("Bus 1 off","Bus 2 off"):toggle(false)),
    r("master","master","Master","On",
      "First check that everyone is clear of the propeller. Turn on the battery and alternator sides of the master.",
      noProp,doIt("Prop area clear","Master on")),
    glass && r("pfd","display","Primary display","Powered",
      "Verify the primary flight display powers up. Look for the flight and engine indications.",
      "A blank screen is a problem to investigate here on the ramp."),
    fuel,
    ...(glass ? [
      r("alerts","alerts","Engine-off alerts","Check",
        "With the engine stopped, verify OIL PRESSURE and, if fitted, LOW VACUUM appear on the PFD.",
        "The pumps are not running yet. The same indications after start would mean something very different."),
      fan("front","Forward fan","avionics BUS 1"),fan("rear","Aft fan","avionics BUS 2"),
      testHeat,
      r("lowvolts","alerts","Low volts","Displayed",
        "Look for LOW VOLTS with the engine stopped and the electrical load on.",
        "The battery is supplying the load. Recheck the charging indications after start."),
      masterOff,trim,select,source,
      r("bottle","bottle","Fire extinguisher","In the green",
        "Locate the extinguisher. Check the gauge is in the green arc, the unit is secure and you can reach it.",
        "A loose, discharged or inaccessible extinguisher needs attention.",
        inspect("Read gauge","Pointer inside the green arc.","Pointer below the marked green arc.","A low reading means you cannot count on the extinguisher.",false,["In range","Out of range"]))
    ] : [
      fan("radiofan","Avionics fan","the avionics master"),source,
      r("lamps","alerts","Annunciator test","Hold & release",
        "Hold the annunciator test switch. Verify every lamp lights. Release and check the indications appropriate to an engine that is stopped.",
        "A lamp that never comes on can conceal a later warning. Some indications flash briefly at power-up.",
        doIt("Hold test","All lit · release","Check remaining lights")),
      select,
      r("shutoff","shutoff","Fuel shutoff","In · on",
        "Trace the separate fuel shutoff control. Verify the knob is pushed all the way in.",
        "BOTH selects tanks. A closed shutoff still interrupts the supply.",set("In · on","Out · off","In · on")),
      r("flaps","flap","Flaps","Extend",
        "Check the area around both flaps is clear. Extend them so you can see the tracks and attachments outside.",
        "Confirm the surfaces moved, not just the handle. Look for asymmetry or binding.",
        doIt("Check clearance","Extend flaps"),[222,102]),
      testHeat,masterOff,trim,bag,
      r("apport","port","Autopilot static port","Clear if fitted",
        "If fitted, identify the dedicated autopilot static opening using the aircraft diagram. Check for coverings and obstructions.",
        "Inspect visually. A second port is easy to miss. Never insert anything into a static port.",null,[165,126])
    ]),
    r("lights","lights","Lights for night","Working",
      "If planning night flight, verify all lights operate and have a working flashlight. Arrange the powered checks with your instructor, then recheck the switches and master off.",
      "This is a planning reminder from the walk-around notes. Check the actual lights outside, not just the switch labels.",null,[36,76]));
}

const aileron = (side, x) => r(side+"ail","aileron","Aileron","Free & secure",
  "Support the surface the way your instructor demonstrates. Check free travel and inspect the hinges, fasteners and linkage for play or damage.",
  "Stop for binding, unusual play or missing hardware. Do not force a control past resistance.",
  inspect("Move aileron","Smooth travel in both directions. All hinge pins are secured.","Movement catches halfway. A retainer is missing at the outer hinge.",
    "A binding surface or missing retainer is a stop item. Have it evaluated before flight.",false,["Free & secure","Stop & report"]),[x,98]);
const flap = (side,x) => r(side+"flap","flap","Flap","Secure & sound",
  "Look along the skin and inspect the tracks, rollers, hinges and fasteners. Compare the two sides. Don’t use the flap as a handhold.",
  "Flaps are driven by a mechanism. Inspect attachment and condition rather than trying to swing one like an aileron.",
  inspect("Inspect track","Smooth track, rollers seated, fasteners retained.","Cracked bracket beside a roller.",
    "A crack in the support needs evaluation before the airplane flies."),[x,101]);
const tire = side => r(side+"tire","tire","Main tire & brake","Inspect",
  "Inspect inflation, tread, both sidewalls and the contact patch. Look behind the tire for a wet line, damaged disc or worn brake pad.",
  "Use the pressure for this airplane and installation. Cords, deep cuts and leaking brake fluid need evaluation.",
  inspect("Look closer","Even wear. Sidewalls intact, lines dry and inflation checked.","Tread is worn through to fabric on a flat patch.",
    "Visible cord means the tire needs attention. A normal-looking sidewall doesn’t clear a worn tread.",side==="l",["Serviceable","Stop & report"]),[side==="r"?215:145,108]);
const quantity = side => r(side+"level","tank","Fuel quantity","Verify visually",
  "With the airplane level, check the fuel using the approved method for this tank. This flight needs 16 usable gallons on this side. Does the amount agree with the gauge and cover the plan?",
  "On this 172S, fuel at the bottom of the filler tab means 17.5 usable gallons in that tank. The tab gives one reference level. Use a calibrated method to check other levels. Resolve any disagreement and recheck fuel including reserves.",
  inspect("Check tank","Visual check 18 usable gal. Gauge about 18 gal. Plan calls for 16 gal on this side.",
    "Visual check 12 usable gal. Gauge about 18 gal. Plan calls for 16 gal on this side.",
    "The quantity is short and the two observations disagree. Resolve both before departure.",false,["Enough & agrees","Recheck fuel"]),[side==="r"?222:138,80]);
const cap = side => r(side+"cap","cap","Filler cap & vent","Secure & clear",
  "Inspect the seal and vent. Seat and secure the cap, then give it a gentle check for positive engagement.",
  "A loose cap can let fuel escape or admit water. The vent path must stay open.",doIt("Check seal & vent","Secure cap"),[side==="r"?222:138,80]);
const lens = side => r(side+"lens","lights","Light cover",side==="r"?"Clear if fitted":"Clean & intact",
  "Inspect the landing and taxi light cover for cracks, clouding or dirt. Check attachment and condition.",
  "Inspect the lens even if the bulb illuminated during the powered check.",null,[side==="r"?310:50,74]);

// Keep a repeatable first walkthrough for the lesson. Subsequent walks
// change the findings, including one with no discrepancies. Never mutate
// a shared line or change the conditions of an interrupted inspection.
const walks=[
  null, ["oil","lail"], ["papers","stall"], ["tail","llevel"],
  ["rflap","inlet","bottle"], ["load","port"], [],
  ["rtire","drains"], ["pitot","prop"], ["survey","lflap"],
  ["gauges","nosewheel"], ["rlevel"], ["rail","lsump"]
];
export function preflight(glass,example=0){
  const groups=walkAround(glass);
  // An instructor can start on one named finding without advancing or
  // inheriting the student's rotating set of practice problems.
  const issues=typeof example==="string" ? [example] : walks[example%walks.length];
  if(!issues)return groups;
  return groups.map(({title,items})=>group(title,...items.map(row=>
    row.task?.kind==="inspect"?{...row,task:{...row.task,fault:issues.includes(row.id)}}:row
  )));
}

function walkAround(glass){
  const right = [aileron("r",288),flap("r",228)];
  return [
    cabin(glass),
    group("Tail", glass && bag,
      r("gust","lock","Rudder lock","Off if fitted","Check for an external gust lock. If installed, remove and stow it before moving the controls.",
        "A removed cockpit lock does not tell you whether an external lock remains.",doIt("Remove lock"),[180,224]),
      tie("tailtie","Tail tie-down"),
      r("tail","tail","Elevator & rudder","Free & secure",
        "Inspect hinges, hardware and cables. Check each surface through its normal travel without forcing it. Watch for rubbing or loose attachments.",
        "Look for ice, debris and hidden damage in the gaps. A smooth surface can still have a loose hinge.",
        inspect("Check travel","Rudder and elevator move freely. Fasteners are present and secure.","The elevator catches and one hinge has excessive play.",
          "Stop the check at resistance. Never force the surface or assume it will free itself in flight."),[180,204]),
      r("tab","tab","Elevator trim tab","Secure",
        "Find the small tab on the elevator. Look along the hinge and check the connecting hardware is retained. Don’t push on the tab.",
        "A loose trim connection affects control forces in flight.",null,[201,218]),
      r("ant","antenna","Antennas","Secure",
        "Follow each antenna to its base. Look for cracks, looseness, missing fasteners and signs of impact.",
        "A damaged mount can let water in or interrupt communications.",null,[180,167])),
    group("Right trailing edge",...(glass?right.reverse():right)),
    group("Right wing", glass && lens("r"), tie("rtie","Wing tie-down"),tire("r"),
      sump("rsump","Wing sumps",true),quantity("r"),cap("r")),
    group("Nose",
      sump("drains","Fuel drains",false,true),
      r("oil","dipstick","Engine oil","Level & cap",
        "Read the dipstick with the airplane level. Check the oil against the flight planned, then secure the dipstick and filler cap. This is a local flight.",
        "This 172S example requires at least 5 qt to operate and calls for 8 qt for an extended flight. Follow the specific handbook and operator’s servicing instructions.",
        inspect("Read dipstick","6 qt on a local flight. Cap secured. Minimum 5 qt, extended flight 8 qt.","4 qt. Minimum 5 qt, extended flight 8 qt.",
          "This reading is below the operating minimum. Stop for proper servicing and recheck it.",false,["Meets minimum","Below minimum"]),[193,46]),
      r("inlet","nose","Cooling inlets","Clear",
        "Look inside both openings with a light. Check for plugs, rags, nesting material and loose baffles or fasteners.",
        "Blocked cooling air can cause overheating. Keep clear of the propeller throughout the inspection.",
        inspect("Inspect inlets","Both openings clear. Baffles appear secure.","A rag is lodged behind the left opening.","Stop for removal and inspection. Find out why it was there."),[170,35]),
      r("prop","prop","Propeller & spinner","Inspect",
        "Stay clear of the propeller arc. Inspect visible blade edges for nicks or cracks and the spinner for cracks, looseness and missing screws. Don’t turn the propeller.",
        noProp,inspect("Inspect blade","Smooth blade edge, spinner intact and secure.","A deep nick cuts into the leading edge.",
          "A nick can concentrate stress. Have it evaluated by qualified maintenance before flight."),[180,24]),
      r("filter","filter","Air filter","Unobstructed",
        "Examine the intake and filter for debris, dirt buildup, damage or a cover left in place.",
        "An obstruction can restrict induction air and reduce engine power.",null,[185,36]),
      r("nosewheel","strut","Nose strut & tire","Inspect",
        "Inspect the exposed strut for normal extension and leaks. Check the fork, tire, inflation and tread. Make sure the tow bar is off.",
        "Use the installed gear’s servicing data. A leaking strut or damaged tire may not support the nose on landing.",
        inspect("Inspect gear","Normal extension, dry strut, tire intact, tow bar removed.","The strut is nearly collapsed and wet with fluid.","A collapsed or leaking strut needs evaluation."),[180,52]),
      r("port","port","Left static port","Clear",
        "Find the small opening on the left fuselage. Look for tape, paint, insects and dirt. Never poke or blow into it.",
        "A blocked port can affect the altimeter, vertical speed indicator and airspeed indicator.",
        inspect("Examine port","A clean opening in the center of the plate.","Clear tape is stretched across the opening.","The static system cannot sense outside pressure through tape.",false,["Port clear","Blocked"]),[166,52])),
    group("Left wing",quantity("l"),cap("l"),sump("lsump","Wing sumps",false),tire("l")),
    group("Left leading edge",
      r("vent","vent","Fuel tank vent","Clear",
        "Find the vent tube under the left wing near the strut. Look for obstructions, damage or a cover.",
        "Fuel leaving the tank needs replacement air. A blocked vent can restrict fuel flow.",null,[81,75]),
      r("stall","stall","Stall warning","Clear & test",
        "Check the opening for blockage. Using the POH method with your instructor, place a clean cloth over the opening and apply suction. Listen for the horn.",
        "An open slot alone doesn’t prove the horn works. A missing warning needs investigation.",
        inspect("Test warning","The horn sounds during the test.","The slot looks clear, but there is no horn.",
          "A clear slot is only a visual check. Report the failed functional test.",false,["Horn sounds","No warning"]),[104,74]),
      tie("ltie","Wing tie-down"),lens("l")),
    group("Left trailing edge",aileron("l",72),flap("l",132),
      r("final","plane","Final look","Area clear",
        "Step back. Scan for leaks, covers, chocks, ropes, tools and people. Account for all equipment. Check for frost, ice or damage on every surface.",
        "Use the aircraft checklist again after an interruption. Keep the airplane secured and resolve discrepancies with your instructor before starting."))
  ];
}
