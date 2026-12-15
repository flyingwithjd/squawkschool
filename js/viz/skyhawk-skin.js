import {cabinCurve,sectionWidth} from "./cabin-curve.js?v=89951ae3a1";
import {airframeInk,penColor} from "./airframe-wire.js?v=89951ae3a1";
// Fitted detail panels act as depth masks. Their edges supply the visible ink.
// Surfaces are sampled on the airframe itself, including the wraparound glass.
// Local units are feet. The door seams and fittings are illustrative.
export function dressSkyhawk(T, {surf,section,wing,top,body,register,span}) {
  const pt=(x,y,z)=>new T.Vector3(x,y,z), mix=(a,b,t)=>a+(b-a)*t;
  const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  function sheet(name) {
    const positions=[],tri=[],lines=[];
    function seam(points){
      for(let i=1;i<points.length;i++)lines.push(...points[i-1].toArray(),...points[i].toArray());
    }
    function outline(f,n,m){
      for(const v of [0,1])seam(seq(n,u=>f(u,v)));
      for(const u of [0,1])seam(seq(m,v=>f(u,v)));
    }
    function patch(f,n,m,edge=true){
      const start=positions.length/3;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const u=i/n,v=j/m;
        positions.push(...f(u,v).toArray());
        const k=start+j*(n+1)+i;
        if(i&&j)tri.push(k-n-2,k-n-1,k,k,k-1,k-n-2);
      }
      if(edge)outline(f,n,m);
    }
    function rod(a,b,w){
      const d=b.clone().sub(a).normalize();
      const r=d.clone().cross(Math.abs(d.y)>.95?pt(0,0,1):pt(0,1,0)).normalize().multiplyScalar(w);
      const s=d.clone().cross(r);
      patch((u,v)=>a.clone().lerp(b,v).addScaledVector(r,Math.cos(u*Math.PI*2)).addScaledVector(s,Math.sin(u*Math.PI*2)),6,1,false);
      seam([a,b]);
    }
    function finish(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setIndex(tri);
      register(name,body,g,lines);
    }
    return {patch,outline,seam,rod,finish};
  }
  const cabin=sheet("fuselage"), nose=sheet("cowling"), wings=sheet("wing"), tail=sheet("fin");
  // Use the same station data as the depth mask. The windscreen and
  // aft wrap turn over the roof, while the side sills use elevations
  // so they don't bend down with the engine cowling or the tail cone.
  for(const sd of [-1,1]){
    const side=(x,t,h=.025)=>surf(x,sd===1?t:Math.PI-t,h);
    const screen=coords=>cabin.seam(cabinCurve(side,coords,9));
    const panel=coords=>cabin.seam(cabinCurve((x,y)=>{
      const [w,low,high,n]=section(x);
      const width=sectionWidth(y,w,low,high,n);
      return pt(x,y,sd*(width+.024));
    },coords,6));
    // One-piece windscreen. Sweep the lower corners aft around the
    // instrument panel, clear of the lift strut and the two door posts.
    screen([[3.43,Math.PI/2],[3.43,1.11,3.38,.57,3.13,.355],
      [2.86,.153,2.11,.045,1.62,.024],[1.46,.017,1.41,.059,1.37,.153],
      [1.31,.294,1.18,.568,1.28,.781],[1.37,.992,1.68,1.23,1.68,Math.PI/2]]);
    // One opening door window and one continuous aft side window.
    panel([[.93,4.58],[-1.4,4.41],[-1.57,4.4,-1.63,4.46,-1.63,4.62],
      [-1.62,5.5],[-1.62,5.67,-1.57,5.72,-1.39,5.74],[.56,5.91],
      [.75,5.93,.84,5.87,.88,5.69],[1.09,4.86],[1.14,4.67,1.08,4.59,.93,4.58]]);
    panel([[-2.1,4.39],[-2.93,4.34,-3.81,4.38,-4.36,4.5],
      [-4.59,4.55,-4.62,4.66,-4.49,4.88],[-4.13,5.51,-3.99,5.56,-3.36,5.62],
      [-2.12,5.71],[-1.98,5.72,-1.92,5.67,-1.92,5.52],[-1.91,4.61],
      [-1.91,4.46,-1.94,4.4,-2.1,4.39]]);
    // The quarter post separates the aft side window from the rear screen.
    screen([[-6.22,Math.PI/2],[-6.22,1.05,-6.11,.60,-5.88,.355],
      [-5.73,.194,-5.40,.097,-5.20,.089],[-5.04,.082,-4.97,.123,-4.88,.202],
      [-4.63,.43,-4.38,.706,-4.18,.866],[-4.04,.98,-3.93,1.23,-3.93,Math.PI/2]]);
    panel([[1.00,6.03],[1.36,4.43],[1.42,2.88],[1.42,2.6,1.35,2.51,1.12,2.51],
      [-1.42,2.51],[-1.73,2.51,-1.78,2.63,-1.78,2.97],[-1.78,5.94]]);
    cabin.rod(side(-.83,-.01,.055),side(-1.29,-.01,.055),.029);
    if(sd<0)panel([[-4.18,4.19],[-5.38,4.25],[-5.56,4.25,-5.61,4.2,-5.6,4.05],
      [-5.49,3.04],[-5.48,2.91,-5.39,2.86,-5.24,2.85],[-4.14,2.77],
      [-3.98,2.76,-3.92,2.8,-3.93,2.95],[-3.99,4.02],[-4,4.15,-4.04,4.18,-4.18,4.19]]);
    // Cowl cheeks and top inspection hatch.
    nose.patch((u,v)=>side(7.33-u*.75-.12*(2*v-1)**2,.06+v*.57,.044),7,6);
    nose.seam(seq(16,u=>side(7.29-u*3.64,-.68,.038)));
    if(sd===1)nose.patch((u,v)=>side(4.1+.96*u,.94+.39*v,.032),5,5);
    cabin.rod(pt(-.55,2.5,sd*1.45),pt(-.65,1.69,sd*2.36),.041);
    cabin.rod(pt(-.18,1.68,sd*2.37),pt(-1.12,1.68,sd*2.37),.045);
    // Rounded wingtip cap and flush filler. Position lights sit on the outer rib.
    const half=span/2;
    wings.patch((u,v)=>{
      const w=wing(half), a=Math.PI*2*u, k=Math.cos(a), t=Math.sin(a);
      return pt(-.59+k*1.77*(1-.09*v),w.y+.21*t*(1-.80*v)+.038,sd*(half-.34+v*.34));
    },18,4);
    wings.patch((u,v)=>pt(.72+.28*Math.cos(2*Math.PI*u),wing(half).y+.06+.093*Math.sin(2*Math.PI*u),sd*(half-.14+.14*v)),12,1,false);
    wings.patch((u,v)=>top(4.72+v*.146*Math.cos(2*Math.PI*u),.312+v*.029*Math.sin(2*Math.PI*u),sd),16,1);
    // Underside inspection covers and tie-downs sit under each spar.
    const q=wing(8.9);
    wings.rod(pt(-.87,q.y-.20,sd*8.9),pt(-.87,q.y-.43,sd*8.9),.034);
    const z=sd*.162;
    tail.seam([pt(-14.2,5.22,z),pt(-16.94,8.65,z),pt(-17.57,8.65,z)]);
    tail.rod(pt(-17.22,8.66,z),pt(-17.62,8.70,1.31*sd),.021);
  }
  // Dorsal aerials, beacon, air filter and exhaust outlet.
  for(const x of [-3.46,-6.9]){
    const p=surf(x,Math.PI/2);
    cabin.rod(p,pt(p.x-.47,p.y+1.04,0),.037);
  }
  tail.rod(pt(-17.30,8.80,0),pt(-17.30,8.92,0),.105);
  nose.patch((u,v)=>surf(7.14-u*.79,-1.95+v*.76,.048),6,7);
  nose.rod(pt(4.27,2.79,.56),pt(4.03,1.91,.58),.131);
  for(const p of [cabin,nose,wings,tail])p.finish();
}

