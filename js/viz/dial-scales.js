// Needle and tick angles clockwise from 12 o’clock, in degrees.
export const airspeedAngle = v => v<30 ? -170+v*2/3 : -150+(v-30)*2;
export const verticalSpeedAngle = fpm => -90 + (fpm / 1000) * 85;
export const tachAngle = (rpm) => -135 + (rpm / 3500) * 270;

// Altitude and airspeed numbers travel with the tape. On the VSI the
// graduations stay put while the pointer travels up and down. Nav III
// Pilot’s Guide §2, Flight Instruments. All offsets are panel coordinates.
export const tapeY = (value, mark, interval) => 204+(value-mark)*30/interval;
export function tapeMarks(value, interval, min=-Infinity) {
  const marks=[];
  const mid=Math.floor(value/interval)*2;
  for(let tick=mid-8;tick<=mid+8;tick++){
    const n=tick*interval/2, y=tapeY(value,n,interval);
    if(n>=min&&y>=130&&y<=301)marks.push({value:n,y,major:tick%2===0});
  }
  return marks;
}
export const climbPointerY = fpm => 210-Math.min(2000,Math.max(-2000,fpm))*.039;
