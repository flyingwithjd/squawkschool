export default {
  sections: [
    { id: "fly", label: "First · C172S POH 3", title: "Engine failure in flight: fly the airplane first",
      body: `<p>After an engine failure in flight, the most important task is to keep flying the airplane. Set the published glide speed promptly. The 172S maximum glide example is 68 KIAS at 2,550 lb, flaps up, with the propeller windmilling. Turn toward a suitable landing area. Troubleshoot only as time and height allow. <span class="src">C172S POH 3, Amplified Procedures</span></p>
<p class="note cfi">Best glide maximizes distance in still air. Minimum sink gives the most time aloft. Compare them in the <a href="#/lesson/fl6/emer">glide exercise</a>. ABCDE is a memory aid. Use your airplane’s checklist.</p>`,
      viz: { type: "mnemo", opts: { set: "abcde" } },
      kdr: { k: "Immediate action items; best glide speed.", d: "Establish best glide ±10 knots.", r: "Distraction and loss of control.", codes: ["PA.IX.B.K1", "PA.IX.B.K2a", "PA.IX.B.S1", "PA.IX.B.R6"] } },
    { id: "to", label: "Takeoff · C172S POH 3", title: "Engine failure on takeoff",
      body: `<p>On the takeoff roll, stop on the remaining runway. Immediately after takeoff, land straight ahead with only small changes in direction to avoid obstructions. The POH says altitude and airspeed are seldom enough for the 180° gliding turn back to the runway. <span class="src">C172S POH 3</span></p>
<p>Brief yourself before every takeoff: where you'll go if the engine quits at each point in the climb.</p>`,
      viz: { type: "chairfly", opts: { drills: ["roll", "after"] } },
      kdr: { k: "Emergency procedures after takeoff.", d: "Select a landing area ahead.", r: "Low-altitude turns and stall/spin.", codes: ["PA.IX.B.K1", "PA.IX.B.S3", "PA.IX.B.R5"] } },
    { id: "restart", label: "In flight · C172S POH 3", title: "Engine failure in flight: restart checklist",
      body: `<p><strong>The engine is quiet. The propeller is still turning.</strong> What does that change? First, fly the glide and keep a suitable landing area in reach. Only work on a restart if the situation permits. An engine fire calls for a <a href="#/lesson/em2/eng">different response</a>.</p>
<p>In these 172S examples you check the fuel path and ignition. A windmilling propeller is already turning the engine. The starter comes into play if the propeller has stopped. Watch the fuel flow when you switch off the auxiliary pump. <span class="src">C172S POH 3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["restart"] } },
      body2: `<p>If fuel flow immediately falls to zero when the auxiliary pump goes off, the engine-driven pump may have failed. The example handbooks call for the auxiliary pump to go back on. If power does not return, stay focused on the <a href="#/lesson/em1/forced">landing without power</a>. <span class="src">C172S POH 3</span></p>`,
      kdr: { k: "Causes of power loss.", d: "Complete the restart checklist.", r: "Checklist usage.", codes: ["PA.IX.C.K1", "PA.IX.C.S2", "PA.IX.C.R1"] } },
    { id: "forced", label: "Forced landing · C172S POH 3", title: "Forced landing",
      body: `<p>If the engine won't restart, prepare for a forced landing. Keep flying toward a suitable landing area. Declare the emergency as workload allows. If talking to ATC, use that frequency and keep your code unless directed otherwise. If unable to establish immediate contact, use 7700 with altitude reporting if equipped and try 121.5 MHz. Apply the aircraft’s emergency landing checklist. The conventional trainer example includes seats and belts, 70 KIAS flaps up or 65 KIAS flaps down, fuel and ignition off, flaps as required, master off when the landing is assured, doors unlatched, touchdown slightly tail low, heavy braking after touchdown. <span class="src">AIM 6-3 · C172S POH 3</span></p>
<p>With power available, a precautionary landing lets you fly over the field first at 65 KIAS with flaps 20° to inspect it. <span class="src">C172S POH 3</span></p>`,
      viz: { type: "chairfly", opts: { drills: ["forced"] } },
      kdr: { k: "ELTs and ATC services to aircraft in distress.", d: "Configure the airplane per the POH.", r: "Configuring the airplane.", codes: ["PA.IX.B.K5", "PA.IX.B.K6", "PA.IX.B.S2", "PA.IX.B.R4"] } },
  ],
  prep: { expect: ["Your CFI will pull the power at a safe altitude and say \"simulated engine failure.\"", "You'll set best glide, pick a field and fly the checklist, touching each control."], chairfly: ["Sit in the airplane (or a chair) and touch each control in order for all four checklists.", "Say the Mayday call aloud."], mistakes: ["Looking for the field before setting best glide.", "Picking a field behind you, or one too far away.", "Rushing the restart and forgetting the fuel selector."], debrief: ["How long did it take to set 68 KIAS?", "Did you choose a field within gliding distance, into the wind?", "What would you do differently?"], note: "Confirm with your CFI and your aircraft's POH." },
};
