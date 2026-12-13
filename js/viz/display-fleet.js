// Shared exterior geometry for the home banner and Radio. Coordinates in the station
// tables are feet aft of the spinner, height, and distance to starboard.
// These are display models, independent of the trainer's articulated airframe.
import {exteriorBatches} from "./skyhawk-skin.js?v=75b5d47c2b";

const {PI,sin,cos,sqrt,abs}=Math, tau=2*PI;
const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const ink=0xccdaed, seam=0x8299b0, gold=0xffb344, alloy=0x9eb5cb;
const night=0x07131f, steel=0x273a50, navy=0x182537, dark=0x101b29;
const pow=(x,p)=>Math.sign(x)*abs(x)**p;

// Interpolate a table at a station without overshoot at changes in taper.
function section(rows,x,smooth=false){
  let i=0;
  while(i<rows.length-2&&rows[i+1][0]<x)i++;
  const a=rows[i],b=rows[i+1],dx=b[0]-a[0],t=Math.max(0,Math.min(1,(x-a[0])/dx));
  if(!smooth)return a.map((v,k)=>mix(v,b[k],t));
  const slope=(j,k)=>(rows[j+1][k]-rows[j][k])/(rows[j+1][0]-rows[j][0]);
  function tangent(j,k){
    if(!j)return slope(0,k);
    if(j===rows.length-1)return slope(j-1,k);
    const l=slope(j-1,k),r=slope(j,k);
    return l*r<=0?0:2*l*r/(l+r);
  }
  return a.map((v,k)=>mix(v,b[k],t*t*(3-2*t))+dx*t*(1-t)*mix(tangent(i,k),-tangent(i+1,k),t));
}

