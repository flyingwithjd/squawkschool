// 172S example, POH sections 2, 3 and 7. The selector affects supply,
// never the quantity of usable fuel physically on board. Values in US gal.
export const CAP = 28, UNUSE = 1.5;
export const usableFuel = quantity => Math.max(0,quantity-UNUSE);

export function fuelState({qL,qR,sel,flight,edp,aux,t=0}) {
  const feed = sel === "BOTH" ? ["L","R"] : [sel[0]];
  const remaining = {L:usableFuel(qL),R:usableFuel(qR)};
  const wet = feed.filter(k=>remaining[k]>0);
  const run = wet.length>0 && (edp || aux);
  let warn = null;
  if (!wet.length) {
    warn = ["starve","No usable fuel reaching the engine",remaining.L+remaining.R>0
      ? "The selected tank has no usable fuel. Check the other tank and the selector."
      : "Neither tank has usable fuel left. Changing tanks or turning on a pump cannot restore the supply."];
  } else if (!run) {
    warn = ["edp","Engine pump failed","Fuel remains in the wings, but flow has stopped in this example. Try the auxiliary pump."];
  } else if (flight==="to" && sel!=="BOTH") {
    warn = ["both","Select BOTH","This 172S requires BOTH for takeoff and landing."];
  } else if (sel!=="BOTH" && flight!=="level") {
    warn = ["level","LEFT or RIGHT is for level flight only",remaining[sel[0]]<=(CAP-UNUSE)/4
      ? "With a quarter tank or less, prolonged uncoordinated flight on that tank is prohibited."
      : "Compare with BOTH selected for maneuvering."];
  } else if (flight==="slip" && wet.length===1) {
    warn = ["dry",t>=30 ? "30-second limit reached" : "One tank dry",
      "With one tank dry, this 172S limits a slip or skid to 30 seconds."];
  }
  return {feed,wet,run,warn,remaining};
}

// Keep the 2D planner and the interactive 3D lesson in agreement, even
// with BOTH selected and usable fuel remaining on just one side.
export function fuelFeedback({wet,warn}, {edp,sel}) {
  if (warn) return warn.slice(1);
  if (!edp) return ["Auxiliary pump supplying fuel","The auxiliary pump restores flow in this simulated engine pump failure."];
  if (wet.length===2) return ["Both tanks feeding","Compare the blue fuel levels with the usable total. Gold traces the supply to the engine."];
  const side = wet[0]==="L"?"Left":"Right";
  return [side+" tank feeding",sel==="BOTH"
    ? "Only one tank has usable fuel remaining, even with BOTH selected."
    : "The selector changes which tank feeds the engine. The total usable fuel on board stays the same."];
}
