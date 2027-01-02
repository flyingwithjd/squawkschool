// Ground discussion scenarios. Section 3 for each of the two named examples.
// Immediate actions follow the bold items in these particular editions.
// Different outcomes have different lists and saved checkmarks.
import { row as r, group, doIt, set, toggle, selector, switchOff, beltCheck, flapsLimit } from "./items.js?v=c2f8d58401";

const lesson=(page,intro,groups,debrief,follow)=>({page,intro,groups,debrief,follow});
const immediate=(...lines)=>group("Immediate actions",...lines);
const number=(value,...others)=>set(String(value),...[value,...others].sort((a,b)=>a-b).map(String));
const cutoff=r("cut","mixture","Mixture","Idle cutoff","Find the red mixture knob beside the throttle. Press its lock button and pull the knob fully out.",
  "Cutoff stops metered fuel to the engine. It is separate from the tank selector and fuel shutoff.",set("Cutoff","Cutoff","Rich"));
const shut=r("shut","shutoff","Fuel shutoff","Out · off","Find the separate FUEL SHUTOFF on the center pedestal. Pull it fully out.",
  "The selector chooses a tank or BOTH. Only the separate shutoff closes this supply line.",set("Out · off","In · on","Out · off"));
const ignition=g=>r("key","key",g?"Magnetos":"Ignition","Off","Turn the key switch to OFF and verify its position.",
  "The master does not switch off the magnetos. Keep clear of the propeller even after shutdown.",set("Off","Off","Both"));
const standby=r("standby","switch","Standby battery","Off","Select OFF on the STBY BATT switch.",
  "In ARM the standby battery can keep the essential bus powered even with the master off.",set("Off","Off","Arm"));
// The amplified forced-landing procedure on NAV III p. 3-27 includes STBY BATT in the timing caution.
const landingStandby={...standby,response:"Off once assured",
  how:"Wait until landing is assured, then switch STBY BATT off. See the amplified procedure on page 3-27."};
const master=(assured=false)=>r("master","master","Master",assured?"Off once assured":"Off",
  (assured?"Once landing is assured, switch":"Switch")+" both the alternator and battery sides off.",
  "Identify what will lose power. Flap operation and most radios depend on the electrical system.",toggle(false));
const pumpOff=switchOff("pump","Electric fuel pump","Check the electric fuel pump is switched off.",
  "Stopping the pump is a separate step from closing the fuel supply.");
const securePeople=g=>[
  r("upright","seat","Seat backs","Most upright","Check that the "+(g?"pilot and passenger":"passenger")+" seat backs are in the most upright position.",
    "Brief passengers early enough to secure the cabin without distracting from flying."),
  r("restraints","seat","Seats & restraints","Secure",beltCheck,
    "A locked seat and properly fitted restraint help keep each occupant in position.",doIt("Check seat locks","Check belts & harnesses"))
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
  "Select flaps as needed for the landing area."+(g||!initial?" This edition recommends full flaps.":"")+" Check the speed for the actual position."+
  (initial?"":" If the master is already off after a fire, plan for the flaps to stay where they are."),
  flapsLimit+" The extra drag can put the field out of reach if introduced too early.");
