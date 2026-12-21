// Training airports at sea level. Each cross section runs from the airport
// outward. [inner radius NM, outer radius NM, floor ft MSL, top ft MSL].
// E denotes a surface area and the adjacent lowered Class E floor.
export const layers={
  B:[[0,10,0,10000],[10,20,3000,10000],[20,30,6000,10000]],
  C:[[0,5,0,4000],[5,10,1200,4000]],
  D:[[0,4,0,2500]],
  E:[[0,4,0,1200],[4,7,700,1200]]
};