// Build into indexed panels and only the intentional edges. No triangulation
// diagonals, transparent glass, textures, or independent objects per rib.
function airframeKit(T,articulated=false){
  const batch=()=>({points:[],indices:[],paint:[],edges:[],colors:[]});
  const palette=new Map(),root=new T.Group(),attach=exteriorBatches(T);
  const rotors=[],gear=[];
  let b=batch();
  // On Home these panels go into the same two draws as the fuselage. In
  // Radio, batch each moving part in the local frame of its own hinge.
  function moving(name,pivot,draw){
    if(!articulated){draw();return}
    const shell=b;
    b=batch();
    draw();
    const part=new T.Group();
    part.name=name;
    attach(part,b);
    for(const o of part.children)o.geometry.translate(-pivot.x,-pivot.y,-pivot.z);
    part.position.copy(pivot);
    root.add(part);
    b=shell;
    return part;
  }
  const pt=(x,y,z=0)=>new T.Vector3(-x,y,z);
  function rgb(hex){
    if(!palette.has(hex))palette.set(hex,new T.Color(hex).toArray());
    return palette.get(hex);
  }
  function path(points,c=ink){
    const tint=rgb(c);
    for(let i=1;i<points.length;i++){
      points[i-1].toArray(b.edges,b.edges.length);
      points[i].toArray(b.edges,b.edges.length);
      b.colors.push(...tint,...tint);
    }
  }
  const stroke=(n,f,c)=>path(seq(n,f),c);
  function patch(n,m,f,fill,edge){
    const start=b.points.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m;
      f(u,v).toArray(b.points,b.points.length);
      b.paint.push(...rgb(typeof fill==="function"?fill(u,v):fill));
      const k=start+j*(n+1)+i;
      if(i&&j)b.indices.push(k-n-2,k-n-1,k,k,k-1,k-n-2);
    }
    if(edge)for(const t of [0,1]){
      stroke(n,u=>f(u,t),edge);
      stroke(m,v=>f(t,v),edge);
    }
  }
  function rod(a,end,r,fill=steel){
    const axis=end.clone().sub(a).normalize();
    const right=axis.clone().cross(abs(axis.y)>.95?pt(0,0,1):pt(0,1)).normalize();
    const up=axis.clone().cross(right);
    const arm=(u,v)=>a.clone().lerp(end,v).addScaledVector(right,r*cos(u*tau)).addScaledVector(up,r*sin(u*tau));
    patch(8,1,arm,fill);
    for(const u of [0,.5])path([arm(u,0),arm(u,1)],ink);
  }
  // Cross sections [station, half breadth, keel, crown]. The same surface
  // sampler holds the windows, paint and access hatches against the skin.
  function loft(rows,{z=0,power=1,rings=[],rails=[],steps=24,fill}={}){
    function surface(x,a,lift=0,side=1){
      const [,w,low,high]=section(rows,x,true);
      return pt(x,(low+high)/2+((high-low)/2+lift)*pow(sin(a),power),z+side*(w+lift)*pow(cos(a),power));
    }
    const ring=(x,c=seam)=>stroke(steps,u=>surface(x,u*tau,.018),c);
    const first=rows[0][0],last=rows.at(-1)[0];
    const at=t=>{
      const f=t*(rows.length-1),i=Math.min(rows.length-2,Math.floor(f));
      return mix(rows[i][0],rows[i+1][0],f-i);
    };
    patch((steps>=32?4:2)*(rows.length-1),steps,(u,v)=>surface(at(u),tau*v),
      fill||((u,v)=>sin(tau*v)>.45?steel:sin(tau*v)<-.35?dark:navy));
    for(const x of rings)ring(x);
    for(const a of rails)stroke(rows.length*2,u=>surface(at(u),a,.012),seam);
    for(const x of [first,last])patch(steps,1,(u,v)=>surface(x,u*tau).lerp(surface(x,u*tau+PI),v/2),dark);
    return surface;
  }
  function body(rows,rings,power=.9){
    const skin=loft(rows,{rings,power,steps:32,rails:[PI/2,-PI/2,-.64,PI+.64]});
    function wind(front,back,sill=.08){
      // Raked wraparound screen, with the lower corners swept aft.
      const glass=(u,v)=>{
        const a=mix(sill,PI-sill,v),bend=1-sin(PI*v);
        return skin(mix(front+.65*bend,back+.18*bend,u),a,.079);
      };
      patch(12,32,glass,night,ink);
      stroke(12,u=>glass(u,.5),seam);
    }
    function pane(x1,x2,a0,a1,lean=0,taper=0){
      for(const s of sides){
        const glass=(u,v)=>{
          const corner=.19*(1-sqrt(Math.max(0,1-(2*v-1)**6)));
          return skin(mix(x1+corner+lean*v,x2-corner-taper*v,u),mix(a0,a1,v),.052,s);
        };
        patch(9,10,glass,night,ink);
      }
    }
    function hatch(coords,handle,faces=sides){
      for(const s of faces){
        const points=[...coords,coords[0]];
        for(let i=1;i<points.length;i++){
          const [x,a]=points[i-1],[y,d]=points[i];
          stroke(6,t=>skin(mix(x,y,t),mix(a,d,t),.035,s),seam);
        }
        if(handle)stroke(4,t=>skin(handle+.44*t,-.16,.055,s),ink);
      }
    }
    // Two tapered inlays. Stripe stations give angle and angular width.
    function stripe(rows,c=gold){
      for(const side of sides)patch(52,2,(u,v)=>{
        const [x,a,w]=section(rows,mix(rows[0][0],rows.at(-1)[0],u),true);
        return skin(x,a+v*w,.041,side);
      },c);
    }
    function aerial(x,height,sweep=.32){
      const p=skin(x,PI/2);
      patch(1,1,(u,v)=>p.clone().add(pt(sweep*v+u*mix(.38,.08,v),height*v)),steel,seam);
    }
    return {skin,wind,pane,hatch,stripe,aerial};
  }
  // A lifting surface can be horizontal, vertical or canted. Sections give
  // distance from the root, leading edge station and chord. The hinge line
  // and the ribs use the same airfoil coordinates as the opaque faces.
  function foil(rows,base,cant,{thick=.115,ribs=8,hinge=.72,split=.58,fin=false,rootZ=0,tip=false,cap=false,slash=false}={}){
    const rad=cant*PI/180,h=sin(rad),w=cos(rad),span=rows.at(-1)[0];
    const chord=[0,.014,.055,.14,.29,.47,hinge,.91,1];
    const step=t=>chord[Math.round(t*(chord.length-1))];
    const cuts=rows.map(r=>r[0]/span);
    for(let i=1;i<ribs;i++)if(cuts.every(t=>abs(t-i/ribs)>.025))cuts.push(i/ribs);
    cuts.sort((a,b)=>a-b);
    for(const side of fin?[1]:sides){
      const at=(t,u,face=1,offset=0)=>{
        const [d,x,c]=section(rows,t*span);
        const half=c*thick*5*(.2969*sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1015*u**4);
        const r=face*(half+offset);
        return pt(x+u*c,base+d*h+r*w,side*(rootZ+d*w-r*h));
      };
      const along=(u,face,c)=>path(cuts.map(t=>at(t,u,face,.006)),c);
      for(const face of sides){
        patch(chord.length-1,cuts.length-1,(u,v)=>at(cuts[Math.round(v*(cuts.length-1))],step(u),face),
          (u,v)=>step(u)>=hinge?navy:face<0?dark:step(u)<.25?steel:0x1e3045);
        for(const t of cuts)path(chord.slice(0,-2).map(u=>at(t,u,face,.008)),t===1?ink:seam);
        along(hinge,face,seam);
        for(const t of [split,.98])path([at(t,hinge,face,.012),at(t,1,face,.012)],gold);
        stroke(12,u=>at(mix(split,.98,u),hinge,face,.013),gold);
        if(slash)for(const [a,d,c] of [[.49,.115,gold],[.65,.035,alloy]]){
          patch(8,2,(u,v)=>at(a+.14*u+v*d,.055+(hinge-.115)*u,face,.025),c);
        }
      }
      if(cap){
        // Access plates and the flap/aileron break on the trailing edge.
        for(const side of sides){
          for(const d of [.21,.39,split-.035]){
            path([at(d,.72,side,.014),at(d,.985,side,.014)],seam);
          }
          stroke(16,u=>at(.44+.009*sin(tau*u),.58+.036*cos(tau*u),side,.018),seam);
        }
      }
      along(0,1,ink);
      along(1,1,ink);
      stroke(12,u=>at(mix(split,.98,u),1,1,.009),gold);
      patch(chord.length-1,1,(u,v)=>at(1,step(u),v*2-1),steel,ink);
      if(cap)stroke(14,t=>at(.32+.012*sin(t*tau),.34+.045*cos(t*tau),1,.018),ink);
      if(tip)path([at(.975,.08),at(1,.08)],gold);
    }
  }
  function prop(x,y,z,r,n,phase=.25){
    loft([[x,.018,y-.018,y+.018],[x+.18,.28,y-.28,y+.28],[x+.55,.44,y-.44,y+.44],[x+.94,.46,y-.46,y+.46]],
      {z,steps:16,rings:[x+.7,x+.94],rails:[0,PI,.5*PI,-.5*PI]});
    const rotor=moving("propeller",pt(x+.72,y,z),()=>{
      for(let i=0;i<n;i++){
        const a=phase+i*tau/n;
        const blade=(u,v)=>{
          const radius=mix(.35,r,u),width=.075+.29*sin(PI*u)**.55;
          const sweep=.19*u*u+width*(v-.5);
          return pt(x+.72+(.5-v)*width*(.9-.78*u),y+radius*cos(a)-sweep*sin(a),z+radius*sin(a)+sweep*cos(a));
        };
        patch(12,1,blade,(u,v)=>u>.91?gold:navy,gold);
        path([blade(.86,0),blade(.86,1)],ink);
      }
    });
    if(rotor)rotors.push(rotor);
  }
  function inlet(x,y,z,w,h){
    const oval=(u,v)=>pt(x-.045*v,y+h*v*sin(tau*u),z+w*v*pow(cos(tau*u),.78));
    patch(16,1,oval,night);
    stroke(16,u=>oval(u,1),ink);
  }
  function cowling(x,y,w){
    for(const s of sides){
      inlet(x-.014,y+.05,s*.88,w,.24);
      rod(pt(x+2.7,y-1.05,s*.77),pt(x+3.23,y-1.52,s*.77),.105,dark);
    }
    inlet(x-.018,y-.58,0,.39,.13);
  }
  function wheel(x,y,z,r,pants){
    const tire=(u,v)=>{
      const rad=r*(.74+.26*cos(tau*v));
      return pt(x+rad*sin(tau*u),y+rad*cos(tau*u),z+r*.33*sin(tau*v));
    };
    patch(18,8,tire,0x080f18);
    for(const v of [0,.16,.84])stroke(18,u=>tire(u,v),seam);
    for(const s of sides){
      const hub=(u,v)=>pt(x+r*v*.49*sin(tau*u),y+r*v*.49*cos(tau*u),z+s*.22*r);
      patch(14,1,hub,steel);
      stroke(14,u=>hub(u,1),ink);
    }
    if(pants){
      const rows=[[-1.35,.04,.44,.51],[-1,.5,-.04,1.02],[0,.58,-.29,1.23],[1.4,.36,.06,.86],[2.32,.01,.45,.5]]
        .map(([d,w,l,h])=>[x+d*r,w*r,y+l*r,y+h*r]);
      const fair=loft(rows,{z,steps:16,rings:[x],rails:[0,PI,PI/2]});
      for(const s of sides)stroke(18,u=>fair(x+r*mix(-1.28,2.26,u),-.22+.25*u,.015,s),gold);
    }
  }
  function fixedGear(nose,main,half,y,pants){
    const r=.63;
    for(const s of sides){
      const z=half*s;
      rod(pt(main-.32,-1.13,z*.55),pt(main,y+.38,z),.122);
      rod(pt(main,y+.39,z),pt(main,y,z-s*.21),.075,alloy);
      wheel(main,y,z,r,pants);
    }
    rod(pt(nose-.36,-.93),pt(nose,y+.5),.115);
    for(const s of sides)rod(pt(nose,y+.52),pt(nose,y-.08,s*.22),.06);
    wheel(nose,y-.08,0,.55,pants);
  }
  // These two aircraft are shown clean in the banner. Radio needs wheels
  // that meet the runway, and individual struts that fold into the airframe.
  function retractable(main,track,mainY,nose,noseY,ground){
    if(!articulated)return;
    for(const side of [-1,0,1]){
      const x=side?main:nose,z=side*track,r=side?.65:.48;
      const top=pt(x,side?mainY:noseY,z),hub=pt(x,ground+r,z);
      const part=moving("gear",top,()=>{
        const fork=hub.clone().add(pt(0,r*.91));
        rod(top,fork,side?.105:.09,alloy);
        for(const sign of sides)rod(fork,hub.clone().add(pt(0,0,sign*r*.31)),.052);
        wheel(x,hub.y,z,r,false);
      });
      gear.push({part,side});
    }
  }
  function finish(){
    attach(root,b);
    return root;
  }
  return {body,pt,rod,path,stroke,patch,loft,foil,prop,cowling,inlet,wheel,fixedGear,retractable,rotors,gear,finish};
}

