// Plan-view aircraft sprites are vector drawings, not rotated emoji.
// Keep the pilot at the nose and the left/right position lights correct.
import {TAU,dot,box,line} from "./aerodrome.js?v=f7f5ec18ac";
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
// Two distinct silhouettes, even at field scale. The narrowbody carries
// its engines ahead of the wing and the regional has a T-tail and two
// small nacelles mounted on the aft fuselage.
function transport(c,big,span,speaking,shadow,park){
  const shell=big?"M0 -50 Q4 -49 5 -43 Q6 -40 6 -35 L6 26 Q5 37 2 45 L1 48 L-1 48 L-2 45 Q-5 37 -6 26 L-6 -35 Q-6 -40 -5 -43 Q-4 -49 0 -50Z":
    "M0 -62 Q5 -60 5.4 -48 L5.4 30 Q5 44 1.8 54 L1 59 L-1 59 L-1.8 54 Q-5 44 -5.4 30 L-5.4 -48 Q-5 -60 0 -62Z";
  const wing=big?"M0 -12 L44 10 L46 8 L45 15 L25 11 L10 10 L0 9 L-10 10 L-25 11 L-45 15 L-46 8 L-44 10Z":
    "M0 -7 L45 15 L46 12 L45 20 L24 15 L0 12 L-24 15 L-45 20 L-46 12 L-45 15Z";
  const stab=big?"M0 31 L17 41 L17 45 L0 41 L-17 45 L-17 41Z":
    "M0 44 L19 53 L19 58 L0 55 L-19 58 L-19 53Z";
  const trim=big?"#2384c3":"#21ada6",dark=big?"#153e70":"#0f4d60";
  const edge=shadow?"#071623":outline,sw=span>56?1.22:span>31?2.25:3.45;
  const body=shadow?edge:park?"#9fb7bf":speaking?"#cefbea":"#e4eff4";
  const alloy=shadow?edge:park?"#809aa4":speaking?"#aee5d4":"#bed9e6";
  const e=big?16:9.6,front=big?-12:22,base=big?38:49;
  shape(c,wing,alloy,edge,sw);
  if(big)shape(c,stab,alloy,edge,sw);
  if(!big)box(c,-11,27,22,7,alloy,1);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const nacelle=big?"M12 -11 Q16 -13 20 -11 L20 -4 L18 2 L14 2 L12 -4Z":
      "M6 23 Q9 21 13 23 L13 34 L11 39 L8 39 L6 34Z";
    shape(c,nacelle,shadow?edge:trim,edge,sw*.72);
    if(!shadow&&span>30){
      line(c,[[e-2.6,front+2],[e+2.6,front+2]],"#e2f6ff",1.3);
      line(c,[[e-1,front+4],[e-1,front+8]],"#9dd6df",.84);
      const y=big?0:5;
      line(c,[[6,y+6],[24,y+8],[43,y+13]],"#738f9d",.77);
      line(c,[[24,y+3],[24,y+10]],"#829ea7",.87);
      line(c,[[44,y+10],[44,y+14]],trim,2.5);
      if(!park&&span>42)dot(c,45,y+12,1.25,side===1?"#60f4ba":"#ff6d6d");
    }
    c.restore();
  }
  shape(c,shell,body,edge,sw*.86);
  if(!shadow){
    const w=big?-40:-51;
    line(c,[[-3.85,w+1.4],[-2,w],[2,w],[3.85,w+1.4]],"#182f48",2.3);
    line(c,[[-1.1,w+4],[-1.1,base-14]],"#fff9",1.25);
    if(span>=74)for(const side of [-1,1]){
      line(c,[[side*4.5,w+6],[side*4.5,19]],"#335870",.69,[.78,1.46]);
      box(c,side*4-1,w+3,2,2.4,"#8eacba",.4);
    }
    line(c,[[-3.8,base-17],[4,base-11]],trim,2.8);
    line(c,[[0,base-10],[0,base+4]],dark,5.5);
    line(c,[[0,base-12],[0,base+7]],trim,2);
  }
  if(!big)shape(c,stab,alloy,edge,sw);
  if(!shadow)line(c,[[0,base-5],[0,base+6]],dark,1.5);
}
export function plane(c,x,y,heading,span,{own,speaking,model,bank=0,shadow=false,park=false}={}){
  const low=!["c172","s2c",""].includes(model||"");
  const twin=model==="da42",jet=model==="sf50",wing=jet?fastWing:low?tapered:longWing;
  c.save();c.translate(x,y);c.rotate(heading);
  c.scale(span/92*Math.cos(bank*Math.PI/180),span/92);
  c.lineJoin="round";c.lineCap="round";
  if(model==="regional"||model==="b738"){
    transport(c,model==="b738",span,speaking,shadow,park);
    c.restore();return;
  }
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
