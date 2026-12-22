// Weather cross sections. All distances in these figures are schematic.
// Layer outlines stay fixed as the controls move to make comparisons easy.
import { dim, ink, blue, green, line, path, dot, group, box, many, poly } from "./plot.js?v=d1044e3f4b";
import { steel,metal,edge,shadow,halo,pine,hangar,ridges } from "./drafting.js?v=d1044e3f4b";

export function cumulus(x,y,z=1,storm=false) {
  const fill=storm?"#243651":"#314b67";
  return group(
    path("M-40 0Q-46 -3 -41 -8Q-40 -10 -35 -10Q-33 -18 -23 -17Q-23 -22 -17 -22C-16 -35 -6 -37 1 -35C9 -35 14 -27 13 -22C21 -27 27 -20 28 -14C31 -16 37 -13 37 -9Q46 -8 44 -3L42 0Z",metal,1.35,fill)+
    path("M-41 -4C-36 -9 -31 -7 -30 -4C-28 -12 -22 -14 -17 -12C-11 -19 -2 -19 3 -12C8 -17 18 -16 21 -8Q28 -10 31 -5Q38 -9 43 -5L42 -1H-40Z","#6584a4",.8,"#233951")+
    path("M-23 -17Q-18 -19 -16 -15M13 -22Q9 -20 10 -17M-17 -21Q-12 -25 -8 -21M-11 -28Q-5 -37 4 -31M-33 -11Q-30 -16 -25 -15",ice,.95)+
    path("M-38 -4H-13M-20 -7H-4M7 -9H18M21 -4H39M-10 -2H23",steel,.65),
    x,y,0,z);
}
const ice="#b5d2ea";
export function layer(x,y,w,h=23,c=steel) {
  // Broken ragged top with a shared, readable base.
  const pts=Array.from({length:38},(_,i)=>[+(w*i/37).toFixed(2),+(y-h*(.71+.11*Math.cos(i*1.63)+.18*Math.sin(i*.58))).toFixed(2)]);
  return group(path(poly(pts)+`L${w} ${y}H0Z`,c,1,"#2a425b")+
    many(14,i=>line(Math.min(w-6,i*w/15),y-3-i%4*2,Math.min(w,(i+1.5)*w/15),y-3-i%4*2,steel,.7))+
    line(0,y,w,y,metal,1.4),x,0);
}
export function strip(y=165) {
  return ridges(y,28)+pine(12,y,.8)+pine(21,y,.56)+pine(54,y,.63)+pine(66,y,.47)+hangar(72,y,.83)+
    path(`M112 ${y}v-10l-2 -5h12l-2 5v10M110 ${y-14}h12M114 ${y-17}h4M116 ${y-17}v-5`,metal,.9,shadow)+
    halo(116,y-22,5,"#ff9273")+pine(316,y,.75)+pine(309,y,.43)+pine(342,y,.75)+
    path(`M0 ${y}H360V${y+6}H0Z`,edge,.8,"#182638")+line(126,y,294,y,steel,2)+
    many(16,i=>dot(132+10.4*i,y,1.05,(i===0||i===15)?green:dim));
}
// A distant view along the pavement, cropped just short of the near end.
// Project light stations, paint and both shoulders with the same depth.
export function valleyStrip(x,top,bottom,night=false,width=58){
  const height=(bottom-top)*1.25;
  const at=(i,f=0)=>{
    const z=1/(1+4*i/12);
    return [x+width/2*f*z,top+height*(z-.2)];
  };
  const band=(i,j,s,w)=>poly([at(i,s-w),at(i,s+w),at(j,s+w),at(j,s-w)])+"Z";
  const sides=[-1,1].map(s=>path(band(0,12,s*.94,.017),"none",0,steel)+
    many(10,j=>{
      const i=(j+.4)*1.18,r=1/(1+i/3);
      const [a,b]=at(i,s*1.06);
      return (night?halo(a,b,4.7*r,ink):"")+dot(a,b,.37+.79*r,night?ink:steel);
    })).join("");
  // Seen from above the pavement, the far end shows red toward us.
  const stop=night?many(6,i=>dot(...at(12,(i-2.5)*.39),.78,"#ff9382")):"";
  return path(band(0,12,0,1.35),"none",0,"#152637")+
    path(band(0,12,0,1),edge,.8,"#26394e")+
    path(many(12,i=>band(i+.1,i+.69,0,.046)),"none",0,ink)+sides+stop;
}

export function snow(x,y,z=1) {
  return group(many(3,i=>group(path("M-4 0H4M-3 -1L-2 0 -3 1M3 -1L2 0 3 1",metal,.8),0,0,i*60)),x,y,0,z);
}
export const drop=(x,y,z=1,c=blue)=>group(path("M0 -4Q4 1 0 3Q-4 2 0 -4Z",c,.8,c+"66"),x,y,0,z);
export function mist(x,y) {
  return many(18,i=>line(x+((17*i)%103),y-i%6*3,x+16+((17*i)%103),y-i%6*3,metal,1.05));
}
export function sea(x,y,w) {
  return box(x,y,w,10,"#1e3d56","none",0)+
    many(18,i=>line(x+(i*37)%(w-17),y+1+(i%4)*2,x+(i*37)%(w-17)+13,y+1+(i%4)*2,steel,.6))+
    line(x,y,x+w,y,blue,1);
}
