// Only diagrams with a fixed set of independent inputs belong here. A
// shuffled drill, audio, animated sequence or dependent preset needs its
// own draft. Never simulate a user click, a grade, or a Play event.
const staticInputs = new Set(`
  aoa lapse crashenergy steepturn vor bearing-card dme poslights scanblock blindspot stresscurve sleep-log
  hypoxia arm fbcalc nightclock vision-systems windtri perfchart groundeffect rightofway
  climbcompare climb-plan cruise-table circulation pressure-compare station cloud-field fogtypes fog-sight front-chart ice-shapes tslife wxchart convoutlook spin
  nightvision hypervent earblock sinus spatialdis turnsense
  medexpiry basicmed workload flight-ready diversion runway-choice flightprinciples wing-stall dragcurve leftturn lahso gliderange
  parcel gfa vsilag gyro turncoord alcohol medicine cruisealt radarage segcircle
  costshare altimeter attind navlog wind-axis runup-limits landing-length diversion-budget bus-feed stall-arc final-turn leg-wind currency pitotstatic front vfrmins
  divewait mtr vfr-routes suachart efloor earth-grid latlong loadgraph localwind gear3d
`.trim().split(/\s+/));

const fields = new WeakMap();

export function inputField(element, read, set) {
  fields.set(element, {read,set});
}

// Inputs register their typed values, never element references, in the
// in-memory visit. Read after layout so paired diagrams and moved controls
// are always captured in the same order. Cleanup runs before the view goes.
export function keepInputs(root, draft) {
  if (!draft || !staticInputs.has(root.dataset.viz)) return;
  const controls = [...root.querySelectorAll(".chips,.slider,.viz-input")].map(el=>fields.get(el)).filter(Boolean);
  if (controls.length === draft.inputs?.length) {
    controls.forEach(({read,set},i)=>{
      if (read() !== draft.inputs[i]) set(draft.inputs[i]);
    });
  }
  return () => { draft.inputs = controls.map(c=>c.read()); };
}
