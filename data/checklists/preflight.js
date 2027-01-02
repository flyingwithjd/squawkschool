// Original walk-through of two distinct 172S examples. See the referenced
// §4 Fig 4-1, §§7–8 (fuel drains), AFH 2 and the aircraft records lesson.
// "at" is a locator on the shared 360 × 252 Skyhawk plan, not a dimension.
// Match the visible probe on the left wing in both the cover and heat checks.
import { row as r, group, doIt, set, toggle, inspect, selector, sump, tie, noProp } from "./items.js?v=026efb1c50";

const pitotAt = [109,79];
const brake = r("brake","brake","Parking brake","Set",
  "Hold both toe brakes. Pull the parking brake handle aft and turn it 90° down. Verify the airplane stays put.",
  "These checks assume cool, dry brakes. If brakes are overheated or moisture could freeze them, use the parking precautions in Section 8.",
  set("Set","Released","Set"));
const fuel = glass => r("gauges","gauges","Fuel indications","Read both",
  "Read left and right fuel quantity. Check for low-fuel warnings. Keep the readings to compare with the fuel you see in each tank.",
  glass ? "The sensor on this G1000 example stops measuring at about 24 gallons per tank. A full tank holds 26.5 usable gallons. A pointer at the end of the green band can’t tell you which you have." :
    "A low-fuel light can also signal a transmitter fault. A needle below zero in the OFF position is a clue. Check both tanks visually and resolve any disagreement.",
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
  "The probe can burn skin. Keep clear of the hot element. Switch it off as soon as you confirm heating. Investigate a failed test.",
  doIt("Heat on","Confirm warming","Heat off"), pitotAt);
const masterOff = r("dark","master","Master","Off",
  "Turn both halves off. Check the panel goes dark as expected.",
  "Leaving the master on during the exterior inspection can drain the battery.", toggle(false));
const trim = r("trim","trim","Elevator trim","Takeoff",
  "Move the trim wheel until the pointer aligns with the takeoff mark. Read the indicator to verify the setting.",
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
      "Step back and compare the wingtips, tires and strut. Scan the ground for leaks. Check the airplane sits in its normal ground attitude for fuel sampling. Stay clear of the propeller.",
      "On a slope, water can collect away from a drain. Ask where the airplane has been. After maintenance, long storage or a rough runway, give the exterior a closer inspection.",
      inspect("Inspect the ramp","The airplane sits level. The area under the engine and both wings is dry.",
        "A wet patch is growing below the cowling. There’s a fresh drip above it.",
        "Leave the engine off and report the leak. Have its source and the aircraft’s condition checked before flight.",false,["Continue inspection","Stop & investigate"])),
    r("pitot","pitot","Pitot cover","Off & clear",
      "Find the tube under the left wing just outboard of the strut. Remove its cover. Check both the inlet at the front and the small drain underneath.",
      "A plug, insect nest or forgotten cover can cause a false airspeed indication. Never probe the tube or blow into it.",
      inspect("Remove cover","The inlet and drain are open. No tape or debris.","The inlet is open but the small drain hole is plugged.",
        "Both openings matter. Keep the airplane parked and get help. Don’t put a tool into the opening.",false,["Both clear","Blocked"]),pitotAt),
    r("papers","papers","Aircraft documents","Aboard & current",
      "Match the certificates to the airplane. Find the current approved flight manual and supplements within reach, check the placards and locate the latest weight and balance data.",
      "AROW stands for Airworthiness certificate, Registration, Operating limitations and Weight and balance. The airworthiness certificate must be legible at the cabin or cockpit entrance. A study manual can’t replace this airplane’s approved manual.",
      inspect("Compare records","Airframe N172SQ · Registration N172SQ. The other documents match and are current.",
        "Airframe N172SQ · Registration N127SQ. The other documents match and are current.",
        "The registration numbers don’t match. Resolve the paperwork before flight.",false,["Match","Mismatch"])),
    glass && r("guide","papers","G1000 guide","Within reach",
      "Locate the cockpit reference guide for this installed system where the pilot can reach it.",
      "A different software or equipment version can change the steps on the display."),
    r("load","balance","Weight & balance","Check plot",
      "Use current empty weight and moment. Include people, bags and usable fuel. Check baggage limits and the whole flight. Review a student’s normal-category plot. Only fuel changes. The aft limit is 47.3 inches.",
      "Fuel sits at a 48-inch arm in this 172S, behind the 47.3-inch aft limit. Burning it moves the center of gravity forward when everything else stays put. Subtract the fuel moment from takeoff moment, then divide by landing weight.",
      inspect("Check plot","Takeoff at 2,400 lb and 44.0 inches. After burning 120 lb of fuel, the student plots landing at 2,280 lb and 43.8 inches.",
        "Takeoff at 2,400 lb and 44.0 inches. After burning 120 lb of fuel, the student plots landing at 2,280 lb and 47.8 inches.",
        "That landing point is half an inch too far aft. Subtract 120 × 48 from 2,400 × 44.0, then divide by 2,280. The result is 43.8 inches. Check the whole plot before flying.",false,["Accept plot","Recheck plot"])),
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
    fuel(glass),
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
        "Hold the annunciator test switch and check every lamp. Release it. With the engine stopped, expect low oil pressure and vacuum. Check the voltage indication too.",
        "A dark lamp during the test can hide a later warning. The engine drives the oil and vacuum pumps, so the same lights after start would need attention.",
        doIt("Hold test","All lit · release","Check remaining lights")),
      select,
      r("shutoff","shutoff","Fuel shutoff","In · on",
        "Trace the separate fuel shutoff control. Verify the knob is pushed all the way in.",
        "BOTH selects tanks. A closed shutoff still interrupts the supply.",set("In · on","Out · off","In · on")),
      r("flaps","flap","Flaps","Extend",
        "Check the area around both flaps is clear. Extend them so you can see the tracks and attachments outside.",
        "Check that both surfaces moved together. Look for asymmetry or binding.",
        doIt("Check clearance","Extend flaps"),[222,106]),
      testHeat,masterOff,trim,bag,
      r("apport","port","Autopilot static port","Clear if fitted",
        "If fitted, identify the dedicated autopilot static opening using the aircraft diagram. Check for coverings and obstructions.",
        "Inspect visually. A second port is easy to miss. Never insert anything into a static port.",null,[165,126])
    ]),
    r("lights","lights","Lights for night","Working",
      "Before a night flight, check all lights outside and have a working flashlight."+(glass?" Check each landing and taxi LED if fitted.":"")+" Arrange powered checks with your instructor, then verify switches and master off.",
      "A switch can be on while the bulb is dark. A helper can watch outside from a safe spot clear of the propeller.",null,[38,76]));
}

