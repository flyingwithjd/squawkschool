// Fixed-protractor plotter over a meridian. With the straightedge along a
// line of bearing B (0–180), the meridian crosses the arc at 180−B degrees
// counterclockwise from the right-hand end of the edge.
import {choice,range,trial,label,box,line,dot,path,group,arrow,many,rad,deg,ink,dim,muted,gold,blue,green,bg} from "./plot.js?v=c2f8d58401";

const C=[180,127],R=122,chart="#10201a",off="#8a9db3";
const f=n=>+n.toFixed(1);
const halo=(x,y,t,c,sz=13)=>label(x,y,t,c,"middle",sz).replace("<text ",`<text stroke="#16304a" stroke-width="4" paint-order="stroke" stroke-linejoin="round" `);
const dir=tc=>["north","northeast","east","southeast","south","southwest","west","northwest"][Math.round(tc/45)%8];

function plotter(tc,reveal){
  const B=tc%180,west=tc>=180,rot=B-90;
  const at=(a,r)=>{const t=rad(rot-a);return [f(C[0]+r*Math.cos(t)),f(C[1]+r*Math.sin(t))];};
  const u=[Math.sin(rad(tc)),-Math.cos(rad(tc))];
  const P=k=>[f(C[0]+u[0]*k),f(C[1]+u[1]*k)];
  let s=box(0,0,360,280,chart,"none",0);
  s+=path("M0 200Q50 180 70 220T120 252",'#26432f',2)+path("M270 0Q280 40 320 42T360 62",'#26432f',2)+path("M0 40Q40 50 60 0",'#26432f',2);
  let body=path(`M${-R} 0A${R} ${R} 0 0 1 ${R} 0Z`,blue,1.5,"#16304a")+box(-128,0,256,18,"#16304a",blue,3);
  body+=many(35,i=>{const a=(i+1)*5,L=a%10?4:a%30?7:9,c=Math.cos(rad(a)),n=-Math.sin(rad(a));return line(f(R*c),f(R*n),f((R-L)*c),f((R-L)*n),ink,a%30?1:1.8);});
  body+=path(`M-82 0A82 82 0 0 1 82 0`,muted,1);
  body+=many(25,i=>line(-120+i*10,0,-125+i*10,i%5?5:10,dim,1));
  s+=group(body,C[0],C[1],rot);
  s+=line(C[0],0,C[0],252,ink,1.6);
  s+=line(...P(-120),...P(120),gold,3)+arrow(...P(110),...P(134),gold,3,13)+dot(...P(-120),5,gold);
  for(let a=30;a<=150;a+=30){
    const e=180-a;
    const [x1,y1]=at(a,99),[x2,y2]=at(a,65);
    s+=halo(x1,f(y1+5),String(e),reveal?(west?off:green):ink)+halo(x2,f(y2+5),String(e+180),reveal?(west?green:off):blue);
  }
  s+=dot(C[0],C[1],5,bg,ink,2);
  s+=box(0,252,360,28,bg,"none",0)+line(0,252,360,252,muted,1);
  s+=label(90,271,"Outer scale →",reveal?(west?off:green):ink,"middle",14)+label(270,271,"← Inner scale",reveal?(west?green:off):blue,"middle",14);
  // North marker goes in the corners the plotter leaves free.
  const left=B<90;
  s+=label(left?344:16,22,"N ↑",ink,left?"end":"start",14);
  return s;
}

function courseCase(tc){
  const rec=(tc+180)%360,mir=(360-tc)%360,B=tc%180;
  return trial(plotter(tc,false),`A plotter lies on a course line with the arrow pointing ${dir(tc)}. The meridian crosses the outer scale at ${B} and the inner scale at ${B+180}.`,
    "Follow the arrow. What is the true course?",deg(tc),
    `The arrow points ${dir(tc)}, so read the ${tc<180?"outer":"inner"} scale where the meridian crosses it.`,
    [deg(rec),"That is the reciprocal. You read the scale for the opposite direction."],
    [deg(mir),"That counts the wrong way. Plotter scales increase counterclockwise."]);
}
const cases=[50,250,130,320,100,220,70,290];

export default {
  name:"Reading a plotter",height:280,
  source:"PHAK 16 · Simplified example. Follow the directions printed on your own plotter.",
  controls:[range("b","Turn the line",30,150,5,60,v=>deg(v)+" / "+deg(v+180)),choice("d","Fly toward",["East","West"])],
  scene({b,d}){
    const tc=b+d*180;
    return {art:plotter(tc,true),desc:`Plotter on a ${deg(tc)} course. The meridian crosses ${b} on the outer scale and ${b+180} on the inner scale.`,
      title:`True course ${deg(tc)}`,
      why:`The meridian crosses ${deg(b)} and ${deg(b+180)}. You’re flying ${dir(tc)}, so read the ${d?"inner":"outer"} scale. The other number is your course home.`};
  },
  check:n=>courseCase(cases[n%cases.length]),
};
