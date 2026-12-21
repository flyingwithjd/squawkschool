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

// Illustrate two stable responses to the same nose-up disturbance, and let
// the amplitude decay through multiple cycles, including each zero crossing.
export function gustResponse(v,t) {
  if (levelTrim(v).outside) return null;
  const envelope=8*Math.exp(-(1.5-.98*v)*t);
  if (envelope<.08) return 0;
  return envelope*Math.cos((3.2-v)*t);
}
