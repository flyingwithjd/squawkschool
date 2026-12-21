// Needle and tick angles clockwise from 12 o’clock, in degrees.
export const airspeedAngle = v => v<30 ? -170+v*2/3 : -150+(v-30)*2;
export const tachAngle = (rpm) => -135 + (rpm / 3500) * 270;
