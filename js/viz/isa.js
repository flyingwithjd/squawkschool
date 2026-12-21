// Standard troposphere. Geopotential feet, dry air, through 11 km only.
// Standard Atmosphere 1976, lower layer. Use one reference across lessons.
const t0=288.15, lapse=.0065*.3048, k=lapse/t0, exponent=5.2558797, p0=29.92126;
export const standardC=feet=>15-lapse*feet;
export const relativePressure=feet=>(1-k*feet)**exponent;
export const pressure=feet=>p0*relativePressure(feet);
export const height=p=>(1-(p/p0)**(1/exponent))/k;
export function dryAir(pa,celsius){
  const sigma=relativePressure(pa)*t0/(273.15+celsius);
  return {sigma,da:(1-sigma**(1/(exponent-1)))/k};
}
