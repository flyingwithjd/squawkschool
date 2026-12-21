// Chair-flying study prompts. Compare C172S 172SIM rev. 5 and 172SPHBUS-04,
// section 3. Keep variant-specific steps together with their explanations.
// A control can appear more than once, so practice identifies the action too.
const step=(key,title,action,why)=>({key,title,action,why});
const air=glass=>step("speed","Airspeed",glass?"70 KIAS clean · 65 KIAS with flaps 10° to full":"70 KIAS flaps up · 65 KIAS flaps down",
  "Match the checklist speed to flap position. The picture shows the flaps-up example. Guard against pulling back to stretch the glide.");
const cut=step("cut","Mixture","Idle cutoff","Pull the red mixture control all the way out to stop fuel metering to the engine.");
const fuel=step("fuelOff","Fuel shutoff","Pull to OFF","This is the separate shutoff on the pedestal. The selector chooses a tank. The shutoff stops the fuel supply.");
const keyOff=step("keyOff","Ignition","OFF","Switch off the magnetos. Turning off the electrical master alone would leave ignition independent of the main battery.");
const stby=step("stby","Standby battery","OFF","The G1000 installation has a second source that can keep the essential bus powered. This switch isolates it.");
const master=step("master","Master","OFF","Switch off both sides of the split master. The battery and alternator have separate halves.");
const door=step("door","Cabin door","Unlatch","Releasing the latch before touchdown reduces the chance of being trapped by a jammed door.");
const extinguisher=step("ext","Fire extinguisher","Activate if available","Use the extinguisher as trained. Confirm the fire is completely out before ventilating the cabin.");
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
      step("up","Wing flaps","Retract","Removing flap lift puts more weight on the wheels for braking."),
      cut,keyOff,...both(glass)
    ],
    final:recap("What changes if the wheels have already left the ground?",
      "The airborne checklist starts with airspeed. On the roll, the priority is to stop straight ahead. Brief both situations before takeoff.")
  },
  after:{
    name:"Engine failure just after liftoff",short:"Just airborne",
    intro:"You have little height. Protect airspeed and land ahead. Only secure equipment as time allows.",
    steps:glass=>[
      air(glass),cut,fuel,keyOff,
      step("flaps","Wing flaps",glass?"As required · full recommended":"As required","Use the flaps as needed for the landing area. The flap motor needs electrical power. Notice the master comes later."),
      ...both(glass),door,
      step("ahead","Landing area","Straight ahead","Keep the landing area in view from the start. Make only the small heading changes needed to avoid obstacles.")
    ],
    final:recap("Why decide where to land before attempting a restart?",
      "Close to the ground there may be no time to troubleshoot. Control the airplane and use a reachable area ahead. Brief obstacles and options with your instructor before departure.")
  },
  restart:{
    name:"Restart at altitude",short:"Restart",
    intro:"Power is lost in flight with no sign of fire. Keep a landing area in reach and use the checklist if time permits.",
    steps:()=>[
      step("glide","Airspeed","68 KIAS in this example","This is the 2,550 lb, flaps-up, windmilling example. Turn toward a suitable field early. Do not let a restart distract you from the glide."),
      step("fuelOn","Fuel shutoff","Push to ON","Follow the fuel path. A pulled shutoff blocks the supply even with both tanks selected."),
      step("selector","Fuel selector","BOTH","Check that the selector draws from both tanks. This is a separate control from the push-pull shutoff."),
      step("pumpOn","Auxiliary fuel pump","ON","The electric pump provides another source of fuel pressure. Check for signs of power returning."),
      step("rich","Mixture","Rich if the engine hasn’t restarted","Check the red control. A mixture at idle cutoff prevents a restart."),
      step("keyOn","Ignition","BOTH · START if the propeller has stopped","A turning propeller already turns the engine. For a stopped propeller, review the handbook’s starter, throttle and mixture note."),
      step("pumpOff","Auxiliary fuel pump","OFF · watch fuel flow","If flow immediately drops to zero, switch the pump back on per this checklist. The engine-driven pump may have failed.")
    ],
    final:recap("Fuel flow falls to zero the moment the electric pump goes off. Why is that significant?",
      "The engine-driven pump may have failed. The 172S checklist calls for the auxiliary pump back on. Keep flying the airplane and protect your landing option.")
  },
  forced:{
    name:"Landing without engine power",short:"Forced landing",
    intro:"The landing area is selected and power has not returned. Fly the approach as you prepare the cabin.",
    steps:glass=>[
      step("upright",glass?"Pilot and passenger seat backs":"Passenger seat backs","Most upright position","Set the seat backs so occupants are in position for the restraints."),
      step("belt","Seats and belts","Check secure","Check seat locks and restraints. Include everyone on board."),
      air(glass),cut,fuel,keyOff,
      step("flaps","Wing flaps","As required · full recommended","Configure for the landing area without giving up needed glide range. The example recommendation is full flaps."),
      ...(glass?[stby]:[]),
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
    intro:"This example is an engine fire in the air. A start fire on the ground uses a different checklist.",
    steps:glass=>[
      cut,fuel,
      step("pumpOff","Auxiliary fuel pump","OFF","Stop the electric pump. The goal here is to remove fuel sources, unlike the loss-of-power restart flow."),
      master,
      ...(glass?[
        step("vent","Cabin vents","Open as needed","These vents have a separate instruction from the cabin heat and air knobs. Confirm the fire type and panel."),
        heat
      ]:[step("heat","Cabin heat and air","Off except overhead vents","Push both knobs in to limit smoke entering the cabin. In this round-gauge example, the overhead vents are separate and this step leaves them alone.")]),
      step("fireSpeed","Airspeed","100 KIAS in this example","If fire persists, this checklist calls for increasing glide speed within airspeed limits to seek a mixture that will no longer burn."),
      step("forced","Forced landing","Execute · no restart","Transition to the landing without power checklist. Keep the landing area in reach throughout.")
    ],
    final:recap("The fire appears out. Can you switch to the restart flow?",
      "No. Continue the forced landing. Reintroducing fuel could start the fire again.")
  },
  elfire:{
    name:"Electrical fire in flight",short:"Electrical fire",
    intro:"Study the initial response through ventilation. Restoring electrical power is a separate, conditional part of the checklist.",
    steps:glass=>[
      ...both(glass),
      ...(glass?[
        step("close","Cabin vents","Close","Reduce drafts that could feed a fire. The next step covers the separate cabin heat and air knobs."),heat
      ]:[step("close","Vents, cabin air and heat","Close","Reduce drafts that could feed a fire. Keep the cabin closed until the fire is completely out.")]),
      extinguisher,
      step("avionics",glass?"Avionics buses 1 and 2":"Avionics master","OFF","Isolate the radios and avionics. Count both bus switches on the glass panel."),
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
