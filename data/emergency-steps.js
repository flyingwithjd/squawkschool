// Chair-flying study prompts. Compare C172S 172SIM rev. 5 and 172SPHBUS-04,
// section 3. Keep variant-specific steps together with their explanations.
// A control can appear more than once, so practice identifies the action too.
const step=(key,title,action,why)=>({key,title,action,why});
const air=(glass,afterTakeoff=false)=>step("speed","Airspeed",glass?"70 KIAS clean · 65 KIAS with flaps 10° to full":"70 KIAS flaps up · 65 KIAS flaps down",
  afterTakeoff?"Lower the nose promptly and aim for a reachable area ahead. Flaps are up here. Holding climb pitch after losing thrust can cost airspeed quickly.":
    "The picture shows the flaps-up landing speed. Recheck speed after any flap change. Raising the nose to stretch the glide risks a stall.");
const cut=step("cut","Mixture","Idle cutoff","Find the red mixture knob beside the throttle. Press its lock button and pull fully out to stop metering fuel to the engine.");
const fuel=step("fuelOff","Fuel shutoff","Pull to OFF","Find the separate shutoff on the center pedestal and pull it fully out. The tank selector has LEFT, BOTH and RIGHT, with no OFF position.");
const keyOff=step("keyOff","Ignition","OFF","Turn the key to OFF. The magnetos make their own spark, so switching off the master alone would leave the ignition live.");
const stby=step("stby","Standby battery","OFF","The G1000 installation has a second source that can keep the essential bus powered. This switch isolates it.");
const master=step("master","Master","OFF","Switch off both sides of the split master. The battery and alternator have separate halves.");
const door=step("door","Cabin door","Unlatch","Releasing the latch before touchdown reduces the chance of being trapped by a jammed door.");
const extinguisher=glass=>step("ext","Fire extinguisher",glass?"Activate if available":"Activate","Talk through extinguisher use without discharging it. Even with electrical power off, materials can keep burning. Confirm the fire is out before ventilating.");
const heat=step("heat","Cabin heat and air","Both off","Push both knobs in. During a fire, the vents and the heat and air controls can have separate instructions.");
const quiet=step("rest","Other switches","Off except ignition","Leave the magnetos alone. This is an electrical fire sequence. The engine’s ignition is independent.");
const both=glass=>glass?[stby,master]:[master];
const brake=step("brake","Wheel brakes","Apply","Use the foot brakes to slow the airplane. The parking brake is a different control.");
const ventilate="Only after you are sure the fire is out. Outside air helps clear the cabin but can feed a continuing fire.";
const recap=(question,answer)=>({question,answer});

