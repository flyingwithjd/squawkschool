// Ground discussion scenarios. Section 3 for each of the two named examples.
// Immediate actions follow the bold items in these particular editions.
// Different outcomes have different lists and saved checkmarks.
import { row as r, group, doIt, set, toggle, selector, switchOff, beltCheck, flapsLimit } from "./items.js?v=0307e35d86";

const lesson=(page,intro,groups,debrief,follow)=>({page,intro,groups,debrief,follow});
const immediate=(...lines)=>group("Immediate actions",...lines);
const number=(value,...others)=>set(String(value),...[value,...others].sort((a,b)=>a-b).map(String));
const cutoff=r("cut","mixture","Mixture","Idle cutoff","Identify the red control and pull it fully out to cutoff.",
  "Cutoff stops metered fuel to the engine. It is separate from the tank selector and fuel shutoff.",set("Cutoff","Cutoff","Rich"));
const shut=r("shut","shutoff","Fuel shutoff","Out · off","Identify the red shutoff valve and pull it fully out.",
  "The tank selector alone does not close this supply line.",set("Out · off","In · on","Out · off"));
const ignition=g=>r("key","key",g?"Magnetos":"Ignition","Off","Verify OFF at the key switch.",
  "The master does not switch off the magnetos. Keep clear of the propeller even after shutdown.",set("Off","Off","Both"));
const standby=switchOff("standby","Standby battery","Select OFF on the standby battery switch.",
  "The standby battery can keep essential equipment energized independently of the master.");
const master=(assured=false)=>r("master","master","Master",assured?"Off once assured":"Off",
  (assured?"Once landing is assured, switch":"Switch")+" both the alternator and battery sides off.",
  "Identify what will lose power. Flap operation and most radios depend on the electrical system.",toggle(false));
const pumpOff=switchOff("pump","Electric fuel pump","Check the electric fuel pump is switched off.",
  "Stopping the pump is a separate step from closing the fuel supply.");
const securePeople=[
  r("upright","seat","Seat backs","Upright","Check seats are fully upright in accordance with the handbook. Include the passengers.",
    "Brief passengers early enough to secure the cabin without distracting from flying."),
  r("restraints","seat","Seats & restraints","Secure",beltCheck,
    "A locked seat and properly fitted restraint help keep each occupant in position.",doIt("Lock seats","Check belts & harnesses"))
];
const door=r("open","door","Cabin doors","Unlatch",
  "Brief the occupants. Release the cabin door latches before touchdown as specified for this emergency.",
  "A distorted cabin can jam a latch. Know the escape path before touchdown.",doIt("Identify exits","Unlatch"));
const stop=r("stop","pedals","Wheel brakes","Heavy braking",
  "After touchdown, brake firmly with the tops of the pedals while keeping control.",
  "The available stopping distance and surface condition matter. Keep the airplane straight.",doIt("Use toe brakes"));
const attitude=r("attitude","landing","Touchdown","Slightly tail low",
  "Maintain control through touchdown in a slightly nose-up attitude, touching the main wheels first.",
  "Keep looking ahead and be prepared for an uneven surface.",doIt("Set touchdown attitude"));
const landingSpeed=(g,extended)=>r("speed","speed","Airspeed",extended?"65 KIAS":"70 KIAS",
  "Lower the nose promptly to maintain control. In this exercise the flaps are "+(extended?"at 10°.":"up.")+" The reference is 70 KIAS clean or 65 KIAS "+(g?"with 10° through full flaps.":"with flaps down."),
  "Choose by actual flap position. Avoid trying to stretch a glide by raising the nose.",number(extended?65:70,extended?70:65,80));
const forcedFlaps=(g,initial)=>r("configuration","flaplever","Flaps","As required",
  "Select the flap position needed to reach the intended touchdown area."+(g||!initial?" This edition recommends full flaps.":"")+" Check the airspeed for the new configuration.",
  flapsLimit+" The extra drag can put the field out of reach if introduced too early.");
