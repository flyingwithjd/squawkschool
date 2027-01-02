export default {
  sections: [
    { id: "pattern", label: "Emergency approach · AFH 9, 18 · ACS PA.IX.B.K4", title: "Planning the emergency approach",
      body: `<p>Without power, height and speed are all the energy you have. You can always get rid of extra height, but you can’t get any back. So plan to arrive a little high and spend the excess on purpose. <span class="src">AFH 9 · ACS PA.IX.B.K4</span></p>
<p>At 1.5 NM per 1,000 ft, every half mile of path costs about 330 ft. A flaps-up pattern with half a mile each of downwind, base and final uses about 1,000 ft and leaves nothing spare. Fly it tighter so you have height left for flaps. <span class="src">172SIM §3 Fig 3-1</span></p>
<h3>Fly to a key position</h3>
<ol>
<li><strong>Hold one glide speed.</strong> Trim for it. Changing speed spoils your judgment of where you’ll land.</li>
<li><strong>Pick a touchdown point partway into the field.</strong> Aiming at the near edge leaves no cushion.</li>
<li><strong>Stay over the landing area.</strong> If you’re high, circle down above it using any mix of straight glides and spirals.</li>
<li><strong>Arrive at a key position.</strong> This is a familiar spot, such as abeam your touchdown point at about pattern altitude or on base where the spot sits 45° off the nose. It’s a place to judge the rest of the approach, and it moves with wind and altitude.</li>
<li><strong>Fly a normal power-off approach from there.</strong> Keep reassessing all the way down.</li>
</ol>
<p>A square pattern is optional. What matters is a stabilized final with the right speed and height. <span class="src">AFH 9</span></p>
<h3>Adjust the pattern</h3>
<p>Change the length of the path to match the height you have. <span class="src">AFH 9</span></p>
<ul>
<li><strong>Too high:</strong> move the base leg farther out or angle away from the field on base. S-turns also add path.</li>
<li><strong>Too low:</strong> turn base early and angle in toward the field. Keep the flaps up.</li>
<li><strong>Strong headwind on final:</strong> bring the base leg closer. The tailwind on downwind can also carry you too far, so start that turn early.</li>
</ul>
<h3>Shed extra height</h3>
<p>A <a href="/lesson/fl5/fwd">forward slip</a> steepens the descent without adding speed, and you can take it out instantly. In the 172S, steep slips with more than 20° of flaps can make the elevator oscillate slightly. Lower flaps in stages, and save full flaps until you’re sure you won’t land short. Don’t retract flaps to reach the field, because the airplane will sink. <span class="src">AFH 9, 18 · 172SPHAUS-04 §4</span></p>
<h3>Common mistakes</h3>
<p><strong>Diving at the field.</strong> Eagerness to get down is a common fault. The extra speed turns into float and an overshoot. <strong>Stretching the glide.</strong> Raising the nose below best glide steepens the descent. <strong>Skidding onto final.</strong> Forcing a low turn with rudder invites a spin. On short final, give up on the exact spot and make a controlled landing. <span class="src">AFH 9, 18</span></p>`,
      viz: {"type":"skill","opts":{"id":"emergency-pattern"}},
      kdr: {"k":"Reach a key position with some height in hand, then adjust the base leg, flaps and slip.","d":"From 1,000 ft abeam your touchdown point, sketch the path you’d fly and where you’d lower flaps.","r":"Extending downwind with a tailwind or lowering flaps early can leave you short.","codes":["PA.IX.B.K4","PA.IX.B.K2c","PA.IX.B.R2","PA.IX.B.R4","PA.IX.B.S4"]} },





    { id: "fly", label: "Chair flying · C172S POH 3", title: "Engine failure flow: ABCDE",
      body: `<p>Say each step aloud and point to where you’d look or reach.</p>
<ol>
<li><strong>Airspeed.</strong> Pitch for 68 [[KIAS]], the 172S [[best glide|VG]] speed, and trim. If you’re faster, hold altitude until you slow to it. If you’re slower, lower the nose at once. It gives the most distance. The slower [[minimum sink|Minimum sink]] speed only buys time.</li>
<li><strong>Best place to land.</strong> Turn toward a field well inside about 1.5 NM per 1,000 ft, less into a headwind (<a href="/lesson/gl9/terrain">choosing a field</a>).</li>
<li><strong>Checklist.</strong> Run the restart flow if height allows.</li>
<li><strong>Declare.</strong> Call Mayday as soon as you can, even mid-checklist.</li>
<li><strong>Execute.</strong> Fly the forced landing.</li>
</ol>
<p>This unit rehearses the 172S checklists. In another airplane, use its handbook. <span class="src">172SIM §3 Fig 3-1 · AFH 3, 18 · AIM 6-3</span></p>`,
      viz: { type: "mnemo", opts: { set: "abcde" } },
      kdr: { k: "In still air, best glide maximizes distance for the height available. Minimum sink maximizes time aloft.", d: "At 45 kt groundspeed for four minutes, could you reach a field 4 NM ahead?", r: "A field at the edge of your glide range leaves no height for turns or obstacles.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.B.K2b", "PA.IX.B.K2c", "PA.IX.B.S1", "PA.IX.B.R6"] } },
    { id: "to", label: "Chair flying · C172S POH 3", title: "Engine failure on takeoff",
      body: `<p><strong>Still rolling?</strong> Throttle idle, brakes, flaps up. Then mixture, ignition and master off. <span class="src">172SIM §3</span></p>
<p><strong>Just airborne?</strong> Lower the nose for <strong>70 KIAS flaps up</strong> or <strong>65 KIAS flaps down</strong> and land ahead. Do the remaining items only as time allows. The reasoning behind not turning back is in <a href="/lesson/gl9/eft">engine failure after takeoff</a>. <span class="src">172SIM §3 · AFH 18-7 to 18-8</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["roll", "after"] } },
      kdr: { k: "On the takeoff roll, power loss calls for a controlled stop. Once airborne, airspeed comes first.", d: "Brief both round-gauge 172S airspeeds for engine failure just after liftoff. Which flap settings go with each?", r: "Reaching for a restart checklist at climb pitch can cost the airspeed you need to land.", codes: ["PA.IX.B.K1", "PA.IX.B.S3", "PA.IX.B.R5"] } },
    { id: "restart", label: "Chair flying · C172S POH 3", title: "Restart at altitude",
      body: `<p>With the glide set and a field chosen, work through fuel, then ignition. The selector and the separate shutoff must both be open for fuel to flow.</p>
<p>A [[windmilling]] propeller is already turning the engine, so leave the key on BOTH. If it has stopped, use START, advance the throttle slowly from idle and lean from full rich for smooth running. Skip the restart after an <a href="/lesson/em2/eng">engine fire</a>. <span class="src">172SIM §3, 7</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["restart"] } },
      body2: `<p>If fuel flow drops to zero when you switch the auxiliary pump off, turn it back on. The engine-driven pump has likely failed, so end the flight as soon as practical. If troubleshooting threatens your approach, stop and fly the <a href="/lesson/em1/forced">landing without power</a>. <span class="src">172SIM §3 · 172SPHBUS-04 §3</span></p>`,
      kdr: { k: "The 172S tank selector and fuel shutoff control different parts of the fuel path.", d: "With BOTH selected, which two controls could still keep fuel from reaching the cylinders?", r: "A windmilling propeller can look like a restart. It only proves the engine is turning.", codes: ["PA.IX.C.K1", "PA.IX.C.S2", "PA.IX.C.R1"] } },
    { id: "forced", label: "Chair flying · C172S POH 3", title: "Forced landing",
      body: `<p>Fly 70 KIAS flaps up or 65 KIAS flaps down. Set flaps before the master goes off, because the flap motor needs power. Touch down slightly tail low and brake heavily. <span class="src">172SIM §3 · AFH 18</span></p>
<p>Next, <a href="/lesson/em1/pattern">plan the path</a> that gets you to the field.</p>
<p><strong>Along the way,</strong> call Mayday on your current frequency, or on 121.5 MHz with 7700 if you can’t reach anyone (<a href="/lesson/gl9/help">how to call for help</a>). Switch the emergency locator transmitter ([[ELT]]) on before touchdown. <span class="src">AIM 6-3-1, 6-3-2 · 172SIM p. 3-15</span></p>
<p><strong>With power</strong> for a [[precautionary landing]], inspect the field at 65 KIAS with 20° flaps, then land at 65 KIAS with full flaps. In a [[forced landing]] you get one approach. <a href="/procedures/precaution">Practice it →</a> <span class="src">172SIM §3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["forced"] } },
      kdr: { k: "Without engine power, early flap extension can put a reachable field beyond glide range.", d: "The 172S engine quits without a fire. Why does flap selection come before switching off the master?", r: "An inspection pass assumes power to climb away. Gliding pilots get just one approach.", codes: ["PA.IX.B.K6", "PA.IX.B.S2", "PA.IX.B.R4", "PA.IX.B.S4", "PA.IX.B.S6"] } },
  ],
  prep: { expect: ["With your instructor, brief how an engine failure will be simulated and when to end the exercise.", "Expect to fly the glide, select a field and explain which actions the available height allows."], chairfly: ["Use the diagrams to rehearse the four procedures. In an airplane, point to controls only as agreed with your instructor.", "Say a distress call with your position, height and plan."], mistakes: ["Holding climb pitch as speed drops.", "Picking the longest field before checking reach and obstacles.", "Going heads-down for a restart and losing the approach."], debrief: ["How quickly did you reach the published speed?", "What changed when you accounted for wind?", "At what point did you put the restart aside?"], note: "Use your airplane’s handbook and rehearse with your instructor." },
};

export const reasoning = {
  "pattern": {
  "question": "You’re 1,000 ft up, abeam your touchdown point, and the planned pattern is 1.35 NM long. Where will you be when you reach that point with flaps up?",
  "why": "About 100 ft above it. At 1.5 NM per 1,000 ft, that path uses 900 ft. Lower flaps or slip to lose the rest.",
  "change": "On the next try you’re abeam the point with only 800 ft. How do you reshape the pattern?",
  "answer": "Shorten it to under 1.2 NM, the most 800 ft will cover with flaps up. Turn toward the field early, angle in on base and delay the flaps.",
  "find": "key position, emergency approach, power-off approach, base key, spiral over field, too high on forced landing, energy management engine out",
  "source": "AFH 9 · ACS PA.IX.B.K4"
},





  "fly": {
    question: "The engine quits in cruise in your 172S. What are your first two actions?",
    why: "Pitch for 68 KIAS and turn toward a reachable field. Best glide gives you the most choices, and every moment spent flying on while troubleshooting can carry you away from a good field.",
    change: "You’re 4,000 ft above farmland in a 172S after an engine failure. About how far can you glide in still air, and what does a headwind do to that?",
    answer: "About 6 NM, at 1.5 NM per 1,000 ft. A headwind shortens it, and you need height left to maneuver, so pick a field well inside that distance.",
    find: "engine quits, best glide distance, 1.5 NM per 1000 ft, headwind, minimum sink, altitude, 68 KIAS, ABCDE",
    source: "AFH 3, 18 · 172SIM §3",
  },
  "to": {
    question: "The engine quits halfway down the runway. What are your first two actions?",
    why: "Throttle to idle, then brakes. Closing the throttle removes any leftover thrust, and braking stops you on the runway that remains.",
    change: "The engine quits just after liftoff with runway left. The 172S has 10° of flap. Does the 68 KIAS maximum glide figure set the target here?",
    answer: "Use the immediate-after-takeoff procedure. Both example 172S handbooks call for 65 KIAS with 10° of flap. Control the airplane and land on the runway ahead if you can do so safely.",
    find: "takeoff roll, rejected takeoff, engine failure after liftoff, turnback, glide speed, 65 KIAS",
    source: "AFH 18 · 172SIM §3 · 172SPHBUS-04 §3",
  },
  "restart": {
    question: "You’re gliding toward a suitable field with time to try a restart. Both tanks have fuel and the selector is on BOTH. Where else could the fuel be shut off?",
    why: "At the separate fuel shutoff, or at the mixture. The shutoff sits downstream of the selector and can block both tanks. A failed engine-driven pump can also starve the engine.",
    change: "At altitude the propeller is windmilling and the engine starts running again. Fuel flow drops to zero the instant you turn off the electric pump. What did that change reveal?",
    answer: "The electric pump may have been the only source of pressure. The example checklist calls for turning it back on immediately. Suspect the engine-driven pump and keep a landing option in reach.",
    find: "in flight engine restart, checks to get the engine running again, power loss, fuel selector both, fuel shutoff, windmilling propeller, auxiliary fuel pump, ignition, zero fuel flow",
    source: "172SIM §3, 7",
  },
  "forced": {
    question: "Your 172S has lost engine power. There’s no fire. You’ve chosen a field and given up on a restart. What electrical equipment might you still need before you’re sure of reaching it?",
    why: "The electric flaps and the radio. Shutting off the master early costs you both, so the checklist waits until landing is assured.",
    change: "The field looks long enough, but you can’t see its far end. Can you use the 20° flap inspection procedure before landing without power?",
    answer: "No. That inspection belongs to a precautionary landing with engine power. In a forced glide choose a reachable area with a usable approach and room to stop. You cannot plan on climbing away to try again.",
    find: "forced landing, precautionary landing, landing assured, emergency landing without engine power, electric flaps, first approach, activate ELT before landing",
    source: "172SIM §3 · AFH 18",
  },
};
