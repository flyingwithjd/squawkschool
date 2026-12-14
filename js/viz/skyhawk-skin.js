import {airframeInk,penColor} from "./airframe-wire.js?v=5a3fd54fcd";
// Fitted detail panels act as depth masks. Their edges supply the visible ink.
// Surfaces are sampled on the airframe itself, including the wraparound glass.
// Local units are feet. The door seams and fittings are illustrative.
export function dressSkyhawk(T, {surf,wing,top,body,register,span}) {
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
  // The top and bottom arcs wrap around the cabin. The outer edges of
  // each screen climb with the adjoining side glass, leaving solid posts.
  // A fixed polar angle here made the glass cut across the side windows.
  // Flush details need no second shell. A raised pane would hide its own
  // edges and the roofline seen from the side.
  function screen(start,end,sill,header,sweep,cap){
    cabin.outline((u,v)=>{
      const wrap=(2*u-1)**4;
      const x=mix(start+sweep*wrap,end+cap*wrap,v);
      const angle=mix(sill,header,v);
      return surf(x,mix(angle,Math.PI-angle,u),.033);
    },24,12);
  }
  screen(3.48,1.43,.083,.925,-.52,.17);
  screen(-6.54,-3.92,.135,.997,.14,.02);
  for(const sd of [-1,1]){
    const side=(x,t,h=.035)=>surf(x,sd===1?t:Math.PI-t,h);
    function pane(x0,x1,t0,t1,sweep,backSweep){
      cabin.outline((u,v)=>{
        const inset=.084*(Math.abs(2*v-1)**10);
        return side(mix(x0+sweep*v-inset,x1+backSweep*v+inset,u),mix(t0,t1,v));
      },12,16);
    }
    pane(2.66,-.89,.045,.795,-1.29,-.08);
    pane(-1.22,-3.62,.049,.79,-.07,.025);
    pane(-3.88,-6.05,.064,.618,-.028,1.61);
    // A continuous door frame sits below the front window. Avoid a
    // second set of edges across the glass, especially on side views.
    cabin.seam(seq(14,t=>side(2.68-.33*t,.047-.91*t)));
    cabin.seam(seq(16,t=>side(-1.06-.058*t,.885-1.75*t)));
    cabin.seam(seq(14,u=>side(mix(2.35,-1.118,u),-.865)));
    cabin.rod(side(-.46,-.041,.063),side(-.90,-.041,.063),.031);
    if(sd<0)pane(-3.29,-5.46,-.70,-.046,-.02,-.4);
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
  for(const x of [-4.12,-6.9]){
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
const controls=new Set(["ailerons","flaps","rudder","elevator","trimtab","propeller"]);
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
        if(i%6===0)color.setHex(accent && controls.has(name) ? accent : penColor(name,tag,segs,i));
        v.fromArray(segs,i).applyMatrix4(mat).toArray(b.edges,b.edges.length);
        color.toArray(b.colors,b.colors.length);
      }
    }
  }
  root.traverse(m=>{if(m.isMesh)meshes.push(m)});
  for(const m of meshes){
    const g=m.geometry,b=bucket(m),offset=b.points.length/3;
    const mat=new T.Matrix4().multiplyMatrices(b.local,m.matrixWorld);
    if(g.userData.loft)(b.lofts??=[]).push({...g.userData.loft,points:b.points,offset:b.points.length,accent:controls.has(m.userData.part)?accent:undefined});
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
