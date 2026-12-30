// Plan-view aircraft sprites are vector drawings, not rotated emoji.
// Keep the pilot at the nose and the left/right position lights correct.
import {TAU,dot,box,line} from "./aerodrome.js?v=9d820b70d9";
const outline="#091522";
const fuse="M0 -36 Q4 -36 5 -32 L6 -16 Q7 -13 7 -8 L6 4 Q5 14 2 28 L1 35 Q0 37 -1 35 L-2 28 Q-5 14 -6 4 L-7 -8 Q-7 -13 -6 -16 L-5 -32 Q-4 -36 0 -36Z";
const longWing="M-46 -12 Q-46 -14 -44 -14 L44 -14 Q46 -14 46 -12 L46 -3 Q46 0 43 0 L25 3 L-25 3 L-43 0 Q-46 0 -46 -3Z";
const tapered="M-46 -4 L-8 -13 L8 -13 L46 -4 L46 4 L8 5 L-8 5 L-46 4Z";
const fastWing="M-45 2 L-6 -15 L6 -15 L45 2 L45 9 L28 7 L5 1 L-5 1 L-28 7 L-45 9Z";
const tail="M-16 27 L-3 23 L3 23 L16 27 L16 32 L2 31 L-2 31 L-16 32Z";
const cockpit="M-5.6 -15 Q0 -21 5.6 -15 L5 0 Q4 3 0 6 Q-4 3 -5 0Z";
const paths=new Map();
function shape(c,d,fill,edge=outline,weight=1.6){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  const path=paths.get(d);
  c.fillStyle=fill;c.fill(path);
  if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke(path);}
}
export function plane(c,x,y,heading,span,{own,speaking,model,bank=0,shadow=false,park=false}={}){
  const low=!["c172","s2c",""].includes(model||"");
  const twin=model==="da42",jet=model==="sf50",wing=jet?fastWing:low?tapered:longWing;
  c.save();c.translate(x,y);c.rotate(heading);
  c.scale(span/92*Math.cos(bank*Math.PI/180),span/92);
  c.lineJoin="round";c.lineCap="round";
  const sky=speaking?"#75edc6":park?"#91a7b0":"#8cd6fc";
  const tip=own?"#ffad39":sky;
  const sw=span>45?1.72:span>31?2.85:4.55;
  if(shadow){
    for(const d of [tail,fuse,wing])shape(c,d,"#071623",null);
    c.restore();return;
  }
  const body=own?"#fff4dd":speaking?"#bbf4da":park?"#9aafb9":"#c0e7f8";
  const upper=own?"#fffdf3":speaking?"#c4f8e3":park?"#9baeb4":"#cfedfe";
  const edge=own?"#25374b":outline;
  if(!low&&span>=42){
    for(const side of [-1,1]){
      line(c,[[side*4,0],[side*10,5]],outline,1.74);
      box(c,side*10-1.85,2.8,3.7,6.4,outline,1.6);
    }
  }
  if(!twin&&!jet&&span>30)line(c,[[-11,-36.5],[11,-36.5]],outline,2.2);
  shape(c,tail,upper,outline,sw);
  if(low)shape(c,wing,body,outline,sw);
  shape(c,fuse,body,outline,sw);
  if(span>29){
    box(c,-4.42,-31.4,8.84,5.4,tip,1.4);
    line(c,[[0,6],[0,31]],"#95a8b6",1.25);
    shape(c,cockpit,"#284765","#152c41",1.08);
    line(c,[[-3.3,-14.7],[-3,-5.3]],"#74b4d9",1.5);
    line(c,[[-4.1,-9.4],[4.1,-9.4]],tip,1.4);
    shape(c,"M-1 21 L0 16 L1 23 L1 33 L-1 33Z",tip,edge,.8);
  }
  if(!low)shape(c,wing,upper,outline,sw);
  if(span>29){
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      if(low){
        line(c,[[6,1],[41,jet?6:1.7]],"#7fa4b3",1.2);
        line(c,[[42,jet?2:-3],[42,jet?7:3]],tip,4.2);
        if(twin){
          box(c,12,-18,8,21,"#16273b",3.1);
          box(c,13,-16,6,16,tip,2.5);
          line(c,[[8,-18],[24,-18]],outline,1.85);
        }
      }else{
        line(c,[[5,-1],[24,-1],[42,-3]],"#8ca7b4",1.22);
        line(c,[[24,-1],[24,2]],"#8ca7b4",.84);
        box(c,40,-13,4.8,11.5,tip,1);
        line(c,[[6,-12],[6,1]],"#93a7b1",1.07);
      }
      if(span>45&&!park)dot(c,44,low?0:-10,1.75,side===1?"#00d0a0":"#ff6154");
      c.restore();
    }
  }else{
    line(c,[[-39,low?0:-8],[39,low?0:-8]],tip,6);
  }
  if(!twin&&!jet)dot(c,0,-35.5,3.35,tip,outline,1.3);
  c.restore();
}
export function beacon(c,x,y,r,color,clock,own){
  c.save();c.translate(x,y);c.rotate(-Math.PI*.12);
  if(!own){
    const f=(clock*1.5)%1;
    c.globalAlpha=(1-f)*.69;
    dot(c,0,0,r*(1+.42*f),null,color,1.46);
    c.globalAlpha=1;
  }
  c.strokeStyle=color;c.lineWidth=own?2:1.5;c.lineCap="round";
  for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,r,TAU*(i*.25+.036),TAU*(i*.25+.201));c.stroke();}
  c.restore();
}
