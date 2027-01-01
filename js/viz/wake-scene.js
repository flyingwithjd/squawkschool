import {projector,airframe} from "./flight-view.js?v=026efb1c50";
import {stroke,mark,note,pointer} from "./flight-ink.js?v=026efb1c50";
import {rad,ink,dim,blue,gold,red} from "./plot.js?v=026efb1c50";

// Compressed distances, no time scale. X is distance along the runway.
// The wing sheds a pair of cores while lifting. Each section ages from
// the moment the jet passed that station, even after touchdown.
const touchdown=-31, rotation=24;
const departing=mode=>mode==="dep"||mode==="after";
function height(mode,x){
  if(mode==="xw")return 72;
  if(mode==="miss")return 28+.0039*(x+5)**2;
  return 9+(mode==="land"?Math.max(0,touchdown-x)*.57:Math.max(0,x-rotation)*.73);
}
export function jetWake(mode,wind,t){
  const dep=departing(mode), cross=mode==="xw";
  const jet=dep?-6+98*t:-92+184*t;
  const first=dep?rotation:-112;
  const last=mode==="land"?Math.min(jet,touchdown):jet;
  function core(x,side){
    const age=(jet-x)/204;
    const drop=Math.min(1,age*1.35);
    const y=height(mode,x)+1;
    // Spread starts near the surface. In the cross-section, wind and
    // outward motion balance at 3 kt, as in the companion rear diagram.
    const low=Math.max(0,Math.min(1,(40-y)/28+age*1.2));
    const spread=cross?age:age*low;
    const z=side*32+4.8*(wind*age+side*3*spread);
    return [x,Math.max(8,y-65*drop),z];
  }
  return {first,last,jet,core};
}

const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function jetShape(ctx,p,pose){
  const q=airframe(p,pose);
  const skin="#284966",edge="#b9d2eb",steel="#799bba";
  const line=(pts,c=edge,w=.85,f)=>stroke(ctx,pts.map(v=>q(...v)),c,w,f);
  const pod=(x,z,r,y)=>sample(16,u=>[x,y+r*Math.sin(u*2*Math.PI),z+r*Math.cos(u*2*Math.PI)]);
  const side=s=>{
    const wing=(pts,f)=>line(pts.map(([x,y,z])=>[x,y,s*z]),edge,.95,f);
    wing([[-16,3,1],[-24,5,14],[-28,5,14],[-23,3,1]],skin);
    wing([[8,0,2],[-10,2,38],[-15,2,38],[-8,0,7],[-7,0,2]],"#31577b");
    line([[-10,2,38*s],[-10,6,39*s],[-14,2,38*s]],blue,.85,skin);
    line([[-4,0,7*s],[-14,2,36*s]],steel,.75);
    mark(ctx,q(-10,6,39*s),1.45,s<0?red:"#8fe3bf");
    for(const i of [-1,1])line([[-3,-1,6*s],[-3,-8,(6+i*.9)*s]],edge,1.1);
    for(const x of [-4,-2])mark(ctx,q(x,-8,s*6),1.5,steel);
    wing([[-1,-1,13],[1,-6,13],[9,-6,13],[9,-1,13]],skin);
    for(const x of [0,9])line(pod(x,13*s,2.8,-3.6),edge,.93,"#172a40");
  };
  const near=q(0,0,1)[2]>q(0,0,-1)[2]?1:-1;
  side(-near);
  const ribs=[[-28,3,.7],[-11,0,4],[17,0,4],[23,-.65,2.7],[26,-1.65,.65]].map(([x,y,r])=>pod(x,0,r,y));
  for(let i=1;i<ribs.length;i++){
    const prev=ribs[i-1],curr=ribs[i];
    for(let j=0;j<16;j++)
      line([prev[j],prev[j+1],curr[j+1],curr[j]],"#6991b1",.48,skin);
  }
  for(const rib of ribs)line(rib,edge,.68);
  for(let i=0;i<12;i++)mark(ctx,q(i*2-8,1,3.95*near),.58,ink);
  line([[21,1.9,near*2.4],[22,1.6,0],[21,1.9,-near*2.4]],blue,1.6);
  line([[17,-3],[17,-8]],edge,1.12);
  mark(ctx,q(17,-8),1.42,steel);
  side(near);
  line([[-12,3],[-21,14],[-25,14],[-23,3]],blue,1,"#31577b");
  line([[-23,11],[-19.5,10]],ink,1.2);
}