// SF50. Dorsal turbofan, paired ruddervators and the shorter ventral fins.
function vision({body,foil,loft,pt,stroke,path,patch,retractable}){
  retractable(14.3,4.51,-1.21,4.9,-2.34,-4.16);
  const hull=body([[0,.03,-1.04,-.98],[.8,1.12,-1.66,-.28],[2,1.84,-2.15,.27],
    [4,2.34,-2.56,.73],[5.4,2.57,-2.72,1.16],[7.9,2.86,-2.78,2.68],[10,2.93,-2.76,2.97],
    [13.3,2.82,-2.68,2.89],[16.5,2.45,-2.36,2.4],[19.7,1.9,-1.51,1.86],
    [23.5,1.04,-.42,1.58],[26.4,.6,.28,1.41],[28,.1,.84,1.13]],[2.25,4.9,13.65,17.1,21.7,26.2]);
  hull.wind(4.98,7.87,.17);
  hull.pane(8.24,10.72,.065,1.02,.25,.15);
  hull.pane(10.99,13.31,.07,.9,.06,.14);
  hull.pane(13.66,15.97,.11,.81,.01,.26);
  hull.hatch([[8.16,1.13],[10.83,1.1],[10.87,-.48],[10.5,-.74],[8.44,-.71],[8.08,-.54]],10.17,[-1]);
  hull.hatch([[1.69,.14],[4.67,.25],[4.72,-.18],[2,-.28]]);
  hull.stripe([[.45,-.13,.01],[5,-.29,.11],[12,-.35,.14],[17,-.24,.21],[22,.03,.17],[27,.46,.025]]);
  hull.stripe([[2,-.33,.008],[12,-.49,.038],[19,-.32,.078],[25,.12,.025]],alloy);
  hull.aerial(12,.62);
  foil([[0,10.8,7.55],[3,11.36,6.92],[9,12.9,4.92],[18.9,15.6,2.47],[19.44,16.05,1.93]],
    -1.77,5.6,{split:.62,ribs:11,tip:true,cap:true});
  foil([[0,21.4,5.9],[1.4,22.33,5.25],[8.8,28.18,2.52]],.69,46,{split:.1,slash:true,thick:.085,ribs:5});
  foil([[0,21.9,4.63],[2.45,25.67,1.32]],.49,-52,{ribs:2,split:.99,thick:.075});
  // Blended pylon, rolled intake lip over a recessed fan and hollow exhaust.
  loft([[15.9,.21,1.79,2.31],[17.9,.84,1.42,2.61],[20.3,.88,1.5,2.67],[23.3,.18,1.26,1.77]],{rails:[0,PI]});
  const circle=(x,r,a)=>pt(x,3.27+r*sin(a),r*cos(a));
  const duct=[[17.47,1.02],[17.31,1.08],[17.29,1.22],[17.49,1.31],[18.32,1.38],[20.13,1.32],
    [21.36,1.18],[22.18,1],[22.34,.85],[22.94,.78],[22.98,.69],[22.3,.58]];
  const point=(u,v)=>{const [x,r]=duct[Math.round(u*(duct.length-1))];return circle(x,r,v*tau)};
  patch(duct.length-1,32,point,(u,v)=>u<.17||u>.79?dark:sin(tau*v)>0?steel:navy);
  for(const i of [0,2,4,6,7,9,10])stroke(32,u=>circle(...duct[i],tau*u),i===2?gold:ink);
  for(let i=0;i<8;i++)path(duct.map(([x,r])=>circle(x,r,tau*i/8)),seam);
  patch(1,28,(u,v)=>circle(17.79,u*1.21,v*tau),night);
  patch(1,24,(u,v)=>circle(22.31,.64*u,v*tau),night);
  for(let i=0;i<16;i++)stroke(5,t=>circle(17.75,mix(.25,1.08,t),tau*i/16+t*.23),seam);
  stroke(16,t=>circle(17.68,.24,t*tau),alloy);
}

