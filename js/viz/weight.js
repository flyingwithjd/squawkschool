// C172S practice only. Section 2 limits, Section 6 Fig 6-5 arms.
// This is our own load. Keep the eight pounds at station 48 unrounded.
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
export const maxBurn=fuel=>Math.max(0,Math.floor((fuel*LB_PER_GAL-TAXI)/LB_PER_GAL));
const phase=(name,w,m)=>({name,w,m,cg:m/w});
export function outside(p,rule) {
  if (p.w>rule.weight) return "heavy";
  if (p.cg<fwd(p.w)-1e-9) return "forward";
  if (p.cg>rule.aft+1e-9) return "aft";
  return "";
}

export function loading(v) {
  const {empty,index,front,rear,bagA,bagB,fuel,burn}=v;
  // The editable sample has an explicit exercise range. Blank input during
  // editing must clear the previous solution, never become a zero load.
  if (!(empty>=1500 && empty<=2200 && index>=45 && index<=110 && Number.isInteger(empty)))
    return {error:"Use 1,500–2,200 whole pounds and a moment index of 45–110 for this exercise. Select Sample to reset."};
  if (![front,rear,bagA,bagB,fuel,burn].every(n=>Number.isFinite(n)&&n>=0))
    return {error:"Use nonnegative weights and fuel amounts."};
  if (!front) return {error:"Include the pilot in the front seat load."};
  if (fuel>53) return {error:"This example holds up to 53 gallons of usable fuel."};
  if (fuel*LB_PER_GAL<=TAXI) return {error:"Add fuel. Start, taxi and runup alone use 8 lb in this example."};
  if (burn>maxBurn(fuel)) return {error:"The planned fuel burn exceeds the usable fuel after taxi."};

  const item=(name,w,arm)=>({name,w,cg:arm,m:w*arm});
  const parts=[phase("Empty",empty,index*1000),item("Front",front,ARM.front),
    item("Rear",rear,ARM.rear),item("Bag A",bagA,ARM.bagA),item("Bag B",bagB,ARM.bagB),
    item("Fuel",fuel*LB_PER_GAL,ARM.fuel)];
  const total=k=>parts.reduce((n,x)=>n+x[k],0);
  const ramp=phase("Ramp",total("w"),total("m"));
  const taxi=item("Start + taxi",-TAXI,ARM.fuel), flight=item("In flight",-burn*LB_PER_GAL,ARM.fuel);
  const takeoff=phase("Takeoff",ramp.w+taxi.w,ramp.m+taxi.m);
  const landing=phase("Landing",takeoff.w+flight.w,takeoff.m+flight.m);
  const issues=[];
  const excess=ramp.w-2558;
  if (excess>0) issues.push(`Remove ${digits(excess)} lb or more. Ramp and takeoff weights both exceed their limits.`);
  if (bagA>120 || bagB>50) issues.push("Keep A at or below 120 lb and B at or below 50 lb.");
  if (bagA+bagB>120) issues.push(`Combined baggage exceeds 120 lb by ${digits(bagA+bagB-120)} lb.`);
  for (const p of [takeoff,landing]) {
    p.normal=outside(p,limits.normal);
    p.utility=outside(p,limits.utility);
    if (p.normal==="forward"||p.normal==="aft")
      issues.push(`${p.name} CG is ${p.normal} of the ${p.normal==="aft"?"47.3":fwd(p.w).toFixed(2)} in limit.`);
  }
  // Fuel burn is monotone. Below 1950 lb the forward bound is constant.
  // Above 1950 the forward-bound margin in moment is concave in weight.
  // The minimum over this burn therefore occurs at one of the endpoints.
  const utilIssue=rear+bagA+bagB>0 ? "Empty the rear seats and both baggage areas for utility loading." :
    ramp.w>2208 ? "Utility limits are 2,208 lb at the ramp and 2,200 lb at takeoff and landing." :
    takeoff.utility || landing.utility ? "Both CG points must fit inside the dashed utility envelope." : "";
  const remaining=(fuel*LB_PER_GAL-TAXI+flight.w)/LB_PER_GAL;
  return {rows:[...parts,ramp,taxi,takeoff,flight,landing],ramp,takeoff,landing,remaining,
    issues,normal:!issues.length,utility:!issues.length&&!utilIssue,utilIssue};
}
