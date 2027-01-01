// Angles are bearings measured clockwise in a single north reference.
// Flight path runs up the page. A positive crosswind comes FROM the right.
const rad = Math.PI / 180;
export const circle = degrees => (degrees % 360 + 360) % 360;
export const bearing = value => String(circle(Math.round(value)) || 360).padStart(3,"0") + "°";
export const runway = degrees => String((Math.round(circle(degrees) / 10) % 36) || 36).padStart(2,"0");
const clean = value => Math.abs(value) < 1e-8 ? 0 : value;

// Keep the displayed component on the same side of the limit as the
// comparison. At 45° a 17 kt wind gives 12.02 kt across a 12 kt limit.
export function windKnots(value,limit) {
  const kt=Math.abs(value), rounded=Math.round(kt*10+1e-8)/10;
  return (rounded===limit&&clean(kt-limit)!==0?kt.toFixed(2):rounded)+" kt";
}

export function windTriangle(course, from, kt, tas) {
  const angle = circle(from - course + 180) - 180;
  const cross = clean(kt * Math.sin(angle * rad));
  const head = clean(kt * Math.cos(angle * rad));
  // Sliders keep TAS higher than peak wind speed.
  const correction = Math.asin(cross / tas);
  const along = tas * Math.cos(correction);
  const heading = circle(course + correction / rad);
  return {angle, cross, head, along, correction: correction / rad, heading, gs: along - head};
}

// Decode a winds and temperatures aloft group. An unsigned temperature is negative.
export function windGroup(code){
  const direction=+code.slice(0,2), fast=direction>36, tail=code.slice(4);
  return {direction:code.startsWith("9900")?null:(direction-(fast?50:0))*10,
    variable:code.startsWith("9900"),knots:code.startsWith("9900")?null:+code.slice(2,4)+(fast?100:0),
    temp:tail?(tail.match(/^[+-]/)?Number(tail):-Number(tail)):null};
}
