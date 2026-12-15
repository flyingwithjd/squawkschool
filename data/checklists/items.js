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
export const clearFuel = "Sample before every flight and again after refueling. Use the airplane’s procedure for contamination and repeat at all drains. Persistent contamination grounds the airplane for maintenance.";
export const sump = (id, place, fault, under = false) =>
  row(id, "sample", place, under ? "Sample all 3" : "Sample all 5",
    (under ? "Locate the strainer, reservoir and selector drains underneath." : "Find all five low points under this wing.") +
    " Collect at least a cupful from each drain. Check the grade and look for water or debris in good light.",
    clearFuel + " Collect and dispose of samples safely. Color alone cannot establish the grade.",
    inspect(under?"Draw 3 samples":"Draw 5 samples", "Each sample has one clear blue layer and no debris. The fuel grade matches the placard and receipt.",
      under ? "The second sample has dark particles at the bottom. The other two look clear." : "A colorless layer settles below the blue fuel in one cup. The other four samples have a single layer.",
      (under ? "Sediment can restrict fuel flow." : "That lower layer could be water, even if the fuel above looks clear.") +
      " Stop and follow the POH contamination procedure with your instructor. One clean cup does not clear the system.",
      fault, ["All clear", "Contamination"]));
export const tie = (id, name) => row(id, "tie", name, "Remove",
  "Release the line from the aircraft fitting. Stow it clear of wheels, propeller and controls.",
  "Look at the attachment point again before moving on. A loose line can snag even after it’s untied.",
  doIt("Disconnect line"));
export const flapsLimit = "Use the airspeed indicator. Below 110 KIAS for up to 10°, below 85 KIAS for more than 10° through 30°. Confirm the actual position.";
export const mixPower = "Use rich for this low-altitude example. Above 3,000 ft pressure altitude, follow the POH leaning procedure for maximum RPM.";
export const noProp = "Treat the propeller as live even with the key out. Keep everyone outside its arc.";
export const beltCheck = "Check every occupant. Lock the seat on its rails, secure the lap belt and harness, and verify the inertia reel locks.";
export const switchOff = (id, name, how, why) => row(id, "switch", name, "Off", how, why, toggle(false));
