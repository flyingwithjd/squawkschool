import {box,dot,line,clamp} from "./aerodrome.js?v=ab3aa35168";

// Gate, taxi lead-in and parking envelope use the same chart points as
// the moving jet. Draw below signs and markings, in the fixed field frame.
export function drawGates(c,k,gates){
  if(!gates)return;
  const yellow="#ffd15c",road="#354955",mark=clamp(.73/k,.3,1.1);
  for(const {gate,join,rw} of gates){
    const d=Math.hypot(join.u-gate.u,join.v-gate.v);
    const main=gates.length===8&&rw==="32R";
    // The two west terminal aprons extend Bravo and Tango past Lima.
    if(join.u< -350){
      line(c,[[join.u-5.25,join.v],[-350,join.v]],road,10.5);
      line(c,[[join.u,join.v],[-350,join.v]],yellow,mark);
      if(k>.7)for(let u=join.u+12;u< -358;u+=12)
        for(const side of [-1,1])dot(c,u,join.v+side*5.5,.39,"#72caf5");
    }
    c.save();
    c.translate(gate.u,gate.v);c.rotate(Math.atan2(gate.u-join.u,join.v-gate.v));
    const wide=gates.length===8?17:13.7;
    // Each terminal stand is a dead-end apron outside the taxi network.
    // Stop the spur at its intersection. Never overpaint the yellow rail.
    box(c,-5.28,-3,10.56,d-1,road);
    box(c,-wide-1,-15,wide*2+2,31,"#465d68",3);
    if(!main){
      box(c,-wide+5,-18,wide*2-3,6,"#0f253379",.7);
      box(c,-wide+4,-20,wide*2-3,6,"#465d70",.4);
      box(c,-wide+4,-20,wide*2-3,4.5,"#607c8d",.4);
      if(k>.9){
        box(c,-wide+4,-20,wide*2-3,.42,"#9fb6bf");
        for(let x=7-wide;x<wide-3;x+=4)box(c,x,-15.4,2.4,.58,"#afccda");
        box(c,wide-5.1,-18.8,3.3,2,"#445e6b");
        box(c,wide-9.2,-18.8,3.2,2,"#445e6b");
      }
    }
    if(k>.68){
      for(const s of [-1,1]){
        line(c,[[s*(wide-1.7),12],[s*(wide-1.7),-12],[s*4,-12]],"#dce6e885",mark*.69);
        line(c,[[s*(wide-2),13.3],[s*6,13.3]],"#e9f3f584",mark*.72,[1.4,.87]);
        dot(c,s*5.7,(15+d-5)/2,.39,"#72caf5");
      }
      for(let y=-7;y<14;y+=7)line(c,[[-wide,y],[wide,y]],"#122f3e63",.11);
      for(const x of [-10,-7.8,-5.6])box(c,x,-10,1.54,.84,"#cad3cd");
      line(c,[[-2.1,-9],[2.1,-9]],yellow,mark);
      for(const y of [d-7,d-7.82])line(c,[[-5,y],[5,y]],yellow,mark*.76,y===d-7?[1.3,.6]:[]);
    }
    line(c,[[0,-9],[0,d]],yellow,mark);
    c.restore();
  }
}