function roll(g){
  return lesson(g?86:56,"The engine loses power while you are still on the runway. Keep control and stop the takeoff.",[
    immediate(r("idle","throttle","Throttle","Idle","Close the throttle and maintain direction. Rehearse the stop, not an attempt to get airborne.",
      "Even partial thrust lengthens the roll.",set("Idle","Idle","Full")),
      r("brakes","pedals","Wheel brakes","Apply","Use both toe brakes. Keep the airplane straight and watch the runway remaining.",
        "The parking brake is not the braking control for the roll.",doIt("Apply toe brakes"))),
    group("Secure during stop",
      r("up","flaplever","Wing flaps","Retract","Identify the flap lever and bring it to UP if flaps are extended.",
        "Less lift puts more load on the wheels.",set("Up","Up","10°","30°")),
      cutoff,ignition(g),g&&standby,master())
  ],"Debrief the stop with your instructor. Where would you expect to stop, and how would you tell the tower?");
}
function after(g,scenario){
  return lesson(g?86:56,"Power is lost just after liftoff. Control airspeed and aim for a reachable area ahead. Do only what altitude and time permit.",[
    immediate({...landingSpeed(g,scenario==="extended"),
      why:"Establish a controlled descent immediately. Look ahead for the best available surface. There may be no time to troubleshoot or turn back."}),
    group("As time permits",cutoff,shut,ignition(g),forcedFlaps(g,true),g&&standby,master(),
      {...door,name:"Cabin door"},
      r("ahead","plane","Landing area","Straight ahead",
        "Maintain control and land ahead, making only the changes necessary to avoid obstacles. Choose the area as soon as power is lost.",
        "A low-altitude turnback costs height. Brief usable areas before takeoff."))
  ],"Point out the areas you would consider off the departure end of your own runway. Discuss the limits of any prebriefed options.");
}

function restart(g,scenario){
  const turning=scenario==="turning";
  return lesson(g?87:57,"An engine failure at altitude with enough time for a restart attempt. No fire is suspected. Keep a landing area within reach.",[
    immediate(r("glide","speed","Best glide","68 KIAS",
      "Establish the handbook glide for this example, trim and pick a reachable landing area. Attempt a restart only if the situation permits.",
      "Plan the approach to the field from the start. Don’t let troubleshooting use up your landing options.",number(68,55,80)),
      r("valve","shutoff","Fuel shutoff","In · on","Check the shutoff knob is fully in so fuel can reach the engine.",
        "A selector on BOTH won’t bypass a closed shutoff.",set("In · on","In · on","Out · off")),
      r("both","selector","Fuel selector","Both","Point to the selector between the seats and verify BOTH.",
        "Make both tanks available while you keep flying toward the chosen landing area.",selector()),
      r("pump","switch","Electric fuel pump","On","Turn on the electric pump. Look for a change in fuel flow and engine response.",
        "The electric pump can supply pressure when the engine-driven pump cannot.",toggle(true)),
      r("mix","mixture","If still stopped","Rich","In this scenario the engine has not restarted. Move the mixture to rich.",
        "Recognize a restart as it happens. Keep monitoring the glide and the field.",set("Rich","Cutoff","Rich"))),
    group(turning?"Prop windmilling":"Prop stopped",
      r("key","key",g?"Magnetos":"Ignition",turning?"Both":"Start",
        turning?"The propeller is turning in the airflow. Verify BOTH. Watch for a restart.":"The propeller has stopped. Use START per the handbook. Advance the throttle slowly from idle and adjust mixture from rich as required for smooth running.",
        "Only the stopped-propeller case calls for the starter in this checklist.",set(turning?"Both":"Start","Both","Start")),
      r("off","switch","Electric fuel pump","Off · watch flow",
        "Check the pump off and watch the fuel flow. If it immediately falls to zero, restore the pump to ON.",
        "An immediate drop to zero suggests the engine-driven pump may have failed.",doIt("Pump off","Flow steady · leave off")),
      r("outcome","plane","Landing plan","Reassess",
        "In this exercise, power does not recover. Commit to the chosen field and the emergency landing checklist. Make the appropriate calls if time permits.",
        "Abandon the restart attempt whenever continuing it would compromise the landing."))
  ],"The restart was unsuccessful. Keep the field in reach and rehearse the landing without power.","efforced");
}
function forced(g){
  return lesson(g?88:57,"A reachable landing area is selected. You are committed to landing without power. Maintain control and complete what time allows.",[
    group("Cabin & approach",...securePeople,
      {...landingSpeed(g,false),how:"You are established toward the field with flaps up. Reference 70 KIAS clean or 65 KIAS "+(g?"from 10° to full.":"with flaps down.")+" Recheck the speed after any flap change."}),
    group("Secure the airplane",cutoff,shut,ignition(g),forcedFlaps(g,false),g&&standby,master(true)),
    group("Landing",door,attitude,stop)
  ],"Describe when the landing was assured. Identify the last point at which power was needed to move the flaps.");
}
function precaution(g){
  return lesson(g?88:58,"The engine still runs. The situation calls for a precautionary landing. Discuss the choice of field with your instructor.",[
    group("Inspect the site",...securePeople,
      r("speed","speed","Inspection pass","65 KIAS","Set up the inspection pass at the handbook speed.","Preserve a safe path away from obstacles.",number(65,50,80)),
      r("pass","flaplever","Flaps","20°","Configure for the inspection pass and recheck airspeed.",flapsLimit,set("20°","Up","20°","30°")),
      r("field","plane","Field","Fly over",
        "Look for wires, slope, wind, surface, animals and hidden obstructions."+(g?"":" Retract flaps after reaching a safe altitude and airspeed."),
        "Identify your approach path and touchdown area. Consider the option of another site.")),
    group("Final",
      !g&&r("loads","switch","Avionics & loads","Off","Turn the avionics master and electrical equipment off as specified in this edition.",
        "This step differs from the G1000 example. Keep the master available for the flap setting.",doIt("Avionics off","Electrical loads off")),
      r("full","flaplever","Flaps on final","Full","On final, confirm the speed and select full flaps.",flapsLimit,set("30°","10°","20°","30°")),
      r("final","speed","Final approach","65 KIAS","Check 65 KIAS on final and maintain a controlled path to the intended area.",
        "Continue to check airspeed after configuring.",number(65,50,80)),g&&standby,master(g)),
    group("Landing",door,attitude,g&&cutoff,ignition(g),stop)
  ],"Compare the timing of shutdown here with a landing after a total power loss.");
}