// SR22. Curving canopy, tapered outboard panels and long wheel fairings.
function cirrus({body,foil,prop,cowling,fixedGear}){
  const fus=body([[.92,1.45,-.87,.78],[1.5,1.61,-1.12,.92],[4.8,1.95,-1.42,1.11],[5.87,2.03,-1.53,1.31],
    [8.45,2.17,-1.61,2.67],[10.44,2.17,-1.57,2.78],[12.5,1.99,-1.35,2.56],[15.2,1.49,-.96,1.85],
    [18,.97,-.45,1.25],[22,.53,.06,.95],[24.6,.38,.32,.83],[25.76,.08,.56,.7]],[1.31,4.84,12.96,16.24,20.78,24.41]);
  fus.wind(5.44,8.12,.075);
  fus.pane(8.39,11.03,.063,1.14,.33,.08);
  fus.pane(11.34,15.05,.09,1.04,.09,1.95);
  fus.hatch([[8.17,.21],[8.45,1.24],[11.12,1.21],[11.22,-.37],[10.6,-.67],[8.38,-.67],[7.65,-.43]],10.58);
  fus.hatch([[13.26,.015],[15.34,.014],[15.21,-.65],[13.28,-.68]]);
  fus.stripe([[1,-.18,.01],[4.6,-.26,.09],[11,-.49,.15],[14,-.4,.12],[18.4,.13,.36],[22.4,.96,.02]]);
  fus.stripe([[4,-.08,.01],[10,-.25,.04],[14,-.2,.05],[19.4,.82,.018]],alloy);
  fus.aerial(13.5,.69);
  // Outboard leading-edge cuff and tapered tips.
  foil([[0,6.8,5.5],[3.3,6.85,5.34],[10.63,7.66,3.87],[10.8,7.36,4.15],[18.6,8.63,2.48],[19.24,9.23,1.57]],
    -1.23,4.9,{split:.595,ribs:11,cap:true,tip:true});
  foil([[0,20.19,5.76],[.82,21.17,4.79],[4.27,24.12,1.88]],.56,90,{fin:true,split:.14,slash:true,ribs:4});
  foil([[0,21.42,3.8],[5.78,22.67,2.3],[6.23,23,1.85]],.42,3,{split:.075,ribs:4});
  prop(0,0,0,3.25,3);cowling(.92,0,.49);
  fixedGear(3.12,9.51,5.36,-3.46,true);
}