const aileron = (side, x) => r(side+"ail","aileron","Aileron","Free & secure",
  "Support the surface the way your instructor demonstrates. Check free travel and inspect the hinges, fasteners and linkage for play or damage.",
  "Stop for binding, unusual play or missing hardware. Do not force a control past resistance.",
  inspect("Move aileron","Smooth travel in both directions. All hinge pins are secured.","Movement catches halfway. A hinge retainer is missing.",
    "A binding surface or missing retainer is a stop item. Have it evaluated before flight.",false,["Free & secure","Stop & report"]),[x,98]);
const flap = (side,x) => r(side+"flap","flap","Flap","Secure & sound",
  "Look along the skin and inspect the tracks, rollers, hinges and fasteners. Compare the two sides. Don’t use the flap as a handhold.",
  "The flap rides on tracks. Trying to swing it like an aileron can damage the mechanism.",
  inspect("Inspect track","Smooth track, rollers seated, fasteners retained.","Cracked bracket beside a roller.",
    "A crack in the support needs evaluation before the airplane flies."),[x,106]);
const tire = side => r(side+"tire","tire","Main tire & brake","Inspect",
  "Check inflation, tread and both sidewalls. Inspect the whole tire, including the patch that was against the ramp. Look behind it for brake fluid, disc damage or worn pads.",
  "A flat spot can hide against the ground. Have your instructor show you how to expose it safely. Check the pressure for the installed tire and look for fine cracks in the sidewalls.",
  inspect("Look closer","Even wear. Sidewalls intact, lines dry and inflation checked.","Tread is worn through to fabric on a flat patch.",
    "Exposed cord means the tire needs replacement. Keep the airplane parked and report the damage.",side==="l",["Serviceable","Stop & report"]),[side==="r"?212:148,92]);
const quantity = side => r(side+"level","tank","Fuel quantity","Verify visually",
  "With the airplane level, check this tank using a calibrated method. Compare usable gallons with the gauge and the plan, including reserves. Do both checks pass?",
  "At the bottom of the filler tab, this tank holds 17.5 usable gallons. The tab marks just one level. You need a separate measurement to tell how much fuel is above or below that mark.",
  inspect("Check tank","Visual check 18 usable gal. Gauge about 18 gal. Plan calls for 16 gal on this side.",
    "Visual check 12 usable gal. Gauge about 18 gal. Plan calls for 16 gal on this side.",
    "The tank is 4 gallons short of plan and the gauge reads about 6 gallons high. Resolve both before departure.",false,["Enough & agrees","Recheck fuel"]),[side==="r"?217:143,83]);
