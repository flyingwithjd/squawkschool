// Shared exterior geometry for the home banner and Radio. Coordinates in the station
// tables are feet aft of the spinner, height, and distance to starboard.
// These are display models, independent of the trainer's articulated airframe.
import {EDGE as ink,RIB as seam,RIM as rim} from "./airframe-wire.js?v=c4c21baf9d";
import {cabinCurve,section,sectionWidth} from "./cabin-curve.js?v=c4c21baf9d";
import {exteriorBatches} from "./skyhawk-skin.js?v=c4c21baf9d";

const {PI,sin,cos,sqrt,abs}=Math, tau=2*PI;
const sides=[-1,1],mix=(a,b,t)=>a+(b-a)*t;
const seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const pow=(x,p)=>Math.sign(x)*abs(x)**p;

// Build into indexed panels and only the intentional edges. No triangulation
// diagonals, transparent glass, textures, or independent objects per rib.
function airframeKit(T,articulated=false,accent){
  const batch=()=>({points:[],indices:[],edges:[],colors:[]});
  const palette=new Map(),root=new T.Group(),attach=exteriorBatches(T);
  const rotors=[],gear=[];
  let b=batch();
  // On Home these panels go into the same two buffers as the fuselage. In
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
  function patch(n,m,f,edge){
    const start=b.points.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m;
      f(u,v).toArray(b.points,b.points.length);
      const k=start+j*(n+1)+i;
      if(i&&j)b.indices.push(k-n-2,k-n-1,k,k,k-1,k-n-2);
    }
    if(edge)outline(n,m,f,edge);
  }
  function outline(n,m,f,edge){
    for(const t of [0,1]){
      stroke(n,u=>f(u,t),edge);
      stroke(m,v=>f(t,v),edge);
    }
  }
  function rod(a,end,r){
    const axis=end.clone().sub(a).normalize();
    const right=axis.clone().cross(abs(axis.y)>.95?pt(0,0,1):pt(0,1)).normalize();
    const up=axis.clone().cross(right);
    const arm=(u,v)=>a.clone().lerp(end,v).addScaledVector(right,r*cos(u*tau)).addScaledVector(up,r*sin(u*tau));
    patch(8,1,arm);
    for(const u of [0,.5])path([arm(u,0),arm(u,1)],rim);
  }
  // Cross sections [station, half breadth, keel, crown]. The same surface
  // sampler holds the windows and access hatches against the skin.
  function loft(rows,{z=0,power=1,rings=[],rails=[],steps=24}={}){
    function surface(x,a,lift=0,side=1){
      const [,w,low,high]=section(rows,x,true);
      return pt(x,(low+high)/2+((high-low)/2+lift)*pow(sin(a),power),z+side*(w+lift)*pow(cos(a),power));
    }
    const ring=(x,c=ink)=>stroke(steps,u=>surface(x,u*tau,.018),c);
    const first=rows[0][0],last=rows.at(-1)[0];
    const at=t=>{
      const f=t*(rows.length-1),i=Math.min(rows.length-2,Math.floor(f));
      return mix(rows[i][0],rows[i+1][0],f-i);
    };
    const columns=(steps>=32?4:2)*(rows.length-1);
    (b.lofts??=[]).push({points:b.points,offset:b.points.length,rows:columns+1,steps,across:true});
    patch(columns,steps,(u,v)=>surface(at(u),tau*v));
    for(const x of rings)ring(x);
    for(const a of rails)stroke(rows.length*2,u=>surface(at(u),a,.012),seam);
    for(const x of [first,last])patch(steps,1,(u,v)=>surface(x,u*tau).lerp(surface(x,u*tau+PI),v/2));
    return surface;
  }
  function body(rows,rings,power=.9,{sill=-.022,panels=[],lower=-.64}={}){
    const skin=loft(rows,{rings,power,steps:32,rails:[-PI/2,lower,PI-lower]});
    // Stop the frame at each cabin door or baggage hatch. Each opening
    // gives its side (0 for both), sill intersections and floor height.
    const left=rows[0][0],right=rows.at(-1)[0],spacing=(right-left)/13;
    for(const side of sides){
      const cuts=panels.filter(([s])=>!s || s===side);
      let from=left;
      for(const [,end,next] of [...cuts,[side,right,right]]){
        stroke(Math.ceil((end-from)*4),t=>skin(mix(from,end,t),sill,.02,side),ink);
        from=next;
      }
      for(let i=1;i<13;i++){
        const x=left+spacing*i;
        if(rings.some(r=>abs(x-r)<spacing*.47))continue;
        const cut=cuts.find(([,a,b])=>x>=a&&x<=b);
        let top=sill;
        if(cut){
          const [,,low,high]=section(rows,x,true);
          top=Math.asin(pow((2*cut[3]-low-high)/(high-low),1/power));
        }
        stroke(8,t=>skin(x,mix(top,-PI/2,t),.018,side),seam);
      }
    }
    // From center sill to center header on each side. Sample the angle
    // around the hull so the screen can wrap smoothly over the crown.
    function screen(coords,divider=false){
      for(const s of sides)path(cabinCurve((x,a)=>skin(x,a,.025,s),coords,9),rim);
      if(divider)stroke(16,u=>skin(mix(coords[0][0],coords.at(-1).at(-2),u),PI/2,.022),ink);
    }
    // Side glass and door outlines use actual elevations. A constant
    // polar angle would warp the sill where the roof drops aft.
    function sidePath(coords,c=ink,faces=sides){
      for(const s of faces)path(cabinCurve((x,y)=>{
        const [,w,low,high]=section(rows,x,true);
        const width=sectionWidth(y,w,low,high,2/power);
        return pt(x,y,s*(width+.026));
      },coords,c===seam?5:7),c);
    }
    function aerial(x,height,sweep=.32){
      const p=skin(x,PI/2);
      patch(1,1,(u,v)=>p.clone().add(pt(sweep*v+u*mix(.38,.08,v),height*v)),ink);
    }
    return {skin,screen,sidePath,aerial};
  }
  // A lifting surface can be horizontal, vertical or canted. Sections give
  // distance from the root, leading edge station and chord. The hinge line
  // and the ribs use the same airfoil coordinates as the depth mask.
  function foil(rows,base,cant,{thick=.115,ribs=8,hinge=.72,split=.58,fin=false,rootZ=0,tip=false,cap=false,fixed=false,stabilator=false}={}){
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
      // Accent actual moving panels only. Leave the roots, tips, winglets
      // and ventral fins in their neutral ink on the rotating display.
      const gold=!fixed && accent;
      const start=cap || split>.3 ? .12 : .09;
      const along=(u,face,c)=>{
        if(!gold || (u<hinge && !stabilator))return path(cuts.map(t=>at(t,u,face,.006)),c);
        const sections=[0,start,.98,1];
        for(let i=1;i<sections.length;i++){
          const a=sections[i-1],b=sections[i];
          const span=[a,...cuts.filter(t=>t>a && t<b),b];
          path(span.map(t=>at(t,u,face,.008)),i===2?gold:c);
        }
      };
      for(const face of sides){
        patch(chord.length-1,cuts.length-1,(u,v)=>at(cuts[Math.round(v*(cuts.length-1))],step(u),face));
        for(const t of cuts)path(chord.slice(0,-2).map(u=>at(t,u,face,.008)),stabilator && gold ? gold : t===1?rim:fin?ink:seam);
        along(hinge,face,ink);
        if(cap || (span>7 && !fin))along(.29,face,seam);
        const ends=gold ? [start,...(split>start+.04 && split<.97?[split]:[]),.98] : [split,.98];
        for(const t of ends)path([at(t,hinge,face,.012),at(t,1,face,.012)],gold||ink);
      }
      if(cap){
        // Access plates and the flap/aileron break on the trailing edge.
        for(const side of sides){
          for(const d of [.21,.39,split-.035]){
            path([at(d,.72,side,.014),at(d,.985,side,.014)],gold||seam);
          }
          stroke(16,u=>at(.44+.009*sin(tau*u),.58+.036*cos(tau*u),side,.018),seam);
        }
      }
      along(0,1,rim);
      along(1,1,rim);
      patch(chord.length-1,1,(u,v)=>at(1,step(u),v*2-1),rim);
      if(cap)stroke(14,t=>at(.32+.012*sin(t*tau),.34+.045*cos(t*tau),1,.018),ink);
      if(tip)path([at(.975,.08),at(1,.08)],ink);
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
        patch(12,1,blade,accent||rim);
        path([blade(.86,0),blade(.86,1)],accent||ink);
      }
    });
    if(rotor)rotors.push(rotor);
  }
  function inlet(x,y,z,w,h){
    const oval=(u,v)=>pt(x-.045*v,y+h*v*sin(tau*u),z+w*v*pow(cos(tau*u),.78));
    patch(16,1,oval);
    stroke(16,u=>oval(u,1),rim);
  }
  function cowling(x,y,w){
    for(const s of sides){
      inlet(x-.014,y+.05,s*.88,w,.24);
      rod(pt(x+2.7,y-1.05,s*.77),pt(x+3.23,y-1.52,s*.77),.105);
    }
    inlet(x-.018,y-.58,0,.39,.13);
  }
  function wheel(x,y,z,r,pants){
    const tire=(u,v)=>{
      const rad=r*(.74+.26*cos(tau*v));
      return pt(x+rad*sin(tau*u),y+rad*cos(tau*u),z+r*.33*sin(tau*v));
    };
    patch(18,8,tire);
    for(const v of [0,.16,.84])stroke(18,u=>tire(u,v),v===0?rim:seam);
    for(const s of sides){
      const hub=(u,v)=>pt(x+r*v*.49*sin(tau*u),y+r*v*.49*cos(tau*u),z+s*.22*r);
      patch(14,1,hub);
      stroke(14,u=>hub(u,1),ink);
    }
    if(pants){
      const rows=[[-1.35,.04,.44,.51],[-1,.5,-.04,1.02],[0,.58,-.29,1.23],[1.4,.36,.06,.86],[2.32,.01,.45,.5]]
        .map(([d,w,l,h])=>[x+d*r,w*r,y+l*r,y+h*r]);
      loft(rows,{z,steps:16,rings:[x],rails:[0,PI,PI/2]});
    }
  }
  function fixedGear(nose,main,half,y,pants){
    const r=.63;
    for(const s of sides){
      const z=half*s;
      rod(pt(main-.32,-1.13,z*.55),pt(main,y+.38,z),.122);
      rod(pt(main,y+.39,z),pt(main,y,z-s*.21),.075);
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
        rod(top,fork,side?.105:.09);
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
  return {body,pt,rod,path,stroke,patch,loft,foil,prop,cowling,inlet,wheel,fixedGear,retractable,rotors,gear,finish,accent};
}

// SF50. Dorsal turbofan, paired ruddervators and the shorter ventral fins.
function vision({body,foil,loft,pt,stroke,path,patch,retractable,accent}){
  retractable(14.3,4.51,-1.21,4.9,-2.34,-4.16);
  const hull=body([[0,.028,-1.38,-1.31],[.29,.66,-1.72,-.99],[1.36,1.48,-2.05,-.52],
    [3.18,2.07,-2.44,.19],[4.47,2.39,-2.62,.70],[6,2.62,-2.77,1.68],
    [7.9,2.81,-2.87,2.51],[10.8,2.94,-2.86,2.95],[13.1,2.86,-2.76,2.86],
    [15.85,2.55,-2.45,2.33],[18.8,2.04,-1.86,1.76],[21.9,1.46,-1.02,1.39],
    [25.5,.81,-.2,1.07],[29.45,.37,.35,.87],[30.63,.035,.69,.78]],[1.33,4.03,18.9,22.94,26.42,29.45],.96,
    {panels:[[-1,7.89,10.38,-2.19]],lower:-.95});
  // The SF50 screen is a wide visor. Its sill sweeps almost as far
  // back as the header, with a rounded corner just ahead of the door.
  hull.screen([[4.54,PI/2],[4.54,1.19,4.83,.875,5.31,.67],
    [5.90,.419,6.53,.273,7.05,.25],[7.72,.215,7.98,.35,8.16,.58],
    [8.36,.83,8.29,.943,8.03,1.004],[7.66,1.10,7.14,1.25,7.14,PI/2]],true);
  // Three progressively smaller cabin windows. The forward port
  // window sits inside the cabin door.
  function cabinWindow(x,base,w,h,rake){
    const pane=[[.36,0],[.07,0,-.005,.105,0,.43],[.005,.84,.135,1,.53,1],
      [.88,1,1,.88,1,.57],[1,.12,.865,0,.54,0],[.36,0]];
    hull.sidePath(pane.map(row=>row.map((v,j)=>j%2?base+h*v:x+w*v+rake*row[j+1])),rim);
  }
  cabinWindow(8.5,.48,1.54,1.51,.41);
  cabinWindow(10.81,.50,1.47,1.39,.31);
  cabinWindow(13.03,.54,1.18,1.12,.20);
  hull.sidePath([[7.95,-.05],[8.51,1.97],[8.6,2.24,8.78,2.36,9.1,2.36],
    [10.32,2.36],[10.72,2.36,10.87,2.18,10.79,1.82],[9.95,-1.83],
    [9.88,-2.10,9.7,-2.19,9.46,-2.19],[7.82,-2.19],
    [7.48,-2.19,7.38,-2.05,7.48,-1.72],[7.95,-.05]],seam,[-1]);
  hull.sidePath([[8.72,.24],[9.4,.24]],ink,[-1]);
  for(const s of sides){
    stroke(10,t=>hull.skin(mix(1.33,3.47,t),mix(.08,.255,t),.02,s),seam);
    stroke(10,t=>hull.skin(3.47-.35*t*t,mix(.255,PI/2,t),.02,s),seam);
  }
  hull.aerial(13.54,.32,.19);
  // Nearly straight trailing edge, swept leading edge and turned-up tips.
  foil([[0,10.83,5.98],[3,11.04,5.69],[10,11.68,4.88],[18.42,12.48,3.88],[19.15,12.87,3.42]],
    -1.63,3.8,{split:.62,ribs:11,tip:true,cap:true});
  foil([[0,12.87,3.42],[.37,13.27,2.65],[.64,14.88,.94]],-.35,69,{rootZ:19.12,ribs:1,thick:.06,fixed:true});
  foil([[0,23.9,5.43],[1.33,24.73,4.7],[9.18,28.14,2.55]],.54,40,{split:.1,thick:.085,ribs:5});
  foil([[0,24.35,4.86],[2.45,26.46,2.9]],.46,-37,{ribs:2,split:.99,thick:.075,fixed:true});
  // The nacelle descends toward the exhaust. The inlet has a flatter
  // bottom, a neutral rolled lip and a smaller fan recessed behind it.
  loft([[15.37,.1,2.12,2.35],[17.24,.81,1.66,2.64],[20.45,.85,1.31,2.25],
    [23.92,.14,1.24,1.5]],{rails:[0,PI]});
  function circle(x,r,a){
    const s=sin(a),h=s<0?-.77*(-s)**.68:.95*s;
    return pt(x+.19*h*r,3.23-.202*(x-16.31)+h*r,r*cos(a));
  }
  const duct=[[16.46,.98],[16.18,1.04],[16.14,1.14],[16.42,1.23],[17.73,1.31],
    [20.32,1.26],[22.36,1.09],[23.31,.94],[23.4,.79],[23.67,.73],[23.68,.62],[23.21,.57]];
  const point=(u,v)=>{const [x,r]=duct[Math.round(u*(duct.length-1))];return circle(x,r,v*tau)};
  patch(duct.length-1,32,point);
  for(const i of [0,2,4,6,7,9,10])stroke(32,u=>circle(...duct[i],tau*u),i===2?rim:ink);
  for(let i=0;i<8;i++)path(duct.map(([x,r])=>circle(x,r,tau*i/8)),seam);
  patch(1,28,(u,v)=>circle(16.68,u*1.16,v*tau));
  patch(1,24,(u,v)=>circle(23.25,.62*u,v*tau));
  for(let i=0;i<16;i++)stroke(5,t=>circle(16.44,mix(.2,.935,t),tau*i/16+t*.23),accent||seam);
  stroke(24,t=>circle(16.4,.2,t*tau),accent||ink);
  stroke(32,t=>circle(16.44,.935,t*tau),accent||seam);
}

// SR22. Curving canopy, tapered outboard panels and long wheel fairings.
function cirrus({body,foil,prop,cowling,fixedGear}){
  const fus=body([[.92,1.45,-.87,.78],[1.5,1.61,-1.12,.92],[4.8,1.95,-1.42,1.11],
    [5.48,2,-1.5,1.19],[6.86,2.09,-1.58,2.14],[8.8,2.17,-1.61,2.67],
    [10,2.16,-1.57,2.66],[12.5,1.99,-1.35,2.27],[15.25,1.49,-.96,1.63],
    [18,.97,-.45,1.08],[21,.59,-.02,.86],[24.6,.38,.32,.83],[25.76,.08,.56,.7]],
    [1.31,4.84,16.24,20.78,24.41],.9,
    {sill:-.19,panels:[[0,8.45,11.47,-.94],[-1,13.34,15.51,-.64]]});
  // Unbroken windscreen, raked door posts and the characteristic
  // rounded rear quarter window below the descending roof.
  fus.screen([[5.54,PI/2],[5.54,1.19,5.88,.829,6.24,.61],
    [6.73,.312,7.57,.075,8.01,.042],[8.31,.019,8.36,.13,8.42,.35],
    [8.53,.62,8.76,.83,8.68,.95],[8.57,1.12,8.14,1.23,8.14,PI/2]]);
  fus.sidePath([[9.06,.56],[9.08,.88,9.26,1.62,9.4,2.02],
    [9.45,2.2,9.52,2.26,9.73,2.26],[10.34,2.26,11.08,2.19,11.48,2.09],
    [11.64,2.06,11.68,1.96,11.61,1.69],[11.36,.60],
    [11.31,.42,11.25,.38,11.02,.38],[9.34,.39],[9.14,.39,9.05,.42,9.06,.56]],rim);
  fus.sidePath([[11.97,.61],[12.23,1.82],[12.26,1.93,12.32,1.95,12.48,1.92],
    [13.31,1.76,14.51,1.39,14.51,.92],[14.51,.46,13.63,.38,12.28,.38],
    [11.99,.38,11.93,.44,11.97,.61]],rim);
  fus.sidePath([[8.97,2.27],[8.46,.22],[8.32,-.71,8.43,-.94,8.81,-.94],
    [10.4,-.94],[10.86,-.94,11.22,-.85,11.44,-.12],[11.99,2.11],
    [12.06,2.45,9.06,2.71,8.97,2.27]],seam);
  fus.sidePath([[10.73,.16],[11.17,.16]]);
  fus.sidePath([[13.34,.15],[15.51,.15],[15.51,-.64],[13.34,-.64],[13.34,.15]],seam,[-1]);
  fus.aerial(12.01,.67);
  // Outboard leading-edge cuff and tapered tips.
  foil([[0,6.8,5.5],[3.3,6.85,5.34],[10.63,7.66,3.87],[10.8,7.36,4.15],[18.6,8.63,2.48],[19.24,9.23,1.57]],
    -1.23,4.9,{split:.595,ribs:11,cap:true,tip:true});
  foil([[0,20.19,5.76],[.82,21.17,4.79],[4.27,24.12,1.88]],.56,90,{fin:true,split:.14,ribs:4});
  foil([[0,21.42,3.8],[5.78,22.67,2.3],[6.23,23,1.85]],.42,3,{split:.075,ribs:4});
  prop(0,0,0,3.25,3);cowling(.92,0,.49);
  fixedGear(3.12,9.51,5.36,-3.46,true);
}

// PA-28-181 Archer. Squarer cabin, constant-chord inner panels,
// exposed oleos and a single moving stabilator with an anti-servo tab.
function archer({body,foil,prop,cowling,rod,pt,wheel}){
  const fus=body([[.92,1.42,-.86,.74],[1.5,1.53,-1.14,.8],[4.79,1.75,-1.48,.88],
    [5.17,1.80,-1.51,.90],[6.11,1.86,-1.61,1.53],[7.9,1.89,-1.7,2.18],
    [9,1.89,-1.69,2.20],[11.41,1.79,-1.55,1.97],[14.66,1.32,-1.03,1.43],
    [17.86,.88,-.42,1.03],[21.72,.46,.08,.87],[23.3,.08,.39,.65]],
    [1.46,4.81,15.05,18.4,21.55],.72,
    {panels:[[1,7.16,10.19,-.82],[1,12.7,14.87,-.64]]});
  fus.screen([[5.26,PI/2],[5.26,1.18,5.49,.74,5.84,.55],
    [6.12,.398,6.48,.225,6.88,.185],[7.08,.165,7.11,.23,7.22,.376],
    [7.41,.562,7.76,.81,7.66,.91],[7.56,1.02,7.24,1.15,7.24,PI/2]],true);
  // Three side windows. The rear pair stay separate as the cabin tapers.
  function panel(left,right,sill,top,fall,lean){
    const r=.15,a=left+lean;
    fus.sidePath([[left+r,sill],[right-r,sill],[right,sill,right,sill+.043,right,sill+r],
      [right,top-fall-r],[right,top-fall,right-.03,top-fall+.02,right-r,top-fall+.02],
      [a+r,top],[a+.03,top,a,top-.03,a-.05,top-r],
      [left,sill+r],[left-.04,sill+.06,left,sill,left+r,sill]],rim);
  }
  panel(7.56,10.02,.54,1.79,.123,.44);
  panel(10.52,12.21,.54,1.62,.196,.02);
  panel(12.74,14.02,.54,1.35,.20,.01);
  fus.sidePath([[7.87,1.90],[7.16,.34],[7.12,-.82],[10.16,-.82],[10.21,1.86],[7.87,1.90]],seam,[1]);
  fus.sidePath([[9.54,.29],[9.94,.29]],ink,[1]);
  fus.sidePath([[12.7,.35],[14.9,.35],[14.84,-.64],[12.7,-.64],[12.7,.35]],seam,[1]);
  fus.aerial(10.82,.58,.09);fus.aerial(14.92,.73,.9);
  foil([[0,6.47,5.61],[7.5,6.47,5.61],[17.19,7.76,3.16],[17.87,8.08,2.77]],
    -1.41,6.7,{split:.596,ribs:10,tip:true,cap:true,thick:.146});
  foil([[0,17.16,6.28],[.64,19.1,4.54],[2.97,21.5,2.5]],.53,90,{fin:true,ribs:5,split:.09});
  foil([[0,20.95,3.03],[5.62,20.95,3.03],[6.16,21.18,2.55]],.31,0,{split:.08,hinge:.82,ribs:4,stabilator:true});
  prop(0,0,0,3.16,2,.57);cowling(.92,0,.47);
  for(const s of sides){
    const z=5.12*s;
    rod(pt(9.35,-.63,z),pt(9.38,-2.51,z),.15);
    rod(pt(9.38,-2.49,z),pt(9.55,-3.16,z-.25*s),.08);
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
  const fus=body([[0,.04,-.41,-.32],[1.22,1.19,-1.15,.49],[3.92,1.7,-1.6,.86],
    [6.52,1.99,-1.77,1.21],[8.13,2.03,-1.78,2.02],[10.62,2.07,-1.68,2.68],
    [12.03,2,-1.56,2.7],[13.94,1.78,-1.31,2.46],[16.51,1.13,-.65,1.62],
    [19,.72,-.15,1.14],[24.24,.38,.39,1.05],[26.9,.1,.62,1]],
    [2.91,5.54,16.79,19.16,22.95]);
  // The front canopy wraps right around the pilots to the wide bow.
  // There is no post between a separate windscreen and pilot window.
  fus.screen([[6.69,PI/2],[6.69,1.21,6.94,.89,7.49,.63],
    [8.27,.261,9.78,.03,11.29,.01],[11.81,.008,11.91,.061,11.92,.25],
    [11.96,.84,11.85,1.19,11.85,PI/2]]);
  fus.sidePath([[12.48,.75],[12.45,1.27,12.44,1.93,12.46,2.37],
    [12.47,2.48,12.50,2.51,12.67,2.50],[14.32,2.37,15.81,1.70,15.81,1.31],
    [15.81,1.04,14.64,.76,12.81,.53],[12.58,.5,12.49,.54,12.48,.75]],rim);
  fus.sidePath([[7.29,.81],[9.15,.23,11.63,.31,11.86,.32],
    [12.16,.33,12.19,.46,12.16,.78],[12.14,2.55]],seam);
  fus.sidePath([[1.25,.11],[5.20,.49],[5.25,-.35],[1.25,-.47],[1.25,.11]],seam);
  fus.aerial(15.92,.66,.82);
  foil([[0,8.55,6.35],[6,8.58,6.11],[12,9.64,4.49],[19,10.7,2.71],[21.68,11.26,1.73]],
    -1.19,4.05,{split:.64,ribs:13,cap:true});
  foil([[0,11.26,1.73],[.43,11.51,1.44],[1.79,12.23,.68]],.34,69,{rootZ:21.62,fixed:true,ribs:2,thick:.08,tip:true,split:.1});
  foil([[0,19.3,7.88],[1.12,21.8,5.53],[6.08,24.67,3.39]],.79,90,{fin:true,ribs:5,split:.08});
  foil([[0,24.69,3.36],[5.12,25.61,2.31],[5.57,25.97,1.98]],6.82,0,{split:.09,ribs:4});
  for(const s of sides){
    const z=s*6.72;
    loft([[5.21,1,-.77,.73],[5.75,1.21,-1.04,1.05],[7.6,1.27,-1.29,1.06],
      [9,1.18,-1.41,.84],[11.68,.96,-1.22,.21],[14.3,.42,-.81,-.36],[15.08,.02,-.59,-.53]],
      {z,power:.84,rings:[5.82,8.38,10.41,12.8],rails:[0,PI,.5*PI,-.5*PI]});
    for(const dir of sides){
      inlet(5.19,.11,z+dir*.68,.258,.24);
    }
    inlet(5.2,-.58,z,.45,.117);
    rod(pt(7.35,-.71,z+s*.92),pt(8.62,-1.15,z+s*1.41),.096);
    prop(4.29,0,z,3.18,3,.18);
  }
}

// Pitts S-2C. Staggered wings, centre cabanes, interplane struts,
// crossed flying wires, tandem bubble canopy and a small tailwheel.
function pitts({body,foil,loft,prop,cowling,pt,rod,path,wheel}){
  const fus=body([[.92,1.38,-.94,.86],[1.63,1.47,-1.22,1.02],[3.44,1.42,-1.34,1.06],
    [5.07,1.36,-1.32,1.02],[7.93,1.31,-1.1,1.24],[10.19,1.09,-.8,1.53],
    [11.5,.89,-.59,1.39],[14,.51,-.24,.94],[16.92,.09,.01,.64]],[1.26,3.48,5.27,10.29,11.69,13.71,15.16],.84);
  // The bubble canopy meets the upper fuselage along a single sill.
  // Derive its half-width at each station from that joint, then mirror
  // the lower half inside the turtledeck. Only the exposed bows get ink.
  const hood=[[5.19,1.56,1.035],[5.53,1.04,1.43],[5.98,.72,1.85],
    [6.78,.56,2.28],[7.68,.51,2.53],[8.39,.51,2.62],[9.43,.5,2.53],
    [10.68,.57,2.17],[11.29,.71,1.88],[11.72,1.04,1.61],[11.96,1.56,1.32]];
  const bubble=loft(hood.map(([x,a,top])=>{
    const sill=fus.skin(x,a);
    return [x,sill.z,2*sill.y-top,top];
  }),{steps:20});
  for(const s of sides)path(seq(44,u=>bubble(mix(5.19,11.96,u),0,.026,s)),rim);
  for(const [base,lean] of [[5.98,.36],[8.08,.38],[11.31,-.08]]){
    path(seq(24,u=>bubble(base+lean*sin(PI*u),PI*u,.018)),base===8.08?ink:rim);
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
  foil([[0,12.43,4.94],[1.05,13.4,4.35],[3.23,14.66,2.73],[3.65,15.09,1.69]],.34,90,{fin:true,hinge:.52,ribs:4,split:.03});
  foil([[0,13.48,3.49],[3.7,13.72,3.09],[4.23,14.39,1.73]],.26,0,{split:.095,hinge:.55,ribs:4});
  rod(pt(15.56,-.09),pt(16.88,-.56),.07);
  wheel(16.89,-.63,0,.28,false);
  prop(0,0,0,3.18,3,.55);cowling(.92,0,.42);
}

const designs={sf50:vision,sr22:cirrus,pa28:archer,da42:diamond,s2c:pitts};
export function buildDisplayPlane(T,id,accent){
  const model=airframeKit(T,false,accent);
  designs[id](model);
  const root=model.finish();
  root.name=id;
  return root;
}

// Animated variant for nearby traffic. Same contours, no trace
// buffers. Rotation and retraction never require a geometry rebuild.
export function buildTrafficPlane(T,id,accent){
  const model=airframeKit(T,true,accent);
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
