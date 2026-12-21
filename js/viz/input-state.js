// Only diagrams with a fixed set of independent inputs belong here. A
// shuffled drill, audio, animated sequence or dependent preset needs its
// own draft. Never simulate a user click, a grade, or a Play event.
const staticInputs = new Set(`
  aoa lapse crashenergy steepturn turn180 vor poslights scanblock stresscurve
  hypoxia arm fbcalc nightclock windtri perfchart groundeffect rightofway
  climbcompare climb-plan cruise-table circulation station cloud-field fogtypes fog-sight front-chart ice-shapes tslife wxchart convoutlook spin
  oatcheck sectional nightvision hypervent earblock spatialdis factcard
  medexpiry workload flightprinciples dragcurve leftturn lahso gliderange
  parcel gfa vsilag gyro turncoord alcohol cruisealt radarage segcircle
  costshare altimeter attind e6b navlog currency pitotstatic front vfrmins
  divewait mtr vfr-routes suachart efloor latlong loadgraph localwind gear3d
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