function ditch(g,scenario){
  const powered=scenario==="powered";
  return lesson(g?89:58,"An emergency water landing is unavoidable. Discuss the aircraft’s survival equipment, exit plan and water conditions in advance with an instructor.",[
    group("Distress call & cabin",
      r("call","radio","Distress call","Mayday · 7700",
        "Rehearse the handbook’s distress call on 121.5 MHz. Include aircraft identity, location and intentions. Identify the emergency transponder code. Do not transmit in practice.",
        "Make the call aloud in the classroom. In an actual emergency follow applicable radio and transponder procedures.",doIt("Say the call aloud","Identify 7700")),
      r("heavy","plane","Heavy baggage","Secure if possible",
        "Identify heavy loose items. Discuss the handbook’s options to secure or remove them if feasible.",
        "Loose items could injure occupants or block an exit."),...securePeople),
    group(powered?"With power":"Without power",
      powered?r("flaps","flaplever","Wing flaps","20° to full","With power available, select a setting within the stated range. Use 20° in this exercise.",
        "The power-off approach uses different configurations.",set("20°","Up","10°","20°")):
        r("glide","speed","Glide approach","70 or 65 KIAS","Without power, use 70 KIAS clean or 65 KIAS with 10° flaps. Flaps are up in this example.",
          "The powered descent target doesn’t apply to this case.",number(70,55,65)),
      powered&&r("speed","speed","Powered descent","55 KIAS",
        "Use power to establish a 300 ft/min descent at 55 KIAS. Keep checking attitude, speed and descent rate.",
        "Discuss how water surface texture can mislead your sense of height.",number(55,65,70)),
      r("swell","water","Wind & swells","Brief direction",
        "In high wind and heavy seas, plan into wind. In light wind with heavy swells, plan parallel to them. This example has light wind and large swells.",
        "Identify the swell lines separately from the wind. Read the exact conditions in the handbook.",set("Along swells","Into wind","Along swells")),
      door,r("level","water","Touchdown","Level attitude",
        "Maintain the established descent rate into a level-attitude water contact. Review cushioning the face with a folded coat at contact.",
        "Use a specific briefing so passengers understand the brace position and their exits.",doIt("Brief contact attitude","Brief face protection"))),
    group("Exit",
      r("elt","switch","ELT","Activate","Locate the emergency locator transmitter control and identify its activation position. Only simulate it here.",
        "The exact control depends on the installed unit.",doIt("Point to ELT control")),
      r("exit","door","Evacuation","Through doors",
        "Rehearse leaving through the cabin doors. Review the handbook’s window and pressure-equalization provision if a door cannot be opened.",
        "Know the exits and releases before you need them. Practice with qualified survival instructors."),
      r("vest","water","Life vests & raft","Inflate outside",
        "Get clear of the airplane before inflating vests and the raft. Account for everyone.",
        "An inflated vest can prevent escape from the cabin.",set("Clear of airplane","Inside cabin","Clear of airplane")))
  ],"Have each occupant describe their exit and when to inflate flotation equipment.");
}

