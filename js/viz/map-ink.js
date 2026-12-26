// Original, fictional features used as pilotage cues. The lines depict
// relative positions for the exercise. No chart tiles or online map service.
import { ink, dim, line, path, group, dot, label, many } from "./plot.js?v=ca0d48736e";
import { metal, steel, shadow } from "./drafting.js?v=ca0d48736e";

export const river = (d,w=5)=>path(d,"#4b789a",w+1.6)+path(d,"#1b4160",w);
export const road = (d,w=1.4)=>path(d,"#526477",w+1.4)+path(d,"#142639",w);
export const town = (x,y,z=1,r=0)=>group(
  path("M-23 -11H-6V-21H10V-15H28V-4H34V12H22V23H-6V17H-27V3H-23Z","#4c5665",1,"#343943")+
  path("M-18 -6H28 M-22 1H29 M-26 8H23 M-21 15H18 M-12 -10V17 M-4 -17V21 M4 -17V21 M12 -13V21 M20 -13V17","#6e6d69",.7)+
  path("M-26 3H35 M1 -21V23","#a09b87",1.2),x,y,r,z);
export function hills(x,y,z=1,r=0,c="#485865") {
  return group(many(6,i=>group(
    path("M-72 -19C-60 -26 -23 -33 -28 -53Q-27 -70 12 -51Q40 -33 57 -28T79 3Q68 32 37 32C24 30 26 65 -8 57L-35 51Q-41 45 -61 40Q-100 19 -72 -19Z",c,i?1:1.25,i%2?"#827f6611":"#827f6619"),i,i*.56,0,1-.145*i))+
      path("M-5 3L1 -5 6 4Z",steel,1),x,y,r,z);
}
export const runwayIcon=(x,y,angle=55,c=ink,r=10)=>group(
  dot(0,0,r,shadow,c,1.3)+group(line(0,-r+2,0,r-2,c,3),0,0,angle),x,y);
export const compassNorth=(x,y,z=1)=>group(
  path("M0 -14L8 7 0 3 -8 7Z",metal,1.4,"#17273c")+path("M0 -14V3L-8 7Z",metal,1,metal)+
  label(0,23,"N",metal,"middle",14),x,y,0,z);
export const lake=(x,y,z=1,r=0)=>group(
  path("M-24 -16L-10 -20 -2 -15 7 -16 9 -8 16 -7Q20 -10 27 -4L34 3 29 6 23 4 22 8 16 12 12 23 6 16 4 10 -3 8 -17 2 -25 5 -35 -4 -25 -5Z","#638bb3",1,"#204666")+
  path("M-22 -12H-14M-6 0H1M10 8H14M12 5H24M-10 -6H7",steel,.6),x,y,r,z);
export const mastIcon=(x,y,z=1,c=dim)=>group(
  path("M-7 0H7L0 -17Z M-4 -19L-8 -24 M0 -20V-27M4 -19L9 -24",c,1.35)+dot(0,-17,1.3,c),x,y,0,z);
export function mapBackground(variant=0) {
  const dx=(variant%3)*24;
  const backdrop=hills(329,102,.78,31)+hills(295,39,.51,73)+hills(37,167,.64)+
    river("M120 -6Q113 29 138 57T143 96Q129 119 153 144T166 215",4)+
    river("M123 36Q92 42 86 74T44 96L-10 116",1.5)+
    road("M24 -8L44 49 83 55 125 89 179 90 203 134 226 158 280 164 328 216")+
    road("M-9 152L59 124 94 123 125 90 124 48 163 29 235 26 316 -3",1)+
    town(63,49,.62,9)+town(222,155,.65,-18)+lake(88+dx,171,.68,7)+mastIcon(313,112,.75);
  return variant%2?`<g transform="translate(360 0) scale(-1 1)">${backdrop}</g>`:backdrop;
}

// Equal dashes in depth project to progressively shorter and narrower
// marks toward the crest. Use the same projection for the field rows.
export function roadView(crest,bottom,cx,offset,far=6,near=109) {
  const vanish=crest-(bottom-crest)*far/(near-far);
  const depth=d=>vanish+(bottom-4-vanish)/(1+.43*d);
  const point=(y,f)=>{
    const t=(y-crest)/(bottom-crest);
    return `${cx+offset*t+(far+(near-far)*t)*f} ${y}`;
  };
  const paint=(a,b,left,right,c)=>path(`M${point(a,left)}L${point(a,right)} ${point(b,right)} ${point(b,left)}Z`,"none",0,c);
  return many(11,j=>[-1,1].map(s=>path(`M${point(crest,s*(1.18+j*.16))}L${point(bottom,s*(1.18+j*.16))}`,"#2b4c50",.95)).join(""))+
    paint(crest,bottom,-1.06,1.06,"#232f3c")+paint(crest,bottom,-1,1,"#39485a")+
    [-1,1].map(s=>paint(crest,bottom,s*.951,s*.97,"#abc0d7")).join("")+
    many(14,j=>paint(depth(j+.37),depth(j),-.019,.019,"#e2ebf6"));
}
