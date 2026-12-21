// A light, orthographic high-wing outline for the magnified traffic view.
// Coordinates in feet, right, forward and up from the center of the plan.
// The position lamps and the airplane use exactly the same projection.
import {rad,line,poly,path,box,group} from "./plot.js?v=c7741bf882";
import {steel,metal,edge,shadow} from "./drafting.js?v=c7741bf882";

export const lamps={
  red:[-18,5.15,3.17],green:[18,5.15,3.17],white:[0,-12.7,1.3]
};
export function profileProject(heading){
  const sn=Math.sin(rad(heading)),cs=Math.cos(rad(heading));
  return ([right,forward,up])=>[+((cs*right+sn*forward)*5.55).toFixed(2),+(-up*5.55).toFixed(2)];
}
export function trafficProfile(heading){
  const p=profileProject(heading);
  const draw=(a,c=steel,w=1,f="none")=>path(poly(a.map(p))+(f!=="none"?"Z":""),c,w,f);
  const bar=(a,b,c=steel,w=1)=>line(...p(a),...p(b),c,w);
  const fill="#15273a";
  const side=Math.sin(rad(heading))>0?-1:1;
  function wing(s){
    const root=[1.8*s,7.55,2.82],bend=[7.2*s,7.55,2.85],tip=[17.9*s,6.7,3.4];
    return draw([root,bend,tip,[18*s,3.4,3.1],[7*s,2.27,2.5],[1.8*s,2.27,2.53]],metal,1,fill)+
      draw([[2*s,7.55,2.62],[8*s,7.55,2.65],[17.9*s,6.7,2.97],[18*s,3.4,3.1]],metal,1)+
      bar([1.4*s,5,-1.3],[10*s,6.7,2.8],metal,1.45)+
      bar([1.8*s,2.98,2.6],[17.9*s,4,3.16],steel,.8);
  }
  function gear(s){
    const [x,y]=p([4.2*s,3,-3]);
    return bar([1.3*s,3.6,-1.2],[4.2*s,3,-3],metal,1.7)+
      box(x-2.5,y-3.1,5,7,shadow,steel,2.2);
  }
  const stations=[
    [-12.5,.25,.68,1.16],[-9,.66,.28,1.23],[-3,1.26,-.22,1.65],
    [1,1.68,-1.2,2.52],[6.5,1.68,-1.42,2.62],[8.15,1.48,-1.29,.94],
    [11.6,1.05,-.89,.66],[12.25,.52,-.57,.52]
  ];
  const spine=(s,h)=>stations.map(([z,w,l,t])=>[w*s,z,h?t:l]);
  const fuse=draw([...spine(side,true),...spine(-side,true).reverse()],steel,.9,fill)+
    draw([...spine(side,true),...spine(side,false).reverse()],metal,1,fill)+
    draw([...spine(side,false),...spine(-side,false).reverse()],metal,1,fill)+
    draw(stations.map(([z,w,l,t])=>[w*side,z,l+(t-l)*.46]),edge,1)+
    draw([[-1.54,6.5,2.4],[1.54,6.5,2.4],[1.43,8.11,.94],[-1.43,8.11,.94]],steel,.9,shadow)+
    draw([[1.64*side,.5,2.31],[1.7*side,6.14,2.36],[1.7*side,6.55,.6],[1.65*side,1.43,.6]],steel,.9,shadow)+
    bar([1.7*side,3.36,.6],[1.7*side,3.47,2.34])+
    draw([[-1.46,.7,2.37],[1.46,.7,2.37],[1.29,-1.4,1.63],[-1.29,-1.4,1.63]],steel,.9,shadow)+
    bar([0,9.95,-.94],[0,9.95,-3],metal,1.8)+group(box(-2.6,-3,5.2,7,shadow,steel,2.4),...p([0,9.95,-3]));
  const tail=draw([[0,-7,1],[0,-10.5,5.5],[0,-12.2,5.5],[0,-12.8,1],[0,-12.5,.4]],metal,1.1,fill)+
    bar([0,-11,5.5],[0,-11.6,1.3],steel,.92)+
    [-1,1].map(s=>draw([[0,-8.5,1.08],[5.7*s,-9.2,1.1],[5.68*s,-12,1.03],[0,-12.18,.8]],metal,1,fill)).join("");
  const prop=bar([0,12,-2.8],[0,12,2.8],steel,1.2)+
    bar([-.65,12.3,0],[.65,12.3,0],metal,2.1);
  const forward=Math.cos(rad(heading))<0;
  return (forward?tail:prop)+wing(-side)+gear(-side)+fuse+gear(side)+wing(side)+(forward?prop:tail);
}
