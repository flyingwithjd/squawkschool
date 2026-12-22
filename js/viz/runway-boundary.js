// North-up exercises at a mid-runway access to 9–27. Enlarge sign faces
// for legibility. AIM 2-3-5, 2-3-8 and 2-3-9. AC 150/5340-18H 1.13.4.
import {group,box,line,path,many} from "./plot.js?v=c7741bf882";
import {overhead,shadow} from "./drafting.js?v=c7741bf882";

const yellow="#ffdc51",black="#080d16";
const face=(x,s,c)=>`<text x="${x}" y="5" font-family="Arial, sans-serif" font-size="14" font-weight="700" text-anchor="middle" fill="${c}">${s}</text>`;

export function alphaSign(x,y,leaving=false,scale=1){
  // Face the leaving pilot with the optional yellow runway boundary sign.
  // On the way in, the black location panel is outboard (here, on the left).
  const sign=leaving ?
    box(-36,-10,72,20,yellow,black,1)+
    many(2,i=>line(-35,-5.3+3.5*i,35,-5.3+3.5*i,black,1.8)+
      many(4,j=>line(-32+j*17,1.8+i*3.5,-19+j*17,1.8+i*3.5,black,1.8))):
    box(-36,-11,72,22,black,black,1)+box(-35,-10,20,20,black,yellow,1)+
    face(-25,"A",yellow)+box(-14,-10,49,20,"#b7262c","none",0)+face(10.5,"9–27","#fffaf4");
  return group(sign,x,y,0,scale);
}

export function holdLines(cx,first,width,step){
  // In both north-up views the dashed pair stays nearest the runway.
  const left=cx-width/2;
  return many(4,i=>line(left,first+step*i,left+width,first+step*i,yellow,.52*step,i<2?`${step*1.42} ${step*.93}`:""));
}

export function taxiTrainer(x,y,w,heading=0){
  // Hide the paint under the airframe while keeping the checklist linework.
  // The prop and tail span roughly 60 percent of the requested image width.
  const mask="M0 -29Q3 -29 3.7 -24L4.5 -14L39 -11.5V-6L4.5 -4.5L1.5 20.5L12 21V26H1L0 29L-1 26H-12V21L-1.5 20.5L-4.5 -4.5L-39 -6V-11.5L-4.5 -14L-3.7 -24Q-3 -29 0 -29Z";
  return group(group(path(mask,shadow,3,shadow),.9,2.3)+
    path(mask,"#14243b",1,"#14243b")+overhead(0,0,100).repeat(3),x,y,heading,w/100);
}