// PA-28-181 Archer. Squarer cabin, constant-chord inner panels,
// exposed oleos and a single moving stabilator with an anti-servo tab.
function archer({body,foil,prop,cowling,rod,pt,wheel}){
  const fus=body([[.92,1.42,-.86,.74],[1.5,1.53,-1.14,.8],[4.79,1.75,-1.48,.88],
    [5.86,1.86,-1.61,1.07],[7.63,1.89,-1.7,2.21],[10.72,1.89,-1.65,2.25],[12.48,1.71,-1.45,2.14],
    [14.64,1.32,-1.03,1.47],[17.86,.88,-.42,1.03],[21.72,.46,.08,.87],[23.3,.08,.39,.65]],
    [1.46,4.81,11.1,15.05,18.4,21.55],.72);
  fus.wind(5.38,7.33,.17);
  fus.pane(7.69,10.94,.18,1.03,.13,.08);
  fus.pane(11.26,13.99,.18,.99,0,.63);
  fus.hatch([[7.34,.95],[10.99,1.16],[11.06,-.5],[10.79,-.78],[7.41,-.75],[7.21,-.43]],10.36,[1]);
  fus.hatch([[12.94,.03],[14.8,.03],[14.71,-.78],[12.96,-.78]],null,[1]);
  fus.stripe([[1,-.15,.05],[10,-.12,.11],[16,-.068,.18],[22.4,.21,.25]]);
  fus.stripe([[1,-.34,.022],[10,-.31,.047],[16,-.34,.08],[22.4,-.19,.11]],alloy);
  fus.aerial(10.82,.93,.19);fus.aerial(15.91,.61);
  foil([[0,6.47,5.61],[7.5,6.47,5.61],[17.19,7.76,3.16],[17.87,8.08,2.77]],
    -1.41,6.7,{split:.596,ribs:10,tip:true,cap:true,thick:.146});
  foil([[0,17.16,6.28],[.64,19.1,4.54],[2.97,21.5,2.5]],.53,90,{fin:true,ribs:5,split:.09,slash:true});
  foil([[0,20.95,3.03],[5.62,20.95,3.03],[6.16,21.18,2.55]],.31,0,{split:.08,hinge:.82,ribs:4});
  prop(0,0,0,3.16,2,.57);cowling(.92,0,.47);
  for(const s of sides){
    const z=5.12*s;
    rod(pt(9.35,-.63,z),pt(9.38,-2.51,z),.15);
    rod(pt(9.38,-2.49,z),pt(9.55,-3.16,z-.25*s),.08,alloy);
    rod(pt(8.78,-1.02,z*.89),pt(9.38,-2.51,z),.056);
    wheel(9.55,-3.16,z,.68,false);
    rod(pt(3.44,-2.76),pt(3.26,-3.25,s*.24),.06);
  }
  rod(pt(3.65,-1.15),pt(3.44,-2.78),.13);
  wheel(3.26,-3.25,0,.59,false);
}