const extinguisher=r("extinguisher","bottle","Extinguisher","Activate if available",
  "Locate the installed extinguisher and rehearse its use against the source with an instructor. Do not discharge it for practice.",
  "Review the agent’s limitations. In a cabin or electrical fire, confirm the fire is out before ventilating.",doIt("Locate extinguisher","Talk through use"));
const damage=r("damage","nose","Fire damage","Inspection required",
  "Have the airplane inspected. Any damaged components or wiring need repair or replacement before another flight.",
  "Even a short-lived fire can damage hidden hoses, seals or wires.");
function startFire(g,scenario){
  const cranking=r("start","key",g?"Magnetos":"Ignition","Start",
    "In this simulated start fire, keep cranking to try to start the engine. Check whether it catches.",
    "The engine may draw the fire and excess fuel into the induction system. The next steps depend on the outcome.",set("Start","Off","Both","Start"));
  const intro="A fire appears during cranking on the ground. Rehearse only the selected outcome. Know the local emergency response and exits.";
  if(scenario==="catches")return lesson(g?90:59,intro,[
    immediate(cranking),
    group("Engine starts",
      r("power","rpm","Power","1,800 RPM","The engine caught. The handbook calls for 1,800 RPM for a few minutes.",
        "This step belongs only to the branch where the engine has started.",set("1,800","1,000","1,800","2,400")),
      r("shutdown","mixture","Engine","Shut down","Review the shutdown procedure with the instructor. Do not continue with a departure.",
        "Switching scenarios above opens the separate procedure for an unsuccessful start."),damage)
  ],"Explain why a successful start after a fire does not clear the airplane for flight.");
  const failed=[
    r("open","throttle","Throttle","Full","The engine has not caught. Push the throttle fully in.",
      "Follow the failed-start fire sequence. It differs from a normal start.",set("Full","Idle","Full")),cutoff,
    r("continue","key","Starter","Keep cranking","Continue cranking as directed for this fire emergency.",
      "This is the failed-start branch. Point to the control in the illustration only.",doIt("Continue cranking")),shut,pumpOff
  ];
  return lesson(g?90:59,intro,[
    immediate(cranking),
    group("No start · immediate",...failed,...(g?[ignition(g),standby,master()]:[])),
    group("Secure & leave",
      ...(!g?[extinguisher,master(),ignition(g)]:[
        r("secure","key","Engine","Secure","Verify the engine is secured in accordance with this procedure.",
          "Confirm the switches and fuel controls instead of assuming the starter stopped the hazard.")]),
      r("release","brake","Parking brake","Release","Brief the parking brake release in this ground-fire sequence.",
        "Consider the ramp, slope and nearby people with your instructor.",doIt("Release brake")),
      g&&r("obtain","bottle","Extinguisher","Obtain","Identify the extinguisher. If none is installed, call on ground personnel to obtain one.",
        "Know where the ramp units are before engine start."),
      r("evac","door","Occupants","Evacuate","Rehearse evacuation away from the fire and propeller, accounting for everyone and summoning emergency help.",
        "Brief the exits before starting the engine."),
      r("fire","bottle","Fire response","Extinguish",
        "Review the POH fire response, available equipment and limits of safe use. Keep people clear of danger.",
        "Use training equipment with a qualified instructor. Never put occupants at risk for the airplane."),damage)
  ],"Review the alternate outcome with your instructor. What would change if the engine started?");
}