export function wakeScene(ctx,{az,el,t},mode,wind){
  const cross=mode==="xw",miss=mode==="miss",dep=departing(mode),land=mode==="land";
  const {first,last,jet,core}=jetWake(mode,wind,t);
  const angle=rad(az),up=rad(el);
  const rear=Math.abs(Math.cos(angle)),side=Math.abs(Math.sin(angle));
  const depth=Math.abs(Math.sin(up)),top=depth>.83;
  const breadth=cross?100:57;
  const zoom=Math.min(2,160/(side*117+rear*breadth),90/(44*Math.cos(up)+(rear*123+side*breadth)*depth));
  const p=projector(az,el,zoom,180,124+zoom*(cross?40:31)*Math.cos(up));
  const trace=(pts,c,w,f,d)=>stroke(ctx,pts.map(m=>p(...m)),c,w,f,d);
  // Runway and edge lights. The pavement is slightly wider than the
  // original spacing of the cores viewed from the approach end.
  for(const z of [-100,-80,-60,60,80,100])trace([[-136,0,z],[136,0,z]],"#25384e",.6);
  for(let x=-120;x<=120;x+=20)trace([[x,0,-90],[x,0,90]],"#263f54",.6);
  trace([[-126,0,-40],[126,0,-40],[126,0,40],[-126,0,40]],"#7993a9",1,"#1c2f44");
  for(let x=-114;x<120;x+=15){
    trace([[x,0,0],[x+7,0,0]],"#abc2d9",1.45);
    for(const z of [-40,40])mark(ctx,p(x,0,z),.98,"#c2dbf2");
  }
  const j=land?touchdown:rotation, you=land?43:mode==="dep"?-50:-68;
  if(!miss&&!cross){
    const path=x=>mode==="dep"?Math.max(0,x-you)*.56:Math.max(0,you-x)*.79;
    const a=mode==="dep"?you:Math.max(-107,you-100), b=mode==="dep"?92:you;
    trace([[a,path(a),0],[b,path(b),0]],gold,1.8,null,[5,4]);
    const near=a+(b-a)*.58;
    const start=p(near,path(near),0),end=p(near+6,path(near+6),0);
    if(Math.hypot(end[0]-start[0],end[1]-start[1])>2)pointer(ctx,start,end,gold,6);
    for(const [x,c] of [[j,blue],[you,gold]]){
      trace([[x,0,-30],[x,0,30]],c,1.22);
      mark(ctx,p(x,0,0),2.55,c);
    }
  }
  trace(sample(52,u=>{const x=-110+220*u;return [x,height(mode,x),0]}),blue+"9f",1,null,[3,3]);

  // Helices run in opposite directions, with downward motion between
  // the cores. The bright tracers rotate about the local core axis.
  function tubes(){
    if(last<=first)return;
    for(const s of [-1,1]){
      const spine=sample(36,u=>core(first+(last-first)*u,s));
      trace(spine,"#ff7d6436",Math.max(3,zoom*15));
      trace(spine,"#ff957cbd",1.1);
      const swirl=(x,phase,r)=>{
        const [i,y,z]=core(x,s);
        return [i,y+r*Math.sin(phase),z+s*r*Math.cos(phase)];
      };
      const rotationAt=x=>x*.23+t*Math.PI*7;
      for(const v of [0,Math.PI]){
        trace(sample(130,u=>{
          const x=first+(last-first)*u;
          return swirl(x,v+rotationAt(x),Math.min(8,3+(jet-x)*.14));
        }),v?"#ff8e6c80":"#ffa38bc9",1);
      }
      if(!top && rear>.45){
        const end=Math.cos(angle)<0?first:last;
        const center=core(end,s), ring=sample(42,u=>p(...swirl(end,rotationAt(end)+u*5.62,10*u+1)));
        const [x,y]=p(...center);
        mark(ctx,[x,y],zoom*11,"#3e242cdb");
        stroke(ctx,ring,red,1.8);
        pointer(ctx,ring.at(-4),ring.at(-1),red,4);
      }
    }
  }
  const craft=()=>{
    const y=height(mode,jet);
    const pitch=miss?(jet+8)*.121:dep&&jet>=rotation?10:land&&jet<touchdown?3:0;
    jetShape(ctx,p,{x:jet,y,pitch});
  };
  if(Math.cos(angle)<-.77&&!top){craft();tubes()}else{tubes();craft()}
  // Anchor both events to the actual runway stations. A gold marker is
  // a plan for a later flight, never a second aircraft under the jet.
  if(!miss&&!cross){
    const jetLeft=side<.05?land:p(j,0,0)[0]<p(you,0,0)[0];
    for(const [station,left,text,color] of [
      [j,jetLeft,land?"Jet touchdown":"Jet rotation",blue],
      [you,!jetLeft,mode==="dep"?"Your rotation":"Your touchdown",gold]
    ]){
      const [x,y]=p(station,0,0);
      const edge=left?22:338;
      const yLabel=depth>.7?y:196;
      const elbow=left?Math.min(124,x-14):Math.max(236,x+14);
      const line=[[x,y],[elbow,yLabel-9],[edge,yLabel-9]];
      stroke(ctx,line,"#0a1321b5",3);
      stroke(ctx,line,color+"cc",1.2);
      mark(ctx,[x,y],4.3,"#0e1927");mark(ctx,[x,y],2.9,color);
      note(ctx,left?17:343,yLabel+4,text,color,13,left?"left":"right");
    }
  }
  ctx.fillStyle="#0d1724f5";ctx.fillRect(0,0,360,29);ctx.fillRect(0,215,360,35);
  if(cross){
    const label=wind?`${Math.abs(wind)} kt from the ${wind>0?"left":"right"}`:"Calm";
    note(ctx,180,16,label,gold,14);
    // In profile, both cores project onto the same strip of pixels.
    // Don't identify one with a ring that also surrounds the other.
    if(Math.hypot(rear,side*depth)<.38){
      note(ctx,180,233,"Choose Behind to see both vortices",ink,13);
      return;
    }
    if(wind){
      const sign=Math.sign(wind);
      const [ux,uy]=p(0,0,1),[vx,vy]=p(0,0,0);
      const a=Math.atan2(uy-vy,ux-vx);
      const dx=Math.cos(a)*sign*21,dy=Math.sin(a)*sign*9;
      if(Math.hypot(ux-vx,uy-vy)>.15)
        for(const x of [57,303]){
          const start=[x-dx,15-dy],end=[x+dx,15+dy];
          stroke(ctx,[start,end],gold,1.5);
          pointer(ctx,start,end,gold,6);
        }
    }
    if(wind){
      // Keep the upwind core identifiable even after orbiting to the
      // other side of the runway, where screen left/right are reversed.
      const [cx,cy]=p(...core(first,-Math.sign(wind)));
      ctx.beginPath();
      ctx.arc(cx,cy,zoom*12,0,Math.PI*2);
      ctx.strokeStyle=gold;ctx.lineWidth=1.3;ctx.stroke();
      note(ctx,180,233,`Upwind vortex · ${wind>0?"left":"right"} wing`,gold);
    }else note(ctx,180,233,"Near the ground, the cores spread apart",ink);
  }else{
    note(ctx,13,16,"Jet path",blue,13,"left");
    note(ctx,347,16,miss?"Possible wake":"Your path later",miss?red:gold,13,"right");
    if(!miss)note(ctx,160,16,"Wake",red);
    const title=miss?(t<.32?"On final":t<.52?"Wheels stay above the runway":"Wake can settle over the runway"):
      dep?(jet<rotation?"Waiting for the jet to rotate":"Wake begins at rotation"):
      jet<touchdown?"Wake trails the jet":"The wake trail ends at touchdown";
    note(ctx,180,233,title,dim,13);
  }
}
