// Each line stands on its own. Selecting a row never checks it off.
// "part" identifies the illustration, "at" can override the position on the plan.
export const row = (id, part, name, response, how, why, task, at) =>
  ({ id, part, name, response, how, why, task, at });
export const group = (title, ...items) => ({ title, items:items.filter(Boolean) });
export const doIt = (...actions) => ({kind:"do", actions});
export const set = (target, ...positions) => ({kind:"set", target, positions});
export const toggle = on => set(on ? "On" : "Off", "Off", "On");
// Read the finding, identify if it meets the standard, then debrief it.
// A bad example stays open until the learner verifies a different example.
export const inspect = (action, good, bad, reason, fault = false, labels = ["Looks right", "Needs attention"]) =>
  ({kind:"inspect", action, good, bad, reason, fault, labels});
export const selector = () => set("Both", "Left", "Both", "Right");
// Figure 7-6. The round-gauge exercise uses the first sheet’s reservoir
// drain. Check the installed hardware and current POH before sampling.
export const clearFuel = "Count 5–3–5 on these examples. Five drains under each wing plus three below the fuselage make 13. A whole cup could be water. Check the grade against the placard and fueling record. Color alone can fool you.";
export const sump = (id, place, fault, under = false) =>
  row(id, "sample", place, under ? "Sample all 3" : "Sample all 5",
    (under ? "On this example, find the strainer, reservoir and selector quick drains under the fuselage." : "Find the five drains under this wing.") +
    " Before each flight and after refueling, draw at least a cupful from each into a clear sampler. Check grade, water and sediment.",
    clearFuel + " Collect and dispose of samples safely.",
    inspect(under?"Draw 3 samples":"Draw 5 samples", "Each sample has one clear blue layer and no debris. The placard and fueling record agree on 100LL.",
      under ? "The second sample has dark particles at the bottom. The other two look clear." : "A colorless layer settles below the blue fuel in one cup. The other four samples have a single layer.",
      (under ? "Sediment can restrict fuel flow." : "Water is heavier than avgas and can settle below it.") +
      " Stop. Follow the POH contamination procedure with your instructor, including resampling every drain. If contamination persists, no flight. Qualified maintenance must drain the tanks and purge the system.",
      fault, ["All clear", "Contamination"]), under ? [180,73] : [id==="rsump"?223:137,91]);
export const tie = (id, name, at = undefined) => row(id, "tie", name, "Remove",
  "Release the line from the aircraft fitting. Stow it clear of wheels, propeller and controls.",
  "Look at the attachment point again before moving on. A loose line can snag even after it’s untied.",
  doIt("Disconnect line"),at);
export const flapsLimit = "Use the airspeed indicator. Below 110 KIAS for up to 10°, below 85 KIAS for more than 10° through 30°. Confirm the actual position.";
export const mixPower = "Confirm full rich for this low-altitude example.";
export const noProp = "Treat the propeller as live even with the key out. Keep everyone outside its arc.";
export const beltCheck = "Verify the front seats are locked on their rails. Check each occupant’s lap belt and shoulder harness. Verify the inertia reels lock.";
export const switchOff = (id, name, how, why) => row(id, "switch", name, "Off", how, why, toggle(false));