// DA42. Glider-like wing with upturned tips, a high T-tail and two
// separately lofted engine pods blending into the wing. Gear retracted.
function diamond({body,foil,loft,prop,inlet,pt,rod,stroke,retractable}){
  retractable(10.74,6.72,-.89,3.1,-1.19,-4.04);
  const fus=body([[0,.04,-.41,-.32],[1.22,1.19,-1.15,.49],[3.92,1.7,-1.6,.86],[6.24,1.97,-1.77,1.14],
    [9,2.07,-1.75,2.63],[11.22,2.04,-1.65,2.68],[13.5,1.8,-1.33,2.29],[16.2,1.17,-.67,1.57],
    [19,.72,-.15,1.14],[24.24,.38,.39,1.05],[26.9,.1,.62,1]],[2.91,5.54,14.92,18.61,22.95]);
  fus.wind(5.68,9.24,.01);
  fus.pane(9.58,11.61,.014,1.23,.1,.02);
  fus.pane(11.94,14.91,.08,1.08,.08,.79);
  fus.hatch([[6.53,-.09],[11.72,-.131],[11.79,1.4],[9.66,1.41],[9.41,1.25],[9.25,-.02]]);
  fus.hatch([[.93,.35],[5.32,.45],[5.4,-.14],[1,-.21]]);
  fus.stripe([[.73,-.21,.022],[4,-.37,.15],[11,-.47,.11],[16,-.16,.29],[22,.36,.28],[25,.15,.02]]);
  fus.stripe([[1,-.53,.02],[10,-.63,.04],[16,-.39,.065],[23,.13,.065]],alloy);
  fus.aerial(14.5,.59);
  foil([[0,8.55,6.35],[6,8.58,6.11],[12,9.64,4.49],[19,10.7,2.71],[21.68,11.26,1.73]],
    -1.19,4.05,{split:.64,ribs:13,cap:true});
  foil([[0,11.26,1.73],[.43,11.51,1.44],[1.79,12.23,.68]],.34,69,{rootZ:21.62,ribs:2,thick:.08,tip:true,split:.1});
  foil([[0,19.3,7.88],[1.12,21.8,5.53],[6.08,24.67,3.39]],.79,90,{fin:true,ribs:5,split:.08,slash:true});
  foil([[0,24.69,3.36],[5.12,25.61,2.31],[5.57,25.97,1.98]],6.82,0,{split:.09,ribs:4});
  for(const s of sides){
    const z=s*6.72;
    const nacelle=loft([[5.21,1,-.77,.73],[5.75,1.21,-1.04,1.05],[7.6,1.27,-1.29,1.06],
      [9,1.18,-1.41,.84],[11.68,.96,-1.22,.21],[14.3,.42,-.81,-.36],[15.08,.02,-.59,-.53]],
      {z,power:.84,rings:[5.82,8.38,10.41,12.8],rails:[0,PI,.5*PI,-.5*PI]});
    for(const dir of sides){
      inlet(5.19,.11,z+dir*.68,.258,.24);
      stroke(23,t=>nacelle(5.51+t*5.9,.3+.19*t,.025,dir),gold);
    }
    inlet(5.2,-.58,z,.45,.117);
    rod(pt(7.35,-.71,z+s*.92),pt(8.62,-1.15,z+s*1.41),.096,dark);
    prop(4.29,0,z,3.18,3,.18);
  }
}