function roll(g){
  return lesson(g?86:56,"The engine loses power while you are still on the runway. Keep control and stop the takeoff.",[
    immediate(r("idle","throttle","Throttle","Idle","Pull the throttle fully out. Keep the airplane straight and use the remaining runway to stop.",
      "The engine may still be producing some thrust. That works against the brakes.",set("Idle","Idle","Full")),
      r("brakes","pedals","Wheel brakes","Apply","Use both toe brakes. Keep the airplane straight and watch the runway remaining.",
        "The parking brake is not the braking control for the roll.",doIt("Apply toe brakes"))),
    group("Secure during stop",
      r("up","flaplever","Wing flaps","Retract","Identify the flap lever and bring it to UP if flaps are extended.",
        "Less lift puts more load on the wheels.",set("Up","Up","10°","30°")),
      cutoff,ignition(g),g&&standby,master())
  ],"Which actions help you stop on the runway? What could happen if you looked down too long to finish the shutdown?");
}
function after(g,scenario){
  return lesson(g?86:56,"Power is lost just after liftoff. Control airspeed and aim for a reachable area ahead. Do only what altitude and time permit.",[
    immediate({...landingSpeed(g,scenario==="extended"),
      why:"Holding climb pitch after losing thrust can cost airspeed quickly. As a student pilot, land ahead and avoid a low-altitude turnback."}),
    group("As time permits",cutoff,shut,ignition(g),forcedFlaps(g,true),g&&standby,master(),
      {...door,name:"Cabin door",how:"If time allows, brief the occupants and unlatch the cabin door before touchdown."},
      r("ahead","plane","Landing area","Straight ahead",
        "Choose the area as soon as power is lost. Use any runway you can safely reach ahead. Make only small heading changes to avoid obstacles.",
        "A 180° turn can leave you well off the runway centerline. Realignment costs more height. Brief usable areas before takeoff."))
  ],"Point out the areas you would consider off the departure end of your own runway. Discuss the limits of any prebriefed options.");
}

function restart(g,scenario){
  const turning=scenario==="turning";
  return lesson(g?87:57,"Power fails in cruise with flaps up. There’s no sign of fire. You have height for a restart attempt. Call for help as workload allows.",[
    immediate(r("glide","speed","Best glide","68 KIAS",
      "Pitch for 68 KIAS, trim and head toward a reachable landing area. Keep checking that you can still make the approach.",
      "Figure 3-1 assumes flaps up, a windmilling propeller and zero wind. "+(turning?"A headwind cuts the distance you can cover.":"The propeller has stopped here. Use the checklist speed without counting on the charted distance."),number(68,55,80)),
      r("valve","shutoff","Fuel shutoff","In · on","Check the shutoff knob is fully in so fuel can reach the engine.",
        "A selector on BOTH won’t bypass a closed shutoff.",set("In · on","In · on","Out · off")),
      r("both","selector","Fuel selector","Both","Point to the selector between the seats and verify BOTH.",
        "Make both tanks available while you keep flying toward the chosen landing area.",selector()),
      r("pump","switch","Electric fuel pump","On","Turn on the electric pump. Look for a change in fuel flow and engine response.",
        "The electric pump can supply pressure when the engine-driven pump cannot.",toggle(true)),
      r("mix","mixture","Mixture","Rich if no restart","The engine still hasn’t restarted. Move the mixture fully forward to rich.",
        "Fuel pressure alone won’t help if the mixture is at idle cutoff. Check for a restart and keep watching the field.",set("Rich","Cutoff","Rich"))),
    group(turning?"Prop windmilling":"Prop stopped",
      r("key","key",g?"Magnetos":"Ignition",turning?"Both":"Start",
        turning?"The propeller is turning in the airflow. Verify BOTH. Watch for a restart.":"The propeller has stopped. Use START. Advance the throttle slowly from idle and lean from full rich as needed for smooth running.",
        "A windmilling propeller already turns the engine. Only the stopped-propeller case calls for the starter.",set(turning?"Both":"Start","Both","Start")),
      r("off","switch","Electric fuel pump","Off · watch flow",
        "Switch the pump off and watch "+(g?"FFLOW GPH.":"the fuel flow gauge.")+" If fuel flow immediately drops to zero, turn the pump back ON.",
        "An immediate drop to zero suggests the engine-driven pump may have failed. The electric pump may have been supplying all the pressure.",doIt("Pump off","Check fuel flow")),
      r("outcome","plane","Landing plan","Reassess",
        "Power doesn’t return. Continue to the selected field and use the emergency landing without power checklist.",
        "Abandon the restart attempt whenever continuing it would compromise the landing."))
  ],"The restart was unsuccessful. Keep the field in reach and rehearse the landing without power.","efforced");
}
function forced(g){
  return lesson(g?88:57,"Fly toward the selected field. Declare distress as workload allows. Rehearse ELT activation before landing without operating any real controls.",[
    group("Cabin & approach",...securePeople(g),
      {...landingSpeed(g,false),how:"You are established toward the field with flaps up. Reference 70 KIAS clean or 65 KIAS "+(g?"from 10° to full.":"with flaps down.")+" Recheck the speed after any flap change."}),
    group("Secure the airplane",cutoff,shut,ignition(g),forcedFlaps(g,false),g&&landingStandby,master(true)),
    group("Landing",door,attitude,stop)
  ],"When were you sure you could land? What still needed power then? Review the amplified forced-landing procedure and the supplement for the installed emergency locator transmitter (ELT).");
}
function precaution(g){
  return lesson(g?88:58,"The engine still runs, but conditions make continued flight unsafe. You have power and room to inspect a possible off-airport landing site.",[
    group("Inspect the site",...securePeople(g),
      r("speed","speed","Inspection pass","65 KIAS","Set up the inspection pass at the handbook speed.","Preserve a safe path away from obstacles.",number(65,50,80)),
      r("pass","flaplever","Flaps","20°","Configure for the inspection pass and recheck airspeed.",flapsLimit,set("20°","Up","20°","30°")),
      r("field","plane","Field","Fly over",
        "Fly over at a safe height. Look for wires, slope, surface hazards and other obstructions."+(g?"":" Retract flaps once at a safe altitude and airspeed."),
        "Where could you touch down and stop? With power, you may still have time to reject a hazardous site.")),
    group("Final",
      !g&&r("loads","switch","Avionics & loads","Off","Turn the avionics master and electrical equipment off as specified in this edition.",
        "This step differs from the G1000 example. Keep the master available for the flap setting.",doIt("Avionics off","Electrical loads off")),
      r("full","flaplever","Flaps on final","Full","On final, confirm the speed and select full flaps.",flapsLimit,set("30°","10°","20°","30°")),
      r("final","speed","Final approach","65 KIAS","Check 65 KIAS on final and maintain a controlled path to the intended area.",
        "Continue to check airspeed after configuring.",number(65,50,80)),g&&standby,master(g)),
    group("Landing",door,attitude,g&&cutoff,ignition(g),stop)
  ],"Which controls keep the engine running through touchdown here? How would losing power change your chance to inspect the field?");
}

