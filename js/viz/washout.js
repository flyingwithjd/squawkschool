import {projector} from "./flight-view.js?v=c2f8d58401";
import {stroke,mark,note,pointer} from "./flight-ink.js?v=c2f8d58401";
import {rad,ink,gold,red,blue,dim} from "./plot.js?v=c2f8d58401";

const points=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const stations=12,span=16,chord=7;
// A constant-section teaching wing in uniform flow. Both halves turn
// about the mid-chord so the chord lines can be superimposed end-on.
function section(z,u,twist,offset=0,lower=false) {
  const a=rad(twist(z)),x=(.5-u)*chord;
  const h=Math.sqrt(Math.max(0,u))*(1-u)*(lower?-.65:1.77);
  return [x*Math.cos(a)-h*Math.sin(a), x*Math.sin(a)+h*Math.cos(a)+offset,z];
}
export function washout(ctx,{az,el,t},{root,tip,separated},critical){
  const twist=z=>root-(root-tip)*Math.abs(z)/span;
  const endOn=Math.abs(Math.sin(rad(az))*Math.cos(rad(el)));
  const along=Math.abs(Math.cos(rad(az)));
  const across=Math.abs(Math.sin(rad(az)));
  const halfHeight=(4.6*along+span*across)*Math.abs(Math.sin(rad(el)));
  const scale=Math.min(35,154/(span*along+4.8*across),78/(halfHeight+1.55));
  const p=projector(az,el,scale,180,121);
  const point=(z,u,dy,lower)=>p(...section(z,u,twist,dy,lower));
  const color=a=>a>critical?red:a===critical?gold:blue;
  const state=a=>a>critical?"Separated":a===critical?"At peak":"Attached";
  const sectionPath=z=>[...points(22,u=>point(z,u*u)),...points(16,u=>point(z,(1-u)**2,0,true))];
  const chordLine=z=>[point(z,0),point(z,1)];
  // Only compare the angles on the same axis. Off-axis parallax can
  // move the tip farther than the entire effect of the twist.
  const compare=endOn>1-1e-8;
  if(compare){
    const z=Math.sin(rad(az))>0?span:-span;
    stroke(ctx,sectionPath(z),ink,1.15,"#284660");
    stroke(ctx,sectionPath(0),"#b2c9df",.88,null,[3,3]);
    stroke(ctx,[[32,121],[328,121]],"#809eba",.88,null,[4,4]);
    stroke(ctx,chordLine(0),gold,1.8,null,[5,3]);
    stroke(ctx,chordLine(z),blue,1.8);
    mark(ctx,[180,121],2.2,ink);
    for(const k of [0,z])mark(ctx,point(k,0),2.2,k?blue:gold);
    note(ctx,180,23,`The tip’s angle of attack is ${root-tip}° lower`,ink,14);
    // Incoming flow provides the horizontal reference for both chords.
    const direction=Math.sign(Math.sin(rad(az)));
    // At phone size the two noses can be under two pixels apart. Magnify
    // the same projected leading edges without exaggerating the angles.
    const nose=point(0,0),other=point(z,0);
    const x=(nose[0]+other[0])/2,y=(nose[1]+other[1])/2;
    const cx=180+direction*111,cy=154;
    const enlarge=([u,v])=>[cx+direction*8+(u-x)*4,cy+(v-y)*4];
    stroke(ctx,[[x+9*direction,y],[x+25*direction,y+7],[cx+21*direction,cy-24]],"#87a2bd",1);
    ctx.beginPath();ctx.arc(x,y,8,0,2*Math.PI);ctx.stroke();
    ctx.save();
    ctx.beginPath();ctx.arc(cx,cy,31,0,2*Math.PI);ctx.clip();
    mark(ctx,[cx,cy],32,"#0a1421");
    for(const k of [z,0]){
      const dashed=k===0?[5,3]:[];
      stroke(ctx,sectionPath(k).map(enlarge),k?blue:gold,1.1,k?"#203448":null,dashed);
      stroke(ctx,chordLine(k).map(enlarge),k?blue:gold,2.1,null,dashed);
      mark(ctx,enlarge(point(k,0)),2.5,k?blue:gold);
    }
    ctx.restore();
    ctx.beginPath();ctx.arc(cx,cy,31,0,2*Math.PI);ctx.stroke();
    note(ctx,cx-direction*49,cy+6,"4×",dim,13);
    const at=n=>[180+direction*n,53];
    stroke(ctx,[at(119),at(-119)],"#426482",1.1);
    for(let i=0;i<4;i++){
      const x=120-60*((t*4)%1+i);
      stroke(ctx,[at(x),at(x-15)],blue,1.55);
      pointer(ctx,at(x-10),at(x-15),blue,4);
    }
    ctx.clearRect(135,47,90,12);
    note(ctx,180,53,"Relative wind",dim,12);
    stroke(ctx,[[65,202],[96,202]],gold,2,null,[5,3]);
    note(ctx,104,202,`Root ${root}°`,gold,14,"left");
    stroke(ctx,[[201,202],[232,202]],blue,2);
    note(ctx,240,202,`Tip ${tip}°`,blue,14,"left");
    note(ctx,180,231,"Chord lines viewed from the tip",dim);
    return;
  }

  // Paint strips back to front, with actual cross sections at both tips.
  const cells=[];
  for(const sign of [-1,1]){
    for(let i=0;i<stations;i++){
      const z=i/stations*sign*span, next=(i+1)/stations*sign*span;
      cells.push({z,next,i,depth:point((z+next)/2,.5)[2]});
    }
  }
  const shape=(a,b,u,v)=>[point(a,u),point(a,v),point(b,v),point(b,u)];
  for(const {z,next,i} of cells.sort((a,b)=>a.depth-b.depth)){
    const bad=(i+.5)/stations<separated;
    // A rolled leading edge and a lower skin keep the airfoil legible
    // when viewed almost edge-on. Leave the hinge and ailerons exposed.
    const top=sampleZ=>[0,.04,.16,.35,.7,1].map(u=>point(sampleZ,u));
    const bottom=sampleZ=>[0,.05,.26,.65,1].map(u=>point(sampleZ,u,0,true));
    stroke(ctx,[...bottom(z),...bottom(next).reverse()],"#7493ac",.62,bad?"#562d3b":"#182d44");
    stroke(ctx,[...top(z),...top(next).reverse()],"#547390",.65,bad?"#793e45":"#244361");
    stroke(ctx,shape(z,next,0,.055),"#a0bcd2",.63,bad?"#8e5155":"#3a5874");
    stroke(ctx,shape(z,next,.055,.23),"#8eafcc",.68,bad?"#965456":"#426489");
    if(i>=7)stroke(ctx,shape(z,next,.77,1),gold,.68,"#735329");
    if(i===stations-1||i===0) {
      const edge=i===0?0:next;
      stroke(ctx,sectionPath(edge),color(twist(edge)),1.22,i?"#25394c":null);
    }
  }
  for(const sign of [-1,1]){
    const z=span*sign;
    const cap=[point(z,0),point(z*1.023,.06),point(z*1.036,.19),point(z*1.036,.74),point(z*1.02,.95),point(z,1)];
    stroke(ctx,cap,"#bad5ea",.8,"#365474");
    const inner=z*7/stations;
    stroke(ctx,[point(inner,.77),point(z,.77)],gold,1.3);
    for(let i=0;i<3;i++)mark(ctx,point(inner+(z-inner)*(.1+.4*i),.77),1.15,gold);
  }
  for(const sign of [-1,1]){
    for(let i=0;i<8;i++){
      const z=(i+.5)/8*span*sign;
      const lost=twist(z)>critical;
      const phase=(t*3+i*.163+(sign>0?.3:0))%1;
      const stream=u=>{
        // Attached traces stay close to the surface. Separated traces
        // lift away and curl irregularly over the aft portion of the chord.
        const v=u*1.48-.23,w=Math.max(0,v-.27), angle=w*11+phase*Math.PI*2;
        const [x,y]=section(z,Math.max(0,Math.min(1,v)),twist,.3);
        const dx=v<0?-v*chord:v>1?(1-v)*chord:0;
        const h=lost?w*(2.15+.58*Math.cos(angle)):0;
        return p(x+dx,h+y,z+(lost?w*.66*Math.sin(angle):0));
      };
      const c=lost?red:blue;
      stroke(ctx,points(30,stream),c+"ab",1);
      stroke(ctx,points(7,u=>stream(phase*(.78)+u*.19)),c,1.65);
      pointer(ctx,stream(.94),stream(1),c,3.8);
    }
  }
  const tipZ=point(span,1)[0]>180?span:-span;
  const showTop=el>=15&&along>.61;
  if(showTop){
    for(const [z,title,x] of [[0,"Root",146],[tipZ,"Tip",315]]){
      const q=point(z,.28,.16);
      const c=color(twist(z));
      stroke(ctx,[q,[x,42],[x,35]],c,1);
      mark(ctx,q,2.7,c);
      note(ctx,x,22,`${title} ${twist(z)}°`,c,14);
    }
    const hinge=point(-tipZ*.8,.88);
    stroke(ctx,[hinge,[57,192],[57,198]],gold);
    mark(ctx,hinge,2.5,gold);
    note(ctx,57,209,"Aileron",gold,13);
  }else{
    note(ctx,80,20,`Root ${root}°`,color(root),14);
    note(ctx,280,20,`Tip ${tip}°`,color(tip),14);
  }
  note(ctx,90,233,`Root · ${state(root)}`,color(root));
  note(ctx,270,233,`Tip · ${state(tip)}`,color(tip));
}