// Pitts S-2C. Staggered wings, centre cabanes, interplane struts,
// crossed flying wires, tandem bubble canopy and a small tailwheel.
function pitts({body,foil,loft,prop,cowling,pt,rod,path,wheel}){
  const fus=body([[.92,1.38,-.94,.86],[1.63,1.47,-1.22,1.02],[3.44,1.42,-1.34,1.06],
    [5.07,1.36,-1.32,1.02],[7.93,1.31,-1.1,1.24],[10.19,1.09,-.8,1.53],
    [11.5,.89,-.59,1.39],[14,.51,-.24,.94],[16.92,.09,.01,.64]],[1.26,3.48,5.27,10.29,11.69,13.71,15.16],.84);
  fus.stripe([[1,-.12,.03],[5,-.17,.21],[10,.015,.17],[14,.11,.26],[16.54,.61,.027]]);
  fus.stripe([[1,-.36,.028],[8,-.39,.07],[15,-.25,.08]],alloy);
  const canopy=loft([[4.89,.29,.84,1.04],[5.57,.99,.68,1.95],[6.72,1.19,.56,2.48],
    [8.88,1.13,.61,2.57],[10.3,.93,.75,2.17],[11.06,.57,.97,1.37]],{fill:night,rings:[5.87,8.11,10.18],rails:[-.36,PI+.36,PI/2]});
  for(const s of sides){
    path(seq(20,u=>canopy(5.28+u*5.4,-.45,.036,s)),ink);
    path(seq(20,u=>canopy(5.28+u*5.4,1.01,.034,s)),seam);
  }
  foil([[0,2.62,3.24],[9.52,3.59,3.16],[10,3.86,2.75]],3.1,0,{ribs:10,split:.42,thick:.13});
  foil([[0,4.41,3.23],[8.64,4.44,3.12],[9.04,4.73,2.77]],-1.01,2,{ribs:9,split:.42,thick:.13});
  for(const s of sides){
    for(const x of [3.19,4.97])rod(pt(x+.24,.45,s*1.17),pt(x,3.08,s*1.64),.056);
    const top=pt(4.01,3.1,s*6.79),low=pt(4.85,-.77,s*6.79);
    rod(top,low,.072);rod(pt(6.02,3.1,s*6.79),low,.074);
    rod(pt(6.02,3.1,s*6.79),pt(6.84,-.77,s*6.79),.072);
    path([pt(4.95,-.94,s*1.21),top],seam);
    path([pt(3.45,3.08,s*1.75),low],seam);
    path([pt(6.59,-.9,s*1.16),pt(6.02,3.1,s*6.79)],seam);
    rod(pt(4.82,-.86,s*1.01),pt(3.88,-3.36,s*2.52),.129);
    rod(pt(3.63,-1.01,s*.83),pt(3.88,-3.36,s*2.52),.07);
    wheel(3.88,-3.45,s*2.56,.52,true);
  }
  foil([[0,12.43,4.94],[1.05,13.4,4.35],[3.23,14.66,2.73],[3.65,15.09,1.69]],.34,90,{fin:true,hinge:.52,ribs:4,split:.03,slash:true});
  foil([[0,13.48,3.49],[3.7,13.72,3.09],[4.23,14.39,1.73]],.26,0,{split:.095,hinge:.55,ribs:4});
  rod(pt(15.56,-.09),pt(16.88,-.56),.07);
  wheel(16.89,-.63,0,.28,false);
  prop(0,0,0,3.18,3,.55);cowling(.92,0,.42);
}

const designs={sf50:vision,sr22:cirrus,pa28:archer,da42:diamond,s2c:pitts};
export function buildDisplayPlane(T,id){
  const model=airframeKit(T);
  designs[id](model);
  const root=model.finish();
  root.name=id;
  return root;
}

// Animated variant for nearby traffic. Same contours and paint, no trace
// buffers. Rotation and retraction never require a geometry rebuild.
export function buildTrafficPlane(T,id){
  const model=airframeKit(T,true);
  designs[id](model);
  const root=model.finish();
  root.name=id;
  const {rotors,gear}=model;
  return {root,pose(prop,extension){
    for(const rotor of rotors)rotor.rotation.x=prop;
    for(const {part,side} of gear){
      part.visible=extension>0;
      const angle=(1-extension)*PI/2;
      if(side)part.rotation.x=side*angle;
      else part.rotation.z=-angle;
    }
  }};
}