const cap = side => r(side+"cap","cap","Filler cap & vent","Secure & clear",
  "Inspect the seal and vent. Seat and secure the cap, then give it a gentle check for positive engagement.",
  "A loose cap can let fuel escape or admit water. The vent path must stay open.",doIt("Check seal & vent","Secure cap"),[side==="r"?217:143,83]);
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
      tie("tailtie","Tail tie-down",[180,218]),
      r("tail","tail","Elevator & rudder","Free & secure",
        "Inspect hinges, stops, hardware and cables. With your instructor, check freedom of movement and security. Watch for rubbing or loose attachments.",
        "The rudder is linked to the nosewheel steering. Never force it against resistance. Look for ice or debris inside control surfaces as well as in the gaps.",
        inspect("Check travel","Rudder and elevator move freely. Fasteners are present and secure.","The rudder catches and one hinge has excessive play.",
          "Stop at resistance and have the linkage and hinge inspected. A control that binds on the ground could bind in flight."),[180,211]),
      r("tab","tab","Elevator trim tab","Secure",
        "Find the small tab on the elevator. Look along the hinge and check the connecting hardware is retained. Don’t push on the tab.",
        "A loose trim connection affects control forces in flight.",null,[192,220]),
      r("ant","antenna","Antennas","Secure",
        "Follow each antenna to its base. Look for cracks, looseness, missing fasteners and signs of impact.",
        "A damaged mount can let water in or interrupt communications.",null,[180,167])),
    group("Right trailing edge",...(glass?right.reverse():right)),
    group("Right wing", glass && lens("r"), tie("rtie","Wing tie-down",[250,89]),tire("r"),
      sump("rsump","Wing sumps",true),quantity("r"),cap("r")),
    group("Nose",
      sump("drains","Fuel drains",false,true),
      r("oil","dipstick","Engine oil","Level & cap",
        "Read the dipstick with the airplane level. This local flight requires at least 5 qt. The handbook calls for 8 qt for an extended flight. Secure the dipstick and filler cap.",
        "The dipstick checks how much oil is in the sump. After start, check for pressure to see whether oil is circulating. Follow the operator’s servicing instructions too.",
        inspect("Read dipstick","6 qt on this local flight. Cap secured.","4 qt on this local flight. Cap secured.",
          "The reading is a quart below the 5 qt operating minimum. Keep the engine off until properly serviced and rechecked.",false,["Meets minimum","Below minimum"]),[189,46]),
      r("inlet","nose","Cooling inlets","Clear",
        "Look inside both openings with a light. Check for plugs, rags, nesting material and loose baffles or fasteners.",
        "Blocked cooling air can cause overheating. Keep clear of the propeller throughout the inspection.",
        inspect("Inspect inlets","Both openings clear. Baffles appear secure.","A rag is lodged inside one inlet.","Stop for removal and inspection. Find out why it was there."),[170,35]),
      r("prop","prop","Propeller & spinner","Inspect",
        "Stay clear of the propeller arc. Inspect visible blade edges for nicks or cracks and the spinner for cracks, looseness and missing screws. Don’t turn the propeller.",
        noProp,inspect("Inspect blade","Smooth blade edge, spinner intact and secure.","A deep nick cuts into the leading edge.",
          "A nick can concentrate stress. Have it evaluated by qualified maintenance before flight."),[180,24]),
      r("filter","filter","Air filter","Unobstructed",
        "Examine the intake and filter for debris, dirt buildup, damage or a cover left in place.",
        "An obstruction can restrict induction air and reduce engine power.",null,[185,36]),
      r("nosewheel","strut","Nose strut & tire","Inspect",
        "Check strut extension, inflation and leaks. Inspect the fork, tire pressure, sidewalls and tread. Verify the tow bar and any nose tie-down are off.",
        "Check the gear’s servicing data. A leaking strut may bottom out on landing. A forgotten tow bar can hit the propeller on start.",
        inspect("Inspect gear","Normal extension, dry strut, tire intact, tow bar removed.","The strut is nearly collapsed and wet with fluid.","A collapsed or leaking strut needs evaluation."),[180,52]),
      r("port","port","Left static port","Clear",
        "Find the small opening on the left fuselage. Look for tape, paint, insects and dirt. Never poke or blow into it.",
        "A blocked port can affect the altimeter, vertical speed indicator and airspeed indicator.",
        inspect("Examine port","A clean opening in the center of the plate.","Clear tape is stretched across the opening.","The static system cannot sense outside pressure through tape.",false,["Port clear","Blocked"]),[166,52])),
    group("Left wing",quantity("l"),cap("l"),sump("lsump","Wing sumps",false),tire("l")),
    group("Left leading edge",
      r("vent","vent","Fuel tank vent","Clear",
        "Find the vent tube just inboard of the left wing strut attachment. Look for ice, insects, damage or a cover.",
        "The two tanks share a vent line. Air has to replace the fuel that leaves. Blocked venting can reduce fuel flow until the engine stops. Check the cap vents too.",null,[118,79]),
      r("stall","stall","Stall warning","Clear & test",
        "Check the opening for blockage. Using the POH method with your instructor, place a clean cloth over the opening and apply suction. Listen for the horn.",
        "An open slot alone doesn’t prove the horn works. A missing warning needs investigation.",
        inspect("Test warning","The horn sounds during the test.","The slot looks clear, but there is no horn.",
          "A clear slot is only a visual check. Report the failed functional test.",false,["Horn sounds","No warning"]),[104,74]),
      tie("ltie","Wing tie-down",[110,89]),lens("l")),
    group("Left trailing edge",aileron("l",72),flap("l",132),
      r("final","plane","Final look","Area clear",
        "Step back. Account for locks, covers, chocks, ropes and tools. Scan for people, leaks and damage. Remove even a trace of frost, ice or snow from wings, tail and controls.",
        "An interruption can leave a cap loose or a cover in place. After an interruption, Go back to the last item you know you completed, or restart the section if you’re unsure. Keep the airplane secured and resolve discrepancies with your instructor before starting."))
  ];
}
