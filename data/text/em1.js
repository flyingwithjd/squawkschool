export default {
  sections: [
    { id: "fly", label: "First · C172S POH 3", title: "Engine failure in flight",
      body: `<p><strong>You lose power in cruise. What can the nose tell you?</strong> Hold the old attitude and the airplane will slow down as drag takes away speed. Keep control. Adjust pitch promptly for the published glide speed and head toward a suitable landing area.</p>
<p>[[Best glide|VG]] gives you the most distance in still air for each foot of height lost. In the example 172S chart, that’s <strong>68 [[KIAS]]</strong> at 2,550 lb with flaps up and the propeller windmilling. [[Minimum sink]] buys the most time aloft. Try a headwind in the <a href="#/lesson/fl6/emer">glide exercise</a> and see how the field you can reach changes. <span class="src">172SIM §3 · AFH 3</span></p>
<p class="note cfi"><strong>ABCDE is a memory aid.</strong> Fly the airplane and protect your landing option throughout. Use the appropriate aircraft checklist as time allows. If you can make a distress call now, there’s no need to finish troubleshooting first. <span class="src">AFH 18 · AIM 6-3</span></p>`,
      viz: { type: "mnemo", opts: { set: "abcde" } },
      kdr: { k: "Glide speed, time aloft and distance over the ground.", d: "Aim for the published speed. The simulated emergency approach standard is ±10 kt.", r: "Distraction and loss of control.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.B.K2b", "PA.IX.B.K2c", "PA.IX.B.S1", "PA.IX.B.R6"] } },
    { id: "to", label: "Takeoff · C172S POH 3", title: "Engine failure on takeoff",
      body: `<p><strong>Still rolling?</strong> Keep straight and reject the takeoff. In this 172S the throttle goes to idle, then you apply the brakes. Retracting any flap takes lift off the wings so the tires can do more of the stopping. <span class="src">172SIM §3</span></p>
<p><strong>Just airborne?</strong> Lower the nose promptly to protect airspeed. The example calls for <strong>70 KIAS flaps up</strong> or <strong>65 KIAS flaps down</strong>. Land ahead, adjusting direction a little to avoid obstacles. Securing fuel and ignition depends on time available. <span class="src">172SIM §3 · AFH 18</span></p>
<p>Brief yourself before departure. Where could you stop? What lies beyond the runway? Even if you turn 180°, the airplane will be offset from the pavement and still descending. Turning back requires specific training, a plan and enough height to turn, realign and land. <span class="src">AFH 18</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["roll", "after"] } },
      kdr: { k: "Emergency procedures after takeoff.", d: "Select a landing area ahead.", r: "Low-altitude turns and stall/spin.", codes: ["PA.IX.B.K1", "PA.IX.B.S3", "PA.IX.B.R5"] } },
    { id: "restart", label: "In flight · C172S POH 3", title: "Restart at altitude",
      body: `<p><strong>The engine goes quiet at altitude. The propeller is still turning.</strong> Fly the glide, turn toward a landing site and make sure it stays in reach. If there’s time and no sign of <a href="#/lesson/em2/eng">fire</a>, work through the airplane’s restart checklist.</p>
<p>Trace the fuel path. The tank selector can point to BOTH while the separate shutoff blocks fuel farther downstream. An electric pump can supply pressure if the engine-driven pump fails. A mixture at idle cutoff can still prevent fuel from reaching the cylinders.</p>
<p>A [[windmilling]] propeller is already rotating the engine. This 172S uses BOTH for ignition in that case. A stopped propeller brings the starter into the procedure. Check the associated throttle and mixture note with your instructor. <span class="src">172SIM §3, 7</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["restart"] } },
      body2: `<p>If fuel flow immediately falls to zero when the auxiliary pump goes off, the engine-driven pump may have failed. The example handbooks call for the auxiliary pump to go back on. If power does not return, stay focused on the <a href="#/lesson/em1/forced">landing without power</a>. <span class="src">C172S POH 3</span></p>`,
      kdr: { k: "Fuel supply, mixture and ignition.", d: "Use the restart procedure when conditions permit.", r: "Losing the field while focused on the engine.", codes: ["PA.IX.C.K1", "PA.IX.C.S2", "PA.IX.C.R1"] } },
    { id: "forced", label: "Forced landing · C172S POH 3", title: "Forced landing",
      body: `<p><strong>The restart fails. Can you still make the field?</strong> Keep checking the approach and give yourself room to clear obstacles and stop. Extending flaps too soon may cost the last part of the glide. The example 172S landing without power uses 70 KIAS flaps up or 65 KIAS flaps down. <span class="src">172SIM §3 · AFH 18</span></p>
<p><strong>Get help early.</strong> Declare distress as workload allows. In radio contact with ATC, stay on that frequency and keep your code unless instructed otherwise. If you can’t establish contact immediately, use 7700 with altitude reporting if equipped. Try 121.5 MHz as needed. Give your position and intentions. See <a href="#/lesson/gl9/help">how to call for help</a>. <span class="src">AIM 6-3</span></p>
<p>Brief everyone. Secure seats and restraints. In the [[forced landing]] example, notice when you can still move the electric flaps and when you unlatch the doors. A bent frame could make getting out harder. Keep flying through touchdown.</p>
<p>With power available, the 172S [[precautionary landing]] procedure has a separate inspection step. It uses 65 KIAS and 20° of flap to look over the site and obstacles. A pilot gliding without power must plan to land on the first approach. <span class="src">172SIM §3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["forced"] } },
      kdr: { k: "Distress calls, configuration and securing the cabin.", d: "Complete the applicable checklist while flying the approach.", r: "Adding drag early or cutting power before using the flaps.", codes: ["PA.IX.B.K6", "PA.IX.B.S2", "PA.IX.B.R4", "PA.IX.B.S4", "PA.IX.B.S6"] } },
  ],
  prep: { expect: ["With your instructor, brief how an engine failure will be simulated and when to end the exercise.", "Expect to fly the glide, select a field and explain which actions the available height allows."], chairfly: ["Use the diagrams to rehearse the four procedures. In an airplane, point to controls only as agreed with your instructor.", "Say a distress call with your position, height and plan."], mistakes: ["Holding climb pitch as speed drops.", "Picking the longest field before checking reach and obstacles.", "Going heads-down for a restart and losing the approach."], debrief: ["How quickly did you reach the published speed?", "What changed when you accounted for wind?", "At what point did you put the restart aside?"], note: "Use your airplane’s handbook and rehearse with your instructor." },
};

export const reasoning = {
  "fly": {
    question: "You’re holding the chart speed. Why can your chosen field still slip out of reach?",
    why: "The glide chart assumes still air and a particular configuration. A headwind reduces groundspeed. Time spent turning or adding drag can consume some of the height you counted on for the approach.",
    change: "At the same sink rate you have four minutes left. Your groundspeed drops from 60 kt to 45 kt. How much straight-line distance did you lose?",
    answer: "One nautical mile. Four minutes at 60 kt gives 4 NM. At 45 kt it gives 3 NM. Both numbers assume steady conditions and leave nothing for turning, obstacles or a safe approach.",
    find: "engine quits, best glide distance, headwind, minimum sink, altitude, 68 KIAS, ABCDE",
    source: "AFH 3, 18 · 172SIM §3",
  },
  "to": {
    question: "Why does crossing the runway surface by a few feet change your first action?",
    why: "On the ground the tires can slow the airplane. Once airborne, holding climb pitch after losing thrust can cost airspeed quickly. Lower the nose for the appropriate glide while choosing the safest path ahead.",
    change: "The engine quits just after liftoff with runway left. The 172S has 10° of flap. Does the 68 KIAS maximum glide figure set the target here?",
    answer: "Use the immediate-after-takeoff procedure. The two example 172S handbooks call for 65 KIAS with 10° of flap. Control the airplane and use the usable runway ahead if you can land safely on it.",
    find: "takeoff roll, rejected takeoff, engine failure after liftoff, turnback, glide speed, 65 KIAS",
    source: "AFH 18 · 172SIM §3 · 172SPHBUS-04 §3",
  },
  "restart": {
    question: "Why might the engine get no fuel with both tanks full and BOTH selected?",
    why: "The selector chooses the tank source. A separate shutoff downstream can block both tanks. Even with an open supply path, fuel still needs pressure and the mixture must allow it to reach the cylinders.",
    change: "At altitude the propeller is windmilling and the engine starts running again. Fuel flow drops to zero the instant you turn off the electric pump. What did that change reveal?",
    answer: "The electric pump may have been the only source of pressure. The example checklist calls for turning it back on immediately. Suspect the engine-driven pump and keep a landing option in reach.",
    find: "fuel selector both, fuel shutoff, windmilling propeller, auxiliary fuel pump, ignition, zero fuel flow",
    source: "172SIM §3, 7",
  },
  "forced": {
    question: "Why does the example without power keep the electrical master on until the landing is assured?",
    why: "The engine can stop while the battery still powers the flap motor and radio. Early shutdown can cost you both. When the landing is assured, follow the checklist to secure systems and prepare for impact.",
    change: "The field looks long enough, but you can’t see its far end. Can you use the 20° flap inspection procedure before landing without power?",
    answer: "No. That inspection belongs to a precautionary landing with engine power. In a forced glide choose a reachable area with a usable approach and room to stop. You cannot plan on climbing away to try again.",
    find: "forced landing, precautionary landing, landing assured, emergency landing without engine power, electric flaps, first approach",
    source: "172SIM §3 · AFH 18",
  },
};