// Shared finish for the working Skyhawk and the static display aircraft.
export function exteriorBatches(T){
  const ink=airframeInk(T);
  const skin=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,toneMapped:false});
  return function attach(parent,b,key){
    if(b.points.length){
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(b.points,3));
      g.setIndex(b.indices);
      parent.add(new T.Mesh(g,skin));
    }
    ink.lines(parent,b,{key});
    return ink;
  };
}

// The rotating display uses one surface and one shared stroke buffer. In Radio and the panel trainer
// keep independent batches under each working hinge, including the trim tab.
const displayAccents=new Set(["ailerons","rudder","elevator","propeller"]);
export function packExterior(T,root,parts,joints,freeze,accent){
  root.updateMatrixWorld(true);
  const buckets=new Map(), v=new T.Vector3();
  const color=new T.Color();
  const meshes=[];
  function bucket(object){
    let p=object;
    while(p!==root&&(freeze||!joints.has(p)))p=p.parent;
    if(!buckets.has(p))buckets.set(p,{local:p.matrixWorld.clone().invert(),edges:[],colors:[],points:[],indices:[]});
    return buckets.get(p);
  }
  for(const {name,subs} of Object.values(parts)){
    for(const {obj,segs,tag} of subs){
      const b=bucket(obj), mat=new T.Matrix4().multiplyMatrices(b.local,obj.matrixWorld);
      b.key=b.key===undefined||b.key===name?name:"fixed";
      for(let i=0;i<segs.length;i+=3){
        if(i%6===0)color.setHex(accent && displayAccents.has(name) ? accent : penColor(name,tag,segs,i));
        v.fromArray(segs,i).applyMatrix4(mat).toArray(b.edges,b.edges.length);
        color.toArray(b.colors,b.colors.length);
      }
    }
  }
  root.traverse(m=>{if(m.isMesh)meshes.push(m)});
  for(const m of meshes){
    const g=m.geometry,b=bucket(m),offset=b.points.length/3;
    const mat=new T.Matrix4().multiplyMatrices(b.local,m.matrixWorld);
    if(g.userData.loft)(b.lofts??=[]).push({...g.userData.loft,points:b.points,offset:b.points.length,accent:displayAccents.has(m.userData.part)?accent:undefined});
    const {position}=g.attributes;
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(mat).toArray(b.points,b.points.length);
    }
    for(let i=0;i<(g.index?.count??position.count);i++)b.indices.push(offset+(g.index?.getX(i)??i));
    m.removeFromParent();
    g.dispose();
  }
  for(const m of new Set(meshes.map(m=>m.material)))m.dispose();
  const attach=exteriorBatches(T);
  let ink;
  for(const [parent,b] of buckets)ink=attach(parent,b,b.key);
  return ink;
}
