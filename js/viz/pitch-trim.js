// Compare otherwise identical examples in level flight. The two aerodynamic
// forces here stand in for a wing/body resultant and a conventional tail.
// Omit thrust offsets and any separate aerodynamic couples. Illustrative stations
// and damping only. Never use this to calculate forces or predict handling.
export const airplaneWeight=1950;
const forward=35, aft=47.3; // 172S normal category at this weight only
export const wingStation=50.5, tailStation=235;
export function levelTrim(v) {
  const station=forward+v*(aft-forward);
  const wingArm=wingStation-station, tailArm=tailStation-station;
  // Take moments about the CG. Weight's arm is zero. For zero net force
  // wing = weight + downforce. For zero moment wing*wingArm = downforce*tailArm.
  const down=airplaneWeight*wingArm/(tailArm-wingArm);
  return {station,wingArm,tailArm,down,wing:airplaneWeight+down,outside:v<0 || v>1};
}

// Demonstrate the same pitch displacement, then let go. The coefficients
// exaggerate the comparison for teaching. These are not measured 172S rates.
export const gustPeak=.8, gustWindow=8;
export const gustEnd=v=>5+3*v;
const smooth=u=>u*u*(3-2*u);
export function gustResponse(v,t) {
  if(v<0 || v>1)return null;
  const end=gustEnd(v);
  if(t<=0 || t>=end)return 0;
  if(t<=gustPeak)return 8*smooth(t/gustPeak);
  // The nose has zero pitch rate at the peak. Each subsequent crossing of
  // trim is part of the swing, so the animation ends by time, not by angle.
  const dt=t-gustPeak, damp=1.04-.54*v, w=3.13-.78*v;
  const wave=Math.cos(w*dt)+damp/w*Math.sin(w*dt);
  return 8*wave*Math.exp(-damp*dt)*smooth(Math.min(1,(end-t)/.6));
}
