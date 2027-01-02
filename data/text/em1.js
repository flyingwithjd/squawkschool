export default {
  sections: [
    { id: "fly", label: "First · C172S POH 3", title: "Engine failure in flight",
      body: `<p><strong>The engine quits in cruise.</strong> If you hold the nose where it was, drag will slow the airplane. Adjust pitch promptly for the published glide speed and turn toward a suitable landing area. Can you get there with room to line up, clear obstacles and stop?</p>
<p>[[Best glide|VG]] gives you the most distance in still air for each foot of height lost. For the Cessna 172S, the maximum glide chart uses <strong>68 [[KIAS]]</strong> with flaps up, a windmilling propeller and zero wind. That chart works out to about <strong>1.5 NM for every 1,000 ft</strong> above the terrain, so 4,000 ft buys about 6 NM in a straight glide to the ground. At [[minimum sink|Minimum sink]] speed, you lose height most slowly and stay aloft longest. <span class="src">172SIM §3 Fig 3-1 · AFH 3</span></p>
<p><strong>Does the field stay within reach?</strong> At 60 kt groundspeed you cover 1 NM a minute. At 45 kt you cover ¾ NM a minute. In four minutes you’ll cover 3 NM instead of 4, even at the same indicated airspeed. Try a headwind in the <a href="/lesson/fl6/emer">glide exercise</a>. Leave room for turns and the approach.</p>
<p class="note cfi"><strong>ABCDE is a memory aid.</strong> Think Airspeed, Best place to land, Checklist, Declare and Execute the landing. Learn the immediate actions for your airplane with your instructor. Use the aircraft checklist as time permits. Make a distress call as soon as you can without losing control or the landing option, even if you’re still troubleshooting. <span class="src">AFH 18 · AIM 6-3</span></p>`,
      viz: { type: "mnemo", opts: { set: "abcde" } },
      kdr: { k: "In still air, best glide maximizes distance for the height available. Minimum sink maximizes time aloft.", d: "At 45 kt groundspeed for four minutes, could you reach a field 4 NM ahead?", r: "A field at the edge of your glide range leaves no height for turns or obstacles.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.B.K2b", "PA.IX.B.K2c", "PA.IX.B.S1", "PA.IX.B.R6"] } },
    { id: "to", label: "Takeoff · C172S POH 3", title: "Engine failure on takeoff",
      body: `<p><strong>Still rolling?</strong> Keep straight, reject the takeoff and stop on the remaining runway. In the round-gauge 172S the throttle goes to idle, then you apply the brakes. Retracting the flaps reduces lift and puts more weight on the tires for braking. <span class="src">172SIM §3</span></p>
<p><strong>Just airborne?</strong> Lower the nose promptly to protect airspeed. The round-gauge 172S calls for <strong>70 KIAS flaps up</strong> or <strong>65 KIAS flaps down</strong>. Land ahead with small changes of direction to avoid obstacles. Use any remaining runway you can reach safely. Secure fuel and ignition as time permits. <span class="src">172SIM §3 · AFH 18</span></p>
<p><strong>As a student pilot, don’t try a low-altitude turn back to the runway.</strong> After a 180° turn you can still be off the centerline and descending. Reaction time, turning, realignment and the flare all cost height. Before departure, brief where you could stop on the runway and what you could reach beyond it. <span class="src">AFH 18-7 to 18-8</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["roll", "after"] } },
      kdr: { k: "On the takeoff roll, power loss calls for a controlled stop. Once airborne, airspeed comes first.", d: "Brief both round-gauge 172S airspeeds for engine failure just after liftoff. Which flap settings go with each?", r: "Reaching for a restart checklist at climb pitch can cost the airspeed you need to land.", codes: ["PA.IX.B.K1", "PA.IX.B.S3", "PA.IX.B.R5"] } },
    { id: "restart", label: "In flight · C172S POH 3", title: "Restart at altitude",
      body: `<p><strong>The engine goes quiet at altitude. The propeller is still turning.</strong> Fly the glide, turn toward a landing site and make sure it stays in reach. If time permits and a restart is appropriate, follow the airplane’s restart checklist. After an <a href="/lesson/em2/eng">engine fire</a>, leave the engine off and continue to the landing site.</p>
<p>Trace the fuel path. In the round-gauge 172S, BOTH on the tank selector connects both wing tanks. A separate shutoff farther down that line can block fuel from both. An electric pump can supply pressure if the engine-driven pump fails. A mixture at idle cutoff can still prevent fuel from reaching the cylinders.</p>
<p>A [[windmilling]] propeller is already turning the engine. That tells you the crankshaft is moving. It can’t tell you whether fuel or spark has returned. At the ignition step, BOTH on the key switch selects both magnetos. If the propeller has stopped, START engages the starter. Review the handbook’s throttle and mixture instructions for that case with your instructor. <span class="src">172SIM §3, 7</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["restart"] } },
      body2: `<p>If fuel flow drops to zero as soon as the auxiliary pump goes off, both 172S checklists call for turning it back on. Suspect an engine-driven pump failure. If troubleshooting starts to cost you the field, put it aside and fly the <a href="/lesson/em1/forced">landing without power</a>. <span class="src">172SIM §3 · 172SPHBUS-04 §3</span></p>`,
      kdr: { k: "The 172S tank selector and fuel shutoff control different parts of the fuel path.", d: "With BOTH selected, which two controls could still keep fuel from reaching the cylinders?", r: "A windmilling propeller can look like a restart. It only proves the engine is turning.", codes: ["PA.IX.C.K1", "PA.IX.C.S2", "PA.IX.C.R1"] } },
    { id: "forced", label: "Forced landing · C172S POH 3", title: "Forced landing",
      body: `<p><strong>You’re gliding toward a field after losing engine power in a 172S.</strong> There’s no sign of fire, and the engine won’t restart. Can you still make the field? Keep checking the approach and give yourself room to clear obstacles and stop. Extending flaps too soon may cost the last part of the glide. For the approach without engine power, the round-gauge 172S handbook gives 70 KIAS flaps up or 65 KIAS flaps down. <span class="src">172SIM §3 · AFH 18</span></p>
<p><strong>Get help early.</strong> Declare distress as workload allows. If you’re talking to ATC, use that frequency and keep your assigned code unless instructed otherwise. If you can’t establish contact immediately, squawk 7700 with altitude reporting if equipped. Try 121.5 MHz as needed. Give your position and intentions. Before touchdown, set the cockpit switch for the emergency locator transmitter ([[ELT]]) to ON, especially over remote or mountainous terrain. See <a href="/lesson/gl9/help">how to call for help</a>. <span class="src">AIM 6-3-1, 6-3-2 · 172SIM p. 3-15</span></p>
<p>Brief everyone and secure seats and restraints. In this [[forced landing]] example the battery still powers the flaps. Follow the checklist for flap selection before switching off the master when landing is assured. Unlatch the doors before touchdown so a bent frame is less likely to trap you. In this 172S, touch down slightly tail low so the main wheels meet the ground first. Keep control through the stop. <span class="src">172SIM §3</span></p>
<p>With power available, the 172S [[precautionary landing]] procedure has a separate inspection step. It uses 65 KIAS and 20° of flap to look over the site and obstacles. A pilot gliding without power must plan to land on the first approach. <span class="src">172SIM §3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["forced"] } },
      kdr: { k: "Without engine power, early flap extension can put a reachable field beyond glide range.", d: "The 172S engine quits without a fire. Why does flap selection come before switching off the master?", r: "An inspection pass assumes power to climb away. Gliding pilots get just one approach.", codes: ["PA.IX.B.K6", "PA.IX.B.S2", "PA.IX.B.R4", "PA.IX.B.S4", "PA.IX.B.S6"] } },
  ],
  prep: { expect: ["With your instructor, brief how an engine failure will be simulated and when to end the exercise.", "Expect to fly the glide, select a field and explain which actions the available height allows."], chairfly: ["Use the diagrams to rehearse the four procedures. In an airplane, point to controls only as agreed with your instructor.", "Say a distress call with your position, height and plan."], mistakes: ["Holding climb pitch as speed drops.", "Picking the longest field before checking reach and obstacles.", "Going heads-down for a restart and losing the approach."], debrief: ["How quickly did you reach the published speed?", "What changed when you accounted for wind?", "At what point did you put the restart aside?"], note: "Use your airplane’s handbook and rehearse with your instructor." },
};

export const reasoning = {
  "fly": {
    question: "The airflow is turning the propeller even though the engine has quit. That’s windmilling. You’ve set up the glide and the field is just within reach in still air. What would a headwind change?",
    why: "The glide chart assumes still air and a particular configuration. A headwind reduces groundspeed. Time spent turning or adding drag can consume some of the height you counted on for the approach.",
    change: "With four minutes of glide left, a headwind reduces your groundspeed from 60 kt to 45 kt. How much straight-line range do you lose?",
    answer: "One nautical mile. Four minutes at 60 kt gives 4 NM. At 45 kt it gives 3 NM. Both numbers assume steady conditions and leave nothing for turning, obstacles or a safe approach.",
    find: "engine quits, best glide distance, 1.5 NM per 1000 ft, headwind, minimum sink, altitude, 68 KIAS, ABCDE",
    source: "AFH 3, 18 · 172SIM §3",
  },
  "to": {
    question: "The engine quits as you start raising the nose on takeoff. Why does it matter whether the wheels are still carrying the airplane’s weight?",
    why: "On the ground the tires can slow the airplane. Once airborne, holding climb pitch after losing thrust can cost airspeed quickly. Lower the nose for the appropriate glide while choosing the safest path ahead.",
    change: "The engine quits just after liftoff with runway left. The 172S has 10° of flap. Does the 68 KIAS maximum glide figure set the target here?",
    answer: "Use the immediate-after-takeoff procedure. Both example 172S handbooks call for 65 KIAS with 10° of flap. Control the airplane and land on the runway ahead if you can do so safely.",
    find: "takeoff roll, rejected takeoff, engine failure after liftoff, turnback, glide speed, 65 KIAS",
    source: "AFH 18 · 172SIM §3 · 172SPHBUS-04 §3",
  },
  "restart": {
    question: "You’re gliding toward a suitable field with time to try a restart. Both tanks have fuel and the selector is on BOTH. Where else could the fuel be shut off?",
    why: "The selector chooses the tank source. A separate shutoff downstream can block both tanks. Even with an open supply path, fuel still needs pressure and the mixture must allow it to reach the cylinders.",
    change: "At altitude the propeller is windmilling and the engine starts running again. Fuel flow drops to zero the instant you turn off the electric pump. What did that change reveal?",
    answer: "The electric pump may have been the only source of pressure. The example checklist calls for turning it back on immediately. Suspect the engine-driven pump and keep a landing option in reach.",
    find: "in flight engine restart, checks to get the engine running again, power loss, fuel selector both, fuel shutoff, windmilling propeller, auxiliary fuel pump, ignition, zero fuel flow",
    source: "172SIM §3, 7",
  },
  "forced": {
    question: "Your 172S has lost engine power. There’s no fire. You’ve chosen a field and given up on a restart. What electrical equipment might you still need before you’re sure of reaching it?",
    why: "The battery can still power the flap motor and radio. An early electrical shutdown could cost you both. Follow the checklist for this emergency. Fire or an electrical fault can change which systems you need to isolate immediately.",
    change: "The field looks long enough, but you can’t see its far end. Can you use the 20° flap inspection procedure before landing without power?",
    answer: "No. That inspection belongs to a precautionary landing with engine power. In a forced glide choose a reachable area with a usable approach and room to stop. You cannot plan on climbing away to try again.",
    find: "forced landing, precautionary landing, landing assured, emergency landing without engine power, electric flaps, first approach, activate ELT before landing",
    source: "172SIM §3 · AFH 18",
  },
};