function engineFire(g){
  return lesson(g?91:59,"Engine fire in flight. Fly the airplane and identify a landing area. Do not attempt to restart the engine.",[
    immediate(cutoff,shut,pumpOff,master()),
    group("Airflow & descent",
      g&&r("vents","air","Cabin vents","Open as needed",
        "Use the cabin vents as needed in this engine-fire case. Identify the separate cabin heat and air knobs.",
        "The ventilation instructions differ for an electrical or cabin fire."),
      r("heat","air","Cabin heat & air","Off",
        (g?"Push both CABIN HT and CABIN AIR controls fully in.":"Close cabin heat and air, except for the overhead vents.")+" Avoid drafts.",
        "Make sure you can distinguish the engine-fire controls from the overhead vents.",doIt("Heat off","Cabin air off")),
      r("speed","speed","Airspeed","100 KIAS",
        "Set up at 100 KIAS. If flames persist, review the handbook’s increase in glide speed to suppress combustion, always within airspeed limitations.",
        "The normal restart glide is a different situation. Even if the fire appears out, continue to a landing without power.",number(100,68,85)),
      r("forced","plane","Landing","Without power",
        "Commit to the emergency landing without engine power. Keep the landing area in reach. Account for equipment already shut off.",
        "Do not reapply power to complete a routine item. Review how the loss of electrical power affects flap use."))
  ],"Carry the shutdown state into the forced landing discussion. Do not try a restart.","efforced");
}

function restore(g){
  const breakers=r("breakers","breakers","Circuit breakers","Look · no reset",
    "Only after confirming the fire is completely out and power is essential, inspect for an open circuit. Do not reset a breaker.",
    "A tripped breaker may be isolating the fault.",doIt("Look for open circuits"));
  const power=r("restore","master","Master","On",
    "Only if the fire is completely out and power is essential, restore the master as directed. Watch for a recurrence.",
    "Never treat power restoration as a routine step after a fire.",toggle(true));
  return group("Only if power essential",...(g?[breakers,power,
    r("arm","switch","Standby battery","Arm","Select ARM under this conditional restoration procedure.",
      "This is specific to the NAV III power system.",doIt("Select ARM")),
    r("buses","switch","Avionics","Bus 1, then 2","Restore BUS 1, followed by BUS 2. Monitor for further trouble.",
      "The avionics buses have separate switches on this panel.",doIt("Bus 1 on","Bus 2 on"))]:
    [power,breakers,
      switchOff("radios","Radio switches","Check individual radios off before restoring the avionics master.","Avoid bringing every load back at once."),
      r("restav","switch","Avionics master","On","With radio switches off and the stated conditions met, turn on the avionics master.",
        "The radio switches are separate from the avionics master.",toggle(true)),
      r("one","switch","Required equipment","One at a time",
        "Restore radio and electrical switches individually, pausing between them to locate the fault.",
        "A delay lets you identify signs of a short before adding another load.")]));
}

function insideFire(g,electrical,scenario){
  const needed=electrical && scenario==="needed";
  return lesson(g?(electrical?91:92):60,
    "This exercise assumes the fire is put out before any ventilation."+(needed?" Electrical power is essential to reach the nearest suitable landing area.":" Power remains off."),[
    immediate(g&&standby,master(),
      r("vents","air","Vents"+(g?"":" & heat"),"Close",
        g?"Close cabin vents to avoid drafts.":"Close vents, cabin air and cabin heat to limit drafts.",
        "Outside air can feed the fire.",doIt(...(g?["Close vents"]:["Close vents","Close air & heat"]))),
      g&&r("heat","air","Cabin heat & air","Off","Push both controls fully in to prevent drafts.",
        "Check the two knobs in addition to the vents.",doIt("Close heat & air")),extinguisher),
    ...(electrical?[group("Isolate equipment",
      r("av","switch",g?"Avionics buses":"Avionics master","Off",
        g?"Switch off both avionics buses.":"Turn the avionics master off.",
        "Isolate the electrical loads before considering restoring any power.",g?doIt("Bus 1 off","Bus 2 off"):toggle(false)),
      r("switches","switch","Other switches","Except ignition",
        "Turn off the remaining switches except the "+(g?"magnetos.":"ignition.")+" Keep flying.",
        "The ignition is independent of the airplane’s main electrical supply."))]:[]),
    group("Only after fire is out",
      r("ventilate","air","Ventilation","Confirm fire out",
        "Only when certain the fire is completely extinguished, open the cabin vents."+(g?" Then pull CABIN HT and CABIN AIR fully out.":" Open the cabin air and heat as well."),
        "Ventilating before the fire is out can make it worse.",doIt("Confirm fire is out","Open vents","Open air & heat"))),
    ...(needed?[restore(g)]:[]),
    group("Landing",
      r("land","plane","Land",electrical?"Nearest suitable":"As soon as possible",
        electrical?"Prioritize landing at the nearest suitable airport or landing area. Restore electricity only if the fire is completely out and power is necessary.":"Land as soon as possible and have the airplane inspected for damage.",
        "A hidden fire may recur after the smoke disappears."))
  ],"Explain when it was safe to ventilate. Which electrical loads stayed off in this scenario?");
}
function wingFire(g){
  return lesson(g?93:61,"Fire is visible at a wing. Identify the wing electrical loads and a landing area while maintaining control.",[
    immediate(r("lights","switch","Landing & taxi lights","Off","Turn off both light circuits.",
      "Identify the two switches separately.",doIt("Landing light off","Taxi light off")),
      switchOff("nav","Position lights","Turn off the navigation lights.","These lights have wiring out to the tips."),
      switchOff("strobe","Strobes","Switch the strobes off.","The strobes are a separate circuit."),
      switchOff("heat","Pitot heat","Switch off the probe heater.","Include the heated probe on the left wing.")),
    group("Approach",
      r("slip","plane","Flame direction","Sideslip",
        "Discuss the sideslip used to carry flames away from the fuel tank and cabin with your instructor.",
        "Identify the affected side first. Maintain control while setting up to land."),
      r("land","flaplever","Landing","As soon as possible",
        "Land as soon as possible. Limit flap use to what is required for final approach and touchdown.",
        "Review the effect of fire on wing structure and systems."))
  ],"Point out the wing circuits, including the one that is easy to overlook on the left wing.");
}

