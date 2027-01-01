import {rad,path,line,dot,group,many,ink,blue,gold,bg} from "./plot.js?v=026efb1c50";
import {steel,metal,edge,shadow} from "./drafting.js?v=026efb1c50";

// Orthographic 3D. X right, Y down, Z out of the clock face toward the
// student. Spin is local to the wheel. The fixed reference ring never spins.
const {sin,cos}=Math;
export function viewAt(degrees){
  // Orbit on a diagonal. The push arrow always projects into the gap
  // between two clock positions, even on the lower half of the ring.
  const c=cos(rad(degrees)), b=sin(rad(degrees))*Math.SQRT1_2, a=(1-c)/2;
  return (x,y,z=0)=>[x-a*(x+y)+b*z,y-a*(x+y)+b*z,c*z-b*(x+y)];
}
export function wheelFrame(away,tilt){
  // Rotate about the diameter through the push. Only the component
  // perpendicular to that diameter moves into or out of the clock face.
  const a=rad(away*90),u=sin(a),v=-cos(a),t=rad(tilt);
  return (x,y,z=0)=>{
    const d=x*u+y*v, q=d*(cos(t)-1)+z*sin(t);
    return [x+q*u,y+q*v,z*cos(t)-d*sin(t)];
  };
}
export const xy=([x,y])=>[x,y];
export function matrix(project,z=0){
  return `matrix(${xy(project(1,0))} ${xy(project(0,1))} ${xy(project(0,0,z))})`;
}

const slots=many(6,i=>group(
  path("M-8 -22L-19 -48Q-20 -52 -16 -53Q0 -58 16 -53Q20 -52 19 -48L8 -22Q0 -25 -8 -22Z",steel,1,shadow)+
  path("M-18 -47L-8 -22Q0 -25 8 -22L18 -47",edge,2.4)+
  path("M-16 -53Q0 -58 16 -53",metal,.95)+
  dot(0,-64,2.4,bg,metal,.75)+line(-1.2,-63,1.2,-65,steel,.8),
  0,0,i*60));
const dial=dot(0,0,79,"#354f69",metal,1.3)+
  dot(0,0,76,"#193249",steel,1)+dot(0,0,68,"#496782",metal,1)+
  dot(0,0,60,"#233d57",bg,1.2)+dot(0,0,58,"#334e6b",steel,1)+slots+
  many(60,i=>group(line(0,-75,0,i%5?-72:-69,i%5?steel:ink,1.15),0,0,i*6))+
  path("M-5 -77H5L4 -68H-4Z",gold,1,gold)+
  dot(0,0,24,"#172b40",metal)+dot(0,0,20,"#3b536f",steel)+
  many(6,i=>group(dot(0,-16,1.9,bg,steel,.7),0,0,i*60+30));

// Build once. Animate the projected rims and spindle without replacing
// the SVG, the controls or the screen-reader description on every frame.
const cylinder=(r,from,to,color,face)=>`<g data-cylinder="${r} ${from} ${to}">
  <path fill="${color}" stroke="${steel}" stroke-width="1" />
  <path fill="none" stroke="${shadow}" stroke-width="${r>10?1.6:1}" />
  <path fill="none" stroke="${metal}" stroke-width=".8" />
  <g>${face}</g></g>`;
export const rotor=`<g data-rotor>`+
  cylinder(6,-67,-9,"#314962",dot(0,0,6,steel))+
  cylinder(79,-11,11,"#23394e",`<g data-spin>${dial}</g>`)+
  cylinder(13,11,20,"#1e334b",dot(0,0,13,"#506e87",metal)+dot(0,0,10,shadow,steel))+
  cylinder(6,20,63,"#50728e",dot(0,0,6,"#28425d",ink)+dot(0,0,3,shadow,blue))+
  '</g>';

export function mountRotor(parent){
  const parts=Array.from(parent.querySelectorAll("[data-cylinder]"),part=>{
    const [r,from,to]=part.dataset.cylinder.split(" ").map(Number);
    const [side,groove,shine,face]=part.children;
    return (project,angle)=>{
      // The two tangent edges bound the visible half of a cylinder.
      const x=r*cos(angle),y=r*sin(angle);
      const edgeAt=(s,z)=>xy(project(s*x,s*y,z));
      const [ux,uy]=xy(project(1,0)),[vx,vy]=xy(project(0,1));
      const minor=r*(ux*vy-vx*uy);
      const [tx,ty]=edgeAt(1,0);
      const arc=`A${r} ${minor} ${Math.atan2(ty,tx)*180/Math.PI} 0 `;
      side.setAttribute("d",`M${edgeAt(1,from)}${arc}1 ${edgeAt(-1,from)}L${edgeAt(-1,to)}${arc}0 ${edgeAt(1,to)}Z`);
      const stripe=z=>`M${edgeAt(1,z)}${arc}1 ${edgeAt(-1,z)}`;
      const rail=f=>`M${xy(project(x*f,y*f,from))}L${xy(project(x*f,y*f,to))}`;
      groove.setAttribute("d",r>10?stripe(from+3)+stripe(to-3):rail(.5));
      shine.setAttribute("d",r>10?stripe(from+1.2)+stripe(to-1.2):rail(-.5));
      face.setAttribute("transform",matrix(project,to));
    };
  });
  return project=>{
    const angle=Math.atan2(project(0,1)[2],project(1,0)[2])-Math.PI/2;
    for(const update of parts)update(project,angle);
  };
}