function ditch(g,scenario){
  const powered=scenario==="powered";
  return lesson(g?89:58,"A water landing is unavoidable. You can’t reach ATC immediately. Brief the exits and survival equipment. Make no real transmissions.",[
    group("Distress call & cabin",
      r("call","radio","Distress call","Mayday · 7700",
        "Simulate 121.5 MHz. Say Mayday three times, identify the airplane and give the emergency, intentions and position. Point to 7700 with altitude reporting.",
        "Already talking to ATC? Use that frequency and keep your assigned or VFR code with altitude reporting unless directed otherwise. See AIM 6-3-1 and 6-3-2.",doIt("Say the call aloud","Identify 7700")),
      r("heavy","plane","Heavy baggage","Secure if possible",
        "Identify heavy loose items. Discuss the handbook’s options to secure or remove them if feasible.",
        "Loose items could injure occupants or block an exit. Have folded coats ready to protect faces at contact."),...securePeople(g)),
    group(powered?"With power":"Without power",
      powered?r("flaps","flaplever","Wing flaps","20° to full","Check the flap speed limit. With power available, use 20° in this example.",
        "The handbook uses less flap without power to give a more favorable attitude at contact.",set("20°","Up","10°","20°")):
        r("glide","speed","Glide approach","70 or 65 KIAS","Without power, use 70 KIAS clean or 65 KIAS with 10° flaps. Flaps are up in this example.",
          "Without power, the handbook uses less flap for a more favorable attitude at contact. The 55 KIAS descent requires power.",number(70,55,65)),
      powered&&r("speed","speed","Powered descent","55 KIAS",
        "Use power to establish a 300 ft/min descent at 55 KIAS. Keep checking attitude, speed and descent rate.",
        "Smooth water makes height hard to judge. The handbook calls for carrying the established descent rate to contact.",number(55,65,70)),
      r("swell","water","Wind & swells","Brief direction",
        "Here the wind is light and the swells are heavy. Fly parallel to the swell crests. The handbook’s high-wind, heavy-seas case calls for an approach into wind.",
        "Wind and swells can come from different directions. Hitting a steep swell face can stop the airplane violently. Evaluate both before choosing a heading. See AIM 6-3-3.",set("Along swells","Into wind","Along swells")),
      door,powered?r("level","water","Touchdown","Level attitude",
        "Hold the 300 ft/min descent in a level attitude. Avoid a landing flare. Brief everyone on cushioning the face with a folded coat at contact.",
        "A level attitude still allows a descent. Trying to flare over water can lead to a stall well above the surface.",doIt("Brief contact attitude","Brief face protection")):
        r("level","water","Touchdown","Level attitude",
        "Break the glide early and gradually, then touch down in a level attitude. Brief everyone on cushioning the face with a folded coat at contact.",
        "The handbook wrote this checklist for a ditching with power. Without power, AIM 6-3-3 advises using the extra speed to break the glide early and gradually, giving you time to feel for the surface.",doIt("Brief contact attitude","Brief face protection"))),
    group("Exit",
      r("elt","switch","ELT","Activate","Point to ON for the emergency locator transmitter. Simulate activation only. Review the installed unit’s supplement.",
        "The 172S checklist lists this step after contact. AIM 6-3-2 also calls for activation when ditching is imminent if the installation permits.",doIt("Point to ELT control")),
      r("exit","door","Evacuation","Through doors",
        "Rehearse leaving through the cabin doors. If water pressure holds a door shut, the handbook describes opening a window to let water in and equalize pressure.",
        "Know the exits and releases before you need them. Practice with qualified survival instructors."),
      r("vest","water","Life vests & raft","Inflate outside",
        "Get clear of the airplane before inflating vests and the raft. Account for everyone.",
        "An inflated vest can prevent escape from the cabin.",set("Clear of airplane","Inside cabin","Clear of airplane")))
  ],"Have each occupant describe their exit and when to inflate flotation equipment.");
}

