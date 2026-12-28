// C172S practice only. Section 2 limits, Section 6 Fig 6-5 arms.
// Our practice load uses the Fig 6-5 stations. Apply the actual exercise taxi burn at arm 48.
export const ARM = { front:37, rear:73, bagA:95, bagB:123, fuel:48 };
export const TAXI=8, LB_PER_GAL=6;
const sample={empty:1642,index:62.6,front:340,rear:310,bagA:56,bagB:0,fuel:35,burn:0};
export const loads={
  sample, heavy:{...sample,bagA:76}, trip:{...sample,burn:24},
  utility:{...sample,front:320,rear:0,bagA:20,burn:16}
};
export const limits={
  normal:{weight:2550,aft:47.3},
  utility:{weight:2200,aft:40.5}
};
export const fwd=w=>35+Math.max(0,w-1950)*.01;
export const digits=x=>x.toLocaleString("en-US",{maximumFractionDigits:1});
export const maxBurn=(fuel,taxi=TAXI)=>Math.max(0,Math.floor((fuel*LB_PER_GAL-taxi)/LB_PER_GAL));
const phase=(name,w,m)=>({name,w,m,cg:m/w});
export function outside(p,rule) {
  if (p.w>rule.weight) return "heavy";
  if (p.cg<fwd(p.w)-1e-9) return "forward";
  if (p.cg>rule.aft+1e-9) return "aft";
  return "";
}

// Use one set of stations for the diagram, moment table and CG envelope.
export function stationLoads({front,rear,bagA,bagB,fuel,burn,frontArm=ARM.front,taxiLb=TAXI}) {
  const item=(name,w,arm)=>({name,w,cg:arm,m:w*arm});
  return {
    front:item("Front",front,frontArm),rear:item("Rear",rear,ARM.rear),
    bagA:item("Bag A",bagA,ARM.bagA),bagB:item("Bag B",bagB,ARM.bagB),
    fuel:item("Fuel",fuel*LB_PER_GAL,ARM.fuel),
    taxiLb:item("Start + taxi",taxiLb?-taxiLb:0,ARM.fuel),
    burn:item("In flight",burn?-burn*LB_PER_GAL:0,ARM.fuel)
  };
}

export function loading(v) {
  const {empty,index,front,rear,bagA,bagB,fuel,burn,frontArm=ARM.front,taxiLb=TAXI}=v;
  // The editable sample has an explicit exercise range. Blank input during
  // editing must clear the previous solution, never become a zero load.
  if (!(empty>=1500 && empty<=2200 && index>=45 && index<=110 && Number.isInteger(empty)))
    return {error:"Use 1,500–2,200 whole pounds and a moment index of 45–110 for this exercise. Select Sample to reset."};
  if (![front,rear,bagA,bagB,fuel,burn].every(n=>Number.isFinite(n)&&n>=0))
    return {error:"Use nonnegative weights and fuel amounts."};
  if (!front) return {error:"Include the pilot in the front seat load."};
  if (fuel>53) return {error:"This example holds up to 53 gallons of usable fuel."};
  if (!(Number.isInteger(frontArm)&&frontArm>=34&&frontArm<=46))
    return {error:"For this exercise use a front occupant arm from 34 to 46 inches."};
  if (!(Number.isInteger(taxiLb)&&taxiLb>=0&&taxiLb<=12))
    return {error:"Enter 0 to 12 lb for start, taxi and runup in this exercise."};
  if (fuel*LB_PER_GAL<=taxiLb) return {error:`Add fuel. You need usable fuel left after the ${taxiLb} lb allowance for start, taxi and runup.`};
  if (burn>maxBurn(fuel,taxiLb)) return {error:"The planned fuel burn exceeds the usable fuel after taxi."};

  const {taxiLb:taxi,burn:flight,...cabin}=stationLoads(v);
  const parts=[phase("Empty",empty,index*1000),...Object.values(cabin)];
  const total=k=>parts.reduce((n,x)=>n+x[k],0);
  const ramp=phase("Ramp",total("w"),total("m"));
  const takeoff=phase("Takeoff",ramp.w+taxi.w,ramp.m+taxi.m);
  const landing=phase("Landing",takeoff.w+flight.w,takeoff.m+flight.m);
  // Keep the first warning beside the plotted points. The worksheet shows
  // every limit that failed, even if both weights and the CG are outside.
  const issues=[];
  let firstIssue="";
  const flag=(brief,detail)=>{ firstIssue ||= brief; issues.push(detail); };
  if(ramp.w>2558) flag(`Ramp · ${digits(ramp.w-2558)} lb over`,
    `Ramp weight is ${digits(ramp.w-2558)} lb over 2,558 lb.`);
  if(takeoff.w>2550) flag(`Takeoff · ${digits(takeoff.w-2550)} lb over`,
    `Takeoff weight is ${digits(takeoff.w-2550)} lb over 2,550 lb. Reduce the load and recheck fuel needs.`);
  if (bagA>120 || bagB>50) flag("Baggage area over limit","Keep A at or below 120 lb and B at or below 50 lb.");
  if (bagA+bagB>120) flag(`Bags · ${digits(bagA+bagB-120)} lb over`,
    `Combined baggage exceeds 120 lb by ${digits(bagA+bagB-120)} lb.`);
  for (const p of [takeoff,landing]) {
    p.normal=outside(p,limits.normal);
    p.utility=outside(p,limits.utility);
    if (p.normal==="forward"||p.normal==="aft")
      flag(`${p.name} CG too far ${p.normal}`, `${p.name} CG is ${p.normal} of the ${p.normal==="aft"?"47.3":fwd(p.w).toFixed(2)} in limit.`);
  }
  // Fuel burn is monotone. Below 1950 lb the forward bound is constant.
  // Above 1950 the forward-bound margin in moment is concave in weight.
  // The minimum over this burn therefore occurs at one of the endpoints.
  const utilIssue=rear+bagA+bagB>0 ? "Empty the rear seats and both baggage areas for utility loading." :
    ramp.w>2208 ? `Ramp weight is ${digits(ramp.w-2208)} lb over the 2,208 lb utility limit.` :
    takeoff.utility==="heavy" || landing.utility==="heavy" ?
      `Takeoff weight is ${digits(takeoff.w-limits.utility.weight)} lb over the 2,200 lb utility limit. Check the weight after taxi, even when the ramp weight fits.` :
    takeoff.utility || landing.utility ? "Both CG points must fit inside the dashed utility envelope." : "";
  const remaining=(fuel*LB_PER_GAL-taxiLb+flight.w)/LB_PER_GAL;
  return {rows:[...parts,ramp,taxi,takeoff,flight,landing],ramp,takeoff,landing,remaining,
    firstIssue,issues,normal:!issues.length,utility:!issues.length&&!utilIssue,utilIssue};
}