function icing(g){
  return lesson(g?94:61,"An inadvertent icing encounter. This Skyhawk is not approved for flight into known icing. Rehearse the exit, not continued flight in ice.",[
    immediate(r("heat","switch","Pitot heat","On","Identify and switch on the pitot heater.",
      "Pitot heat only protects the probe. It cannot keep the airframe free of ice.",toggle(true)),
      r("exit","plane","Exit icing","Turn or change altitude",
        "Turn back or change altitude to reach conditions less conducive to ice. Consider terrain and advise ATC.",
        "Choose an exit you can actually fly. Don’t assume the airplane will still climb normally."),
      r("defrost","air","Windshield","Maximum defrost",
        "Pull cabin heat fully out. Open the defroster outlets and adjust cabin air for maximum heat and airflow to the windshield.",
        "Verify where the air goes. Simply heating the cabin may not restore forward visibility.",doIt("Heat full","Open defrosters","Adjust air"))),
    group("Engine & landing plan",
      r("rpm","throttle","Engine RPM","Monitor",
        "Watch for a loss of power from induction icing. "+(g?"Adjust throttle to hold engine speed and mixture for any power change.":"Adjust throttle and mixture for maximum RPM. Ice may require a throttle change in either direction."),
        "A falling tachometer reading can be a sign of a blocked induction path."),
      r("nearest","plane","Landing site","Nearest airport",
        "Plan to land at the nearest airport. With very rapid accumulation, select a suitable off-airport landing area.",
        "Delaying the landing can leave less control and less power."),
      r("margin","aileron","Ice buildup","Expect less margin",
        "With ¼ inch or more on the leading edges, anticipate a much higher stall speed and a longer landing roll."+(g?" Expect higher power and approach speed requirements too.":""),
        "Even smaller amounts deserve attention. The quoted thickness is not a safe allowance."),
      r("up","flaplever","Flaps","Keep up","Leave the flaps retracted for this encounter.",
        "Changing the wing wake can reduce elevator effectiveness with severe ice on the tail.",set("Up","Up","10°","30°"))),
    group("Approach",
      r("view","door","Visibility","Restore a view",
        "Review opening the left window and clearing part of the windshield if practical. Discuss a forward slip if necessary for visibility.",
        "Keep control first. Ice can affect handling near the ground."),
      r("speed","speed","Approach","65–75 KIAS","Review the handbook range with your instructor. The actual target depends on the ice accumulation.",
        "Climb performance can be badly reduced. "+(g?"This handbook cautions against relying on a missed approach.":"Prepare for a longer landing roll.")),
      r("level","plane","Touchdown","Level attitude","Rehearse a level-attitude landing and maintaining control through rollout.",
        "The tail may have limited effectiveness. Avoid assuming normal landing performance."))
  ],"Name the earliest safe exit from the conditions. Which visual and instrument cues would tell you they were getting worse?");
}