export const exercises={
  roll:{
    name:"Engine failure on the takeoff roll",short:"Takeoff roll",
    intro:"You’re still on the runway. Keep directional control and use the pavement ahead.",
    steps:glass=>[
      step("idle","Throttle","Idle","Remove any remaining thrust. Keep the airplane tracking straight as you stop."),
      brake,
      step("up","Wing flaps","Retract","If extended, retract the flaps. Reducing lift puts more weight on the wheels for braking. Finish the shutdown steps as time allows."),
      cut,keyOff,...both(glass)
    ],
    final:recap("What changes if the wheels have already left the ground?",
      "The airborne checklist starts with airspeed. On the roll, the priority is to stop straight ahead. Brief both situations before takeoff.")
  },
  after:{
    name:"Engine failure just after liftoff",short:"Just airborne",
    intro:"Power fails a few seconds after liftoff. There’s usable runway ahead. Rehearse only what the available height and time allow.",
    steps:glass=>[
      air(glass,true),cut,fuel,keyOff,
      step("flaps","Wing flaps",glass?"As required · full recommended":"As required","Match the flap setting to the landing area. Extra drag can shorten your glide. The flap motor needs power, which is why the master comes later."),
      ...both(glass),door,
      step("ahead","Landing area","Straight ahead","Keep the landing area in view from the start. Make only the small heading changes needed to avoid obstacles.")
    ],
    final:recap("Why could a 180° turn still leave you short of the runway?",
      "That turn can leave you to one side of the runway. Realigning takes more height. As a student pilot, avoid a low-altitude turnback. Brief reachable areas ahead before takeoff.")
  },
  restart:{
    name:"Restart at altitude",short:"Restart",
    intro:"Power fails in cruise with no sign of fire. You have a field in reach and time for a restart attempt.",
    steps:()=>[
      step("glide","Airspeed","68 KIAS in this example","Pitch for the glide and turn toward a suitable field. This exercise assumes flaps up and a windmilling propeller. The distance chart assumes zero wind."),
      step("fuelOn","Fuel shutoff","Push to ON","Follow the fuel path. A pulled shutoff blocks the supply even with both tanks selected."),
      step("selector","Fuel selector","BOTH","Check that the selector draws from both tanks. This is a separate control from the push-pull shutoff."),
      step("pumpOn","Auxiliary fuel pump","ON","The electric pump provides another source of fuel pressure. Check for signs of power returning."),
      step("rich","Mixture","Rich if the engine hasn’t restarted","If it still hasn’t started, move the mixture fully forward. Check the field again. Put troubleshooting aside if it threatens the approach."),
      step("keyOn","Ignition","BOTH · START if the propeller has stopped","A windmilling propeller already turns the engine. If the propeller has stopped, use START, advance the throttle slowly from idle and lean from full rich as needed for smooth running."),
      step("pumpOff","Auxiliary fuel pump","OFF · watch fuel flow","If flow immediately drops to zero, switch the pump back on per this checklist. The engine-driven pump may have failed.")
    ],
    final:recap("Fuel flow falls to zero the moment the electric pump goes off. Why is that significant?",
      "The engine-driven pump may have failed. The 172S checklist calls for the auxiliary pump back on. Keep flying the airplane and protect your landing option.")
  },
  forced:{
    name:"Landing without engine power",short:"Forced landing",
    intro:"Power hasn’t returned. You can reach a field and still have electrical power. Fly the approach throughout.",
    steps:glass=>[
      step("upright",glass?"Pilot and passenger seat backs":"Passenger seat backs","Most upright position","Keep flying while you prepare the cabin. Brief occupants on the landing and exits. Declare distress as workload allows. Before touchdown, switch the ELT on if it has a cockpit switch."),
      step("belt","Seats and belts","Check secure","Verify front seats are locked on their rails. Check everyone’s lap belt and shoulder harness."),
      air(glass),cut,fuel,keyOff,
      step("flaps","Wing flaps","As required · full recommended","Extending flaps early can put the field out of reach. If the master is already off after a fire, plan with the actual flap position."),
      ...(glass?[{...stby,action:"OFF when landing is assured",why:"The amplified forced-landing procedure on page 3-27 includes STBY BATT in the caution about switching off power too early."}]:[]),
      step("master","Master","OFF when landing is assured","Timing matters. The flaps require electrical power, and switching the master off affects radios and instruments."),
      step("door","Doors","Unlatch before touchdown",door.why),
      step("touch","Touchdown","Slightly tail low","Picture the main wheels touching first. Keep flying the airplane through touchdown."),
      step("brake","Wheel brakes","Apply heavily","The handbook calls for heavy braking after touchdown. Maintain directional control through the stop.")
    ],
    final:recap("Why does the flap step come before the master switch?",
      "The electric flap motor needs power. The checklist also ties switching off the master to being sure of reaching the landing area.")
  },
  efire:{
    name:"Engine fire in flight",short:"Engine fire",
    intro:"Flames are coming from the engine cowling in cruise. Flaps are up. Keep flying and choose a reachable landing area immediately.",
    steps:glass=>[
      cut,fuel,
      step("pumpOff","Auxiliary fuel pump","OFF","Stop the electric pump. Cutting off fuel can help starve a fire. Turning the pump back on could feed it again."),
      glass?{...master,why:"Switch off ALT and BAT. The standby battery can still power the essential bus. Compare the first step for an electrical fire."}:master,
      ...(glass?[
        step("vent","Cabin vents","Open as needed","These vents have a separate instruction from the cabin heat and air knobs. Confirm the fire type and panel."),
        heat
      ]:[step("heat","Cabin heat and air","Off except overhead vents","Push both knobs in to limit smoke entering the cabin. In this round-gauge example, the overhead vents are separate and this step leaves them alone.")]),
      step("fireSpeed","Airspeed","100 KIAS in this example","If fire persists, the handbook calls for increasing glide speed within airspeed limits. More airflow may stop combustion, but extra speed can cut glide distance."),
      step("forced","Forced landing","Execute · no restart","Use the landing without power checklist. The master is already off. Here the electric flaps will stay up, so allow room for a flaps-up landing.")
    ],
    final:recap("The fire appears out. Can you switch to the restart flow?",
      "No. Continue the forced landing. Reintroducing fuel could start the fire again.")
  },
  elfire:{
    name:"Electrical fire in flight",short:"Electrical fire",
    intro:"You smell burning insulation behind the panel. Plan to land as soon as possible. This drill covers the initial response through ventilation.",
    steps:glass=>[
      ...both(glass),
      ...(glass?[
        step("close","Cabin vents","Close","Reduce drafts that could feed a fire. The next step covers the separate cabin heat and air knobs."),heat
      ]:[step("close","Vents, cabin air and heat","Close","Reduce drafts that could feed a fire. Keep the cabin closed until the fire is completely out.")]),
      extinguisher(glass),
      step("avionics",glass?"Avionics buses 1 and 2":"Avionics master","OFF",glass?"Switch both BUS 1 and BUS 2 off. This isolates the avionics loads before any decision about restoring electrical power.":"The avionics master isolates the radios and other avionics loads before any decision about restoring electrical power."),
      quiet,
      ...(glass?[
        step("vent","Cabin vents","Open only after fire is out",ventilate),
        step("open","Cabin heat and air","On only after fire is out",ventilate)
      ]:[step("open","Vents, cabin air and heat","Open only after fire is out",ventilate)])
    ],
    final:recap("Does clearing the smoke mean you should switch everything back on?",
      "No. Consider the checklist’s power restoration branch only after extinguishment and only if needed to reach the nearest suitable landing area. Leave open breakers open.")
  }
};