const extinguisher=(g,ground=false)=>r("extinguisher","bottle","Extinguisher",g?"Activate if available":"Activate",
  "Identify the extinguisher and talk through its use with an instructor. Do not discharge it for practice.",
  ground?"This round-gauge checklist calls for activation before securing the engine. The NAV III failed-start sequence differs.":
  "Cutting electrical power can leave material burning. Confirm the fire is out before admitting outside air.",doIt("Locate extinguisher","Talk through use"));
const damage=r("damage","nose","Fire damage","Inspection required",
  "Have the airplane inspected. Any damaged components or wiring need repair or replacement before another flight.",
  "Even a short-lived fire can damage hidden hoses, seals or wires.");
function startFire(g,scenario){
  const cranking=r("start","key",g?"Magnetos":"Ignition","Start",
    "In this simulated start fire, keep cranking to try to start the engine. Check whether it catches.",
    "The engine may draw the fire and excess fuel into the induction system. The next steps depend on the outcome.",set("Start","Off","Both","Start"));
  const intro="Fire appears during cranking on the ground. Use the illustration only. Identify the exits and how to summon emergency help.";
  if(scenario==="catches")return lesson(g?90:59,intro,[
    immediate(cranking),
    group("Engine starts",
      r("power","rpm","Power","1,800 RPM","The engine caught. The handbook calls for 1,800 RPM for a few minutes.",
        "Cranking was intended to draw burning fuel into the engine. A successful start tells you nothing about damage.",set("1,800","1,000","1,800","2,400")),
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
      ...(!g?[extinguisher(false,true),master(),ignition(g)]:[
        r("secure","key","Engine","Secure","Verify the engine is secured in accordance with this procedure.",
          "Fuel may still be burning outside the engine. Account for everyone and call for help.")]),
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
  return lesson(g?91:59,"The engine catches fire in cruise with flaps up. Keep control and choose a landing area now. Do not attempt a restart.",[
    immediate(cutoff,shut,pumpOff,{...master(),
      why:g?"This engine fire step switches off ALT and BAT. The separate standby battery can still power the essential bus. Compare the first step for an electrical fire.":
        "The master cuts electrical power to the radio and flap motor. It doesn’t stop the magnetos."}),
    group("Airflow & descent",
      g&&r("vents","air","Cabin vents","Open as needed",
        "Use the cabin vents as needed in this engine-fire case. Identify the separate cabin heat and air knobs.",
        "The ventilation instructions differ for an electrical or cabin fire."),
      r("heat","air","Cabin heat & air","Off",
        (g?"Push both CABIN HT and CABIN AIR controls fully in.":"Close cabin heat and air, except for the overhead vents.")+" Avoid drafts.",
        "Make sure you can distinguish the engine-fire controls from the overhead vents.",doIt("Heat off","Cabin air off")),
      r("speed","speed","Airspeed","100 KIAS",
        "Establish 100 KIAS. If the fire persists, the handbook calls for increasing glide speed within airspeed limits to try to stop combustion.",
        "More airflow can change the fuel and air mixture around the fire until it cannot burn. Extra speed can cost glide distance. Keep checking the landing area.",number(100,68,85)),
      r("forced","plane","Landing","Without power",
        "Continue to a landing without power, even if the fire appears out. The master is already off, so plan for a flaps-up landing here.",
        "Restoring fuel can feed a fire again. The emergency landing checklist still applies with the systems already shut down."))
  ],"Carry the shutdown state into the forced landing discussion. Do not try a restart.","efforced");
}

function restore(g){
  const breakers=r("breakers","breakers","Circuit breakers","Look · no reset",
    "With the fire completely out and power essential, look for open breakers. Do not reset any breaker.",
    "A tripped breaker may be isolating the fault.",doIt("Look for open circuits"));
  const power=r("restore","master","Master","On",
    "Only if the fire is completely out and power is essential, switch both ALT and BAT on. Watch for a recurrence.",
    "Never treat power restoration as a routine step after a fire.",toggle(true));
  return group("Only if power essential",...(g?[breakers,power,
    r("arm","switch","Standby battery","Arm","Select ARM under this conditional restoration procedure.",
      "ARM lets the standby battery supply the essential bus if the main supply fails.",doIt("Select ARM")),
    r("buses","switch","Avionics","Bus 1, then 2","Restore BUS 1, followed by BUS 2. Monitor for further trouble.",
      "The avionics buses have separate switches on this panel.",doIt("Bus 1 on","Bus 2 on"))]:
    [power,breakers,
      switchOff("radios","Radio switches","Check individual radios off before restoring the avionics master.","Avoid bringing every load back at once."),
      r("restav","switch","Avionics master","On","With radio switches off and the stated conditions met, turn on the avionics master.",
        "The radio switches are separate from the avionics master.",toggle(true)),
      r("one","switch","Required equipment","One at a time",
        "Restore the necessary radio and electrical switches one at a time. Pause after each to check for signs of the fault.",
        "If you switch everything on together, you may bring back the fire without knowing which circuit caused it.")]));
}

function insideFire(g,electrical,scenario){
  const needed=electrical && scenario==="needed";
  return lesson(g?(electrical?91:92):60,
    "Fly the airplane and plan to land as soon as possible. Ventilate only when the fire is out."+(needed?" Here, electrical power is essential to reach the nearest suitable landing area.":" Here, electrical power stays off."),[
    immediate(g&&standby,master(),
      r("vents","air","Vents"+(g?"":" & heat"),"Close",
        g?"Close cabin vents to avoid drafts.":"Close vents, cabin air and cabin heat to limit drafts.",
        "Outside air can feed the fire.",doIt(...(g?["Close vents"]:["Close vents","Close air & heat"]))),
      g&&r("heat","air","Cabin heat & air","Off","Push both controls fully in to prevent drafts.",
        "Check the two knobs in addition to the vents.",doIt("Close heat & air")),extinguisher(g)),
    ...(electrical?[group("Isolate equipment",
      r("av","switch",g?"Avionics buses":"Avionics master","Off",
        g?"Switch off both avionics buses.":"Turn the avionics master off.",
        "Isolate the electrical loads before considering restoring any power.",g?doIt("Bus 1 off","Bus 2 off"):toggle(false)),
      r("switches","switch","Other switches",g?"Off except magnetos":"Off except ignition",
        "Turn off the remaining switches except the "+(g?"magnetos.":"ignition.")+" Keep flying.",
        "The ignition is independent of the airplane’s main electrical supply."))]:[]),
    group("Only after fire is out",
      r("ventilate","air","Ventilation","Confirm fire out",
        "Only when certain the fire is completely extinguished, open the cabin vents."+(g?" Then pull CABIN HT and CABIN AIR fully out.":" Open the cabin air and heat as well."),
        "Ventilating before the fire is out can make it worse.",doIt("Confirm fire is out","Open vents","Open air & heat"))),
    ...(needed?[restore(g)]:[]),
    group("Landing",
      r("land","plane","Land",electrical?"Nearest suitable":"As soon as possible",
        electrical?"Land as soon as possible at a suitable airport or landing area. "+(needed?"Limit electrical use to what’s essential.":"You can reach it with electrical power off in this case."):"Land as soon as possible and have the airplane inspected for damage.",
        "A hidden fire may recur after the smoke disappears."))
  ],"What had to be true before you admitted outside air? Explain why the engine could keep running with electrical power off.");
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
  return lesson(g?94:61,"Ice starts building in cruise. Flight into known icing is prohibited in this 172S. Get out of the icing conditions promptly.",[
    immediate(r("heat","switch","Pitot heat","On","Identify and switch on the pitot heater.",
      "Pitot heat protects only the probe. The wings and tail can still collect ice."+(g?" This handbook says to keep pitot heat on until safely out of icing.":""),toggle(true)),
      r("exit","plane","Exit icing","Turn or change altitude",
        "Turn back or change altitude to reach conditions less conducive to ice. Consider terrain and advise ATC.",
        "Choose an exit you can actually fly. Don’t assume the airplane will still climb normally."),
      r("defrost","air","Windshield","Maximum defrost",
        "Pull cabin heat fully out. Open the defroster outlets and adjust cabin air for maximum heat and airflow to the windshield.",
        g?"Heat alone won’t clear the view if air can’t reach the windshield. Check both knobs and the outlets.":"Full heat and open outlets are in bold here. Adjusting cabin air completes the step so heat reaches the windshield.",doIt("Heat full","Open defrosters","Adjust air"))),
    group("Engine & landing plan",
      r("rpm","throttle","Engine RPM","Monitor",
        "Watch for a loss of power from induction icing. "+(g?"Adjust the throttle to hold RPM. Adjust the mixture for any power change.":"Adjust throttle and mixture for maximum RPM. Ice may require a throttle change in either direction."),
        "Ice on the intake filter can restrict airflow."+(g?" The checklist on page 3-14 says to hold RPM. Page 3-31 discusses maximum RPM. Review the difference with your instructor.":" A falling tachometer reading can be your first clue.")),
      r("nearest","plane","Landing site","Nearest airport",
        "Plan to land at the nearest airport. With very rapid accumulation, select a suitable off-airport landing area.",
        "Delaying the landing can leave less control and less power."),
      r("margin","aileron","Ice buildup","Expect less margin",
        "With ¼ inch or more on the wing leading edges, anticipate a much higher stall speed and a longer landing roll."+(g?" Expect higher power and approach speed requirements too.":""),
        "Even smaller amounts deserve attention. The quoted thickness is not a safe allowance."),
      r("up","flaplever","Flaps","Keep up","Leave the flaps retracted for this encounter.",
        "Changing the wing wake can reduce elevator effectiveness with severe ice on the tail.",set("Up","Up","10°","30°"))),
    group("Approach",
      r("view","door","Visibility","Restore a view",
        "Review opening the left window and clearing part of the windshield if practical. Discuss a forward slip if necessary for visibility.",
        "Keep control first. Ice can affect handling near the ground."),
      r("speed","speed","Approach","65–75 KIAS","The target in this range depends on the amount of ice."+(g?" This handbook says to avoid a missed approach whenever possible.":" Prepare for a longer landing roll."),
        "Ice can sharply reduce climb performance. Consider obstacles and the approach path when choosing a landing area."),
      r("level","plane","Touchdown","Level attitude","Rehearse a level-attitude landing and maintaining control through rollout.",
        "The tail may have limited effectiveness. Avoid assuming normal landing performance."))
  ],"Name the earliest safe exit from the conditions. Which visual and instrument cues would tell you they were getting worse?");
}

function staticSource(g){
  return lesson(g?95:62,"You’re climbing, but the altimeter is frozen, vertical speed reads zero and airspeed reads low. Assume a blocked outside static port and a clear pitot tube.",[
    immediate(r("static","static","Alternate static","Pull on",
      "Find the alternate static valve "+(g?"beside":"below")+" the throttle and pull it fully out. Cross-check the instruments against attitude and power.",
      "These three indications share a static pressure source. Pulling the valve supplies cabin pressure, which can differ from outside pressure.",set("On","Off","On"))),
    group("Alternate source",
      g&&r("air","air","Cabin vents","Closed","Close the vents for the cabin pressure conditions in this example.",
        "The selected source now uses cabin air.",doIt("Close vents")),
      g&&r("heat","air","Cabin heat & air","On","Pull both knobs fully out in this G1000 edition.",
        "Match the configuration associated with the correction table.",doIt("Heat on","Air on")),
      r("calibration","altimeter","Airspeed calibration","Use §5",
        "Check the conditions on Figure 5-1, sheet 2, page "+(g?"5-11":"5-10")+". In level flight with flaps up, "+
          (g?"70 KIAS on normal static corresponds to 73 ALT KIAS on alternate static. Both are indicated speeds.":
             "70 KIAS indicated on alternate static corresponds to 68 KCAS, the calibrated airspeed."),
        "The chart assumes closed windows and vents, maximum heat, cabin air and defrost, and power for level flight or a maximum-power descent. Leave margin for errors near speed limits."))
  ],"Compare the panels. Which chart gives calibrated airspeed? Which gives the reading to expect on alternate static? Check the row labels before using the numbers.");
}
function flat(g,nose){
  return lesson(g?96:62,nose?"A flat nose tire has been reported. Brief the touchdown and stopping plan.":"The left main tire is flat. Which wheel should touch down first? Which way might the airplane pull?",[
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
          "Drag on the left can pull the nose left. Braking on the right can help counter that pull.",doIt("Identify good side"))]))
  ],"Explain which control unloads the damaged wheel and how that changes as you slow down.");
}