function staticSource(g){
  return lesson(g?95:62,"Several pressure instruments disagree with the flight path. This scenario assumes a blocked static source.",[
    immediate(r("static","static","Alternate static","Pull on",
      "Locate the alternate static air valve and pull it fully on. Cross-check the change against attitude and power.",
      "With cabin air supplying static pressure, the instruments can read differently.",set("On","Off","On"))),
    group("Alternate source",
      g&&r("air","air","Cabin vents","Closed","Close the vents for the cabin pressure conditions in this example.",
        "The selected source now uses cabin air.",doIt("Close vents")),
      g&&r("heat","air","Cabin heat & air","On","Pull both knobs fully out in this G1000 edition.",
        "Match the configuration associated with the correction table.",doIt("Heat on","Air on")),
      r("calibration","altimeter","Airspeed calibration","Use §5",
        "Find the alternate static airspeed chart in Section 5"+(g?", Figure 5-1, sheet 2":"")+". Match the configuration and read across from indicated speed.",
        "Don’t use a single fixed correction for every configuration. A blocked pitot is a different failure."))
  ],"With an instructor, compare an indicated airspeed on the normal and alternate static charts.");
}
function flat(g,nose){
  return lesson(g?96:62,nose?"A flat nose tire has been reported. Brief the touchdown and stopping plan.":"The left main tire is flat. Brief the good wheel, the direction of drift and the stopping plan.",[
    group("Approach",
      r("approach","plane","Approach","Normal","Brief a normal approach. Tell the appropriate people about the tire and discuss runway choice and assistance.",
        "Plan where to stop. Don’t assume you can taxi normally after landing."),
      nose?r("flaps","flaplever","Flaps","As required",flapsLimit,
        "Choose the configuration called for by the situation and your instructor."):
        r("flaps","flaplever","Flaps","Full","Check airspeed and select full flaps for this flat-main procedure.",flapsLimit,set("30°","Up","10°","30°"))),
    group("Touchdown & rollout",
      ...(nose?[r("mains","landing","Mains first","Keep nose up",
        "Settle on the main wheels and use elevator to hold the nosewheel clear for as long as possible.",
        "Delay loading the damaged tire while keeping the airplane controlled.",doIt("Touch down on mains","Hold nose off")),
        r("elevator","yoke","As nose touches","Full up elevator",
          "Once the nosewheel touches, maintain full up elevator as the airplane slows to a stop.",
          "Back pressure helps unload the damaged tire as long as the elevator is effective.",doIt("Hold full back"))]:
        [r("good","tire","First wheel down","Good main",
          "Use ailerons to land on the good tire and hold the airplane off the flat as long as possible. The left main is flat here.",
          "Identify the good side before touchdown. Keep using the controls through the rollout.",set("Right","Left","Right")),
        r("control","pedals","Direction","Good brake as needed",
          "Maintain directional control. Use the brake on the good wheel as required.",
          "Drag on the flat side can pull the airplane toward that side.",doIt("Identify good side"))]))
  ],"Explain which control unloads the damaged wheel and how that changes as you slow down.");
}

const altOff=id=>r(id,"alt","Alternator side","Off",
  "Isolate only the ALT side of the master. Leave the battery side on.",
  "Distinguish the two halves by their labels. You are now managing limited battery power.",set("ALT only","ALT only","Both off"));
const endFlight=g=>r("end","plane","Land","As soon as practical",
  "Plan to land as soon as practical. Monitor the remaining supply."+(g?" Avoid moving the flaps until you know you can land.":""),
  g?"The flap motor draws substantial current. Review what will still work on each bus.":"Electrical endurance is limited. Consider which equipment is required for the conditions.");
