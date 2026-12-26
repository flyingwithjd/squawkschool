// A light, orthographic high-wing outline for the magnified traffic view.
// Coordinates in feet, right, forward and up from the center of the plan.
// The position lamps and the airplane use exactly the same projection.
import {rad,line,poly,path,dot,group} from "./plot.js?v=9607af86fd";
import {steel,metal,edge,shadow} from "./drafting.js?v=9607af86fd";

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
  // When the airplane crosses the windshield to our right we see
  // its right side. Draw the near strut last, over the cabin.
  const sn=Math.sin(rad(heading)),cs=Math.cos(rad(heading)),side=sn<0?-1:1;
  const forward=cs<0;
  function wing(s){
    const root=[1.8*s,7.55,2.82],bend=[7.2*s,7.55,2.85],tip=[17.9*s,6.7,3.4];
    return draw([root,bend,tip,[18*s,3.4,3.1],[7*s,2.27,2.5],[1.8*s,2.27,2.53]],metal,1,fill)+
      draw([[2*s,7.55,2.62],[8*s,7.55,2.65],[17.9*s,6.7,2.97],[18*s,3.4,3.1]],metal,1)+
      bar([1.4*s,5,-1.3],[10*s,6.7,2.8],metal,1.45)+
      bar([1.8*s,2.98,2.6],[17.9*s,4,3.16],steel,.8);
  }
  function wheel(s){
    const nose=s===0, r=nose?3.48:4.15, center=20.6-r;
    const x=p([s*4.2,nose?9.95:3,0])[0];
    // Approximate a rounded tread with two half ellipses. The hub is
    // visible in profile and disappears when we look along the tread.
    const abeam=Math.abs(sn), rim=abeam*r, half=nose?1.52:1.77;
    const w=Math.hypot(rim,half*cs), cap=1.3+(r-1.3)*abeam;
    const tire=`M${-w} ${cap-r}a${w} ${cap} 0 0 1 ${2*w} 0v${2*(r-cap)}a${w} ${cap} 0 0 1 ${-2*w} 0Z`;
    const ax=half*.67*cs*side;
    const hub=abeam>.32?`<ellipse cx="${ax}" cy="0" rx="${rim*.49}" ry="${r*.51}" fill="#314860" stroke="${steel}" stroke-width=".8"/>`+
      dot(ax,0,.61,metal):path("M-.55 -2.65V2.65M.55 -2.65V2.65",edge,.56);
    const fork=nose?path(`M${-half*cs} 0L0 -5L${half*cs} 0`,metal,.8):"";
    const [u,v]=p(nose?[0,9.95,-.85]:[1.3*s,3.6,-1.12]);
    return line(u,v,x,center-(nose?4:0),steel,nose?2.25:2)+
      line(u,v,x,center-(nose?4:0),metal,.83)+
      group(path(tire,metal,.96,shadow)+hub+fork,x,center);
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
    draw([[.98*side,-3.1,1.54],[1.52*side,.28,2.09],[1.58*side,.54,.67],[1.08*side,-2.8,.83]],steel,.72,shadow)+
    draw([[1.64*side,.7,2.31],[1.7*side,6.14,2.36],[1.7*side,6.55,.6],[1.65*side,1.43,.6]],steel,.9,shadow)+
    bar([1.7*side,3.36,.6],[1.7*side,3.47,2.34])+
    draw([[1.69*side,3.5,.48],[1.62*side,3.6,-1.19],[1.61*side,6.5,-1.36],[1.68*side,6.55,.6]],edge,.76)+
    bar([1.46*side,8.23,-1.15],[1.45*side,8.23,.9],steel,.81)+
    (forward?
      draw([[-1.54,6.5,2.4],[1.54,6.5,2.4],[1.43,8.11,.94],[-1.43,8.11,.94]],metal,.87,shadow):
      draw([[-1.46,.7,2.37],[1.46,.7,2.37],[1.29,-1.4,1.63],[-1.29,-1.4,1.63]],steel,.9,shadow));
  const tail=draw([[0,-7,1],[0,-10.5,5.5],[0,-12.2,5.5],[0,-12.8,1],[0,-12.5,.4]],metal,1.1,fill)+
    bar([0,-11,5.5],[0,-11.6,1.3],steel,.92)+
    [-1,1].map(s=>draw([[0,-8.5,1.08],[5.7*s,-9.2,1.1],[5.68*s,-12,1.03],[0,-12.18,.8]],metal,1,fill)).join("");
  const prop=draw([[-.88,11.7,.56],[-.96,11.7,-.56],[-.67,12,-.81],[.67,12,-.81],[.96,11.7,-.56],[.88,11.7,.56]],steel,.9,fill)+
    bar([0,12,-2.8],[0,12,2.8],steel,1.24)+
    draw([[-.34,12,-.35],[0,12.87,.04],[.34,12,.35],[.34,12,-.35]],metal,.94,steel);
  return (forward?tail:prop)+wing(-side)+wheel(-side)+wheel(0)+fuse+
    wheel(side)+wing(side)+(forward?prop:tail);
}