const altOff=id=>r(id,"alt","Alternator side","Off",
  "Isolate only the ALT side of the master. Leave the battery side on.",
  "Distinguish the two halves by their labels. You are now managing limited battery power.",set("ALT only","ALT only","Both off"));
const endFlight=g=>r("end","plane","Land","As soon as practical",
  "Plan to land as soon as practical. Monitor the remaining supply."+(g?" Avoid moving the flaps until you know you can land.":""),
  g?"The flap motor draws substantial current. The standby battery can supply only the essential bus.":"Conserve battery power for flap operation and, at night, possible use of landing lights. A working radio doesn’t tell you how much charge remains.");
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
      "With COM 2 MIC and NAV 2 selected when BUS 2 goes off, you lose the ability to tune the radios.",doIt("Tune COM 1 & NAV 1","Select COM 1 MIC & NAV 1")),
    r("bus2","switch","Avionics bus 2","Off in clear air",
      "This example is in clear air with COM 1 MIC and NAV 1 selected. Switch off BUS 2 here. Keep BUS 2 on in clouds.",
      "With BUS 2 off you lose the autopilot, audio panel, second radios, transponder and MFD.",toggle(false)),
    endFlight(g));
}
function excessive(g){
  return lesson(g?97:63,g?"In clear air, HIGH VOLTS appears or M BATT shows a charge above 40 A. Either triggers this checklist.":"The ammeter shows full-scale charge in flight.",[
    group("Excessive charge",{...altOff("alt"),how:"Switch off only ALT. Keep BAT on."+
      (g?" Reduce the load immediately.":" Watch for compass error up to 25°."),
      why:"A high charging rate can overheat the battery. Excess voltage can damage avionics. With the alternator off, battery power is limited."}),
    conserve(g)
  ],"Compare turning off the alternator with turning off the entire master. Which equipment still works?");
}
function lowVolts(g,scenario){
  const warning=g?"LOW VOLTS":"VOLTS";
  if(scenario==="taxi")return lesson(g?99:63,"The "+warning+" warning appears while taxiing at low RPM. You have several electrical loads on.",[
    group(g?"Below 1,000 RPM":"Low engine speed",
      r("throttle","rpm","Engine speed",g?"1,000 RPM":"Check at higher RPM",
        "Secure the airplane in a safe place. "+(g?"Set 1,000 RPM.":"Check if the indication clears at increased RPM with the taxi load."),
        "The alternator may not cover all electrical loads at idle. A temporary indication here does not call for cycling the master.",
        g?set("1,000","600","1,000","1,800"):doIt("Check at higher RPM")),
      r("result","alerts","Low voltage","Check it clears",
        "Verify "+warning+" goes out. "+(g?"If it stays on at 1,000 RPM, authorized maintenance must inspect the electrical system before flight.":"If it stays on at higher RPM, stay on the ground and have the fault resolved."),
        "Don’t treat a persistent warning as normal taxi behavior.",doIt("Verify warning out")))
  ],"Switch to the in-flight example to study a persistent electrical fault.");
  return lesson(g?99:63,"In cruise in clear air, "+warning+" comes on and the ammeter shows a discharge. There’s no smoke or burning smell.",[
    group("In-flight warning",
      g?altOff("first"):switchOff("av","Avionics master","The low voltage light is on with discharge in flight. Turn off the avionics master.","Isolate the avionics before the prescribed master cycle."),
      r("field","breakers",g?"ALT FIELD breaker":"ALT FLD breaker","Check in","Find the alternator field breaker and check its position. In this exercise the breaker is already in.",
        "Check the marking on the actual panel. A tripped breaker may be isolating a fault. Follow the aircraft procedure."),
      !g&&{...master(),why:"This round-gauge checklist cycles both sides of the master after isolating the avionics. The NAV III checklist switches only ALT off."},
      r("on","master","Master","On",g?"Return ALT to ON. BAT stayed on, so both sides should now be on.":"Turn both ALT and BAT back on.",
        "This is one attempt to restore charging. If the warning returns, move on to the failure procedure without repeating the cycle.",toggle(true)),
      r("check","power","Charging","Check warning",
        g?"Look for LOW VOLTS out, at least 27.5 V on M BUS and positive charging current on M BATT. Here the warning stays on.":"Verify the red VOLTS light goes out. It clears initially in this exercise.",
        g?"The example shows 24.0 V on M BUS, below the 27.5 V recovery check. At −8 A the main battery is supplying current.":"A positive ammeter reading shows current going into the battery. Watch for the warning to return after restoring the avionics.",doIt(g?"Check voltage & charge":"Check VOLTS is out")),
      !g&&r("avon","switch","Avionics master","On","After the check, restore the avionics master and monitor the warning.",
        "In this scenario the warning returns. That confirms a fault even though the light went out at first.",toggle(true))),
    group(g?"Warning persists":"Warning returns",altOff("alt")),
    conserve(g)
  ],"Why can this warning clear with more RPM on the ground? What would a continuing discharge mean for your landing plan?");
}

export function emergency(id,g=false,scenario){
  const build={efroll:roll,efafter:after,efrestart:restart,efforced:forced,precaution,ditching:ditch,
    startfire:startFire,efire:engineFire,elfire:(g,s)=>insideFire(g,true,s),cabinfire:g=>insideFire(g,false),
    wingfire:wingFire,ice:icing,static:staticSource,flatmain:g=>flat(g,false),flatnose:g=>flat(g,true),
    highcharge:excessive,lowvolts:lowVolts};
  return build[id](g,scenario);
}