function conserve(g){
  if(!g)return group("Preserve battery",
    switchOff("loads","Nonessential loads","Turn off nonessential radio and electrical loads. Keep the equipment you need to fly safely.",
      "This handbook warns of magnetic compass deviations of up to 25° with ALT off."),endFlight(g));
  return group("Reduce load immediately",
    switchOff("bus1","Avionics bus 1","Switch off BUS 1 in this NAV III load reduction sequence.","BUS 2 has a separate step and an important exception."),
    switchOff("heat","Pitot heat","Switch off pitot heat in this electrical emergency scenario.","This example is in clear air. Review adverse-weather priorities with your instructor."),
    r("lights","switch","Lighting","Reduce load",
      "Switch off beacon, landing, taxi, navigation and strobe lights. Use the landing light as required for landing.",
      "Compare this list with the equipment installed in the airplane.",doIt("Beacon off","Landing & taxi off","Nav & strobes off")),
    switchOff("power","Cabin 12 V","Switch off cabin power if fitted.","Shed accessory loads early."),
    r("com","radio","COM 1 & NAV 1","Tune & select",
      "Tune COM 1 and NAV 1 to the active frequencies. Select COM 1 MIC and NAV 1 on the audio panel before turning off BUS 2.",
      "Leaving COM 2 MIC or NAV 2 selected can prevent tuning the radios after the bus is off.",doIt("Tune COM 1 & NAV 1","Select COM 1 MIC & NAV 1")),
    r("bus2","switch","Avionics bus 2","Off in clear air",
      "This example is in clear air with COM 1 MIC and NAV 1 selected. Switch off BUS 2 here. Keep BUS 2 on in clouds.",
      "With BUS 2 off you lose the autopilot, audio panel, second radios, transponder and MFD.",toggle(false)),
    endFlight(g));
}
function excessive(g){
  return lesson(g?97:63,g?"In clear air, HIGH VOLTS appears or M BATT exceeds 40 amps.":"The ammeter is at full-scale charge in flight.",[
    group("Excessive charge",{...altOff("alt"),how:(g?"HIGH VOLTS or more than 40 A on M BATT. ":"Full-scale charging. ")+"Switch off only ALT. Keep BAT on."+
      (g?" Reduce load immediately.":" Watch for compass error up to 25°.")}),
    conserve(g)
  ],"Compare turning off the alternator with turning off the entire master. Which equipment still works?");
}
function lowVolts(g,scenario){
  if(scenario==="taxi")return lesson(g?99:63,"A low voltage warning appears while taxiing at low RPM. This is a different case from a persistent warning in flight.",[
    group("Below 1,000 RPM",
      r("throttle","rpm","Engine speed",g?"1,000 RPM":"Check at higher RPM",
        "Secure the airplane in a safe place. "+(g?"Set 1,000 RPM.":"Check if the indication clears at increased RPM with the taxi load."),
        "The alternator may not cover all electrical loads at idle. A temporary indication here does not call for cycling the master.",
        g?set("1,000","600","1,000","1,800"):doIt("Check at higher RPM")),
      r("result","alerts","Low voltage","Check it clears",
        "Verify the light goes out. If it stays on, stop the departure and have the electrical system inspected by authorized maintenance before flight.",
        "Don’t treat a persistent warning as normal taxi behavior.",doIt("Verify warning out")))
  ],"Switch to the in-flight example to study a persistent electrical fault.");
  return lesson(g?99:63,"Low voltage at higher RPM in flight. This exercise assumes clear air and a warning that persists or returns.",[
    group("In-flight warning",
      g?altOff("first"):switchOff("av","Avionics master","The low voltage light is on with discharge in flight. Turn off the avionics master.","Isolate the avionics before the prescribed master cycle."),
      r("field","breakers","ALT FIELD breaker","Check in","Find the alternator field breaker and check it is in. In this exercise the breaker is already in.",
        "A verification is not permission for repeated resets. Use the aircraft procedure and your instructor’s guidance."),
      !g&&master(),
      r("on","master","Master","On","Verify both ALT and BAT on in this step.",
        "Watch the system response. This is not a repeated cycle.",toggle(true)),
      r("check","power","Charging","Check warning",
        g?"Check LOW VOLTS is out, M BUS is at least 27.5 V and M BATT is charging. Here the warning persists.":"Verify the low voltage light goes out. It clears initially in this exercise.",
        "Know what would indicate a recovery. Watch for a persistent or recurring warning.",doIt("Check voltage & charge")),
      !g&&r("avon","switch","Avionics master","On","After the check, restore the avionics master and monitor the warning.",
        "In this scenario the warning returns.",toggle(true))),
    group(g?"Warning persists":"Warning returns",altOff("alt")),
    conserve(g)
  ],"Explain why the low-RPM taxi indication has a separate procedure.");
}

export function emergency(id,g=false,scenario){
  const build={efroll:roll,efafter:after,efrestart:restart,efforced:forced,precaution,ditching:ditch,
    startfire:startFire,efire:engineFire,elfire:(g,s)=>insideFire(g,true,s),cabinfire:g=>insideFire(g,false),
    wingfire:wingFire,ice:icing,static:staticSource,flatmain:g=>flat(g,false),flatnose:g=>flat(g,true),
    highcharge:excessive,lowvolts:lowVolts};
  return build[id](g,scenario);
}
