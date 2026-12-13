// Thin, fitted panels share one vertex-coloured draw call per moving assembly.
// Surfaces are sampled on the airframe itself, including the wraparound glass.
// Local units are feet. The door seams, trim and fittings are illustrative.
export function dressSkyhawk(T, {surf,wing,top,body,register,span}) {
  const pt=(x,y,z)=>new T.Vector3(x,y,z), mix=(a,b,t)=>a+(b-a)*t;
  const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const blue=0x263c51,night=0x06111d,alloy=0xa4b9ca,gold=0xffb344;
  const C=new Map();
  function color(hex) {
    if(!C.has(hex))C.set(hex,new T.Color(hex).toArray());
    return C.get(hex);
  }
  function sheet(name) {
    let positions=[],colors=[],tri=[],lines=[];
    function seam(points){
      for(let i=1;i<points.length;i++)lines.push(...points[i-1].toArray(),...points[i].toArray());
    }
    function patch(f,n,m,paint,edge=true){
      const start=positions.length/3;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const u=i/n,v=j/m;
        positions.push(...f(u,v).toArray());
        colors.push(...color(typeof paint==="function"?paint(u,v):paint));
        const k=start+j*(n+1)+i;
        if(i&&j)tri.push(k-n-2,k-n-1,k,k,k-1,k-n-2);
      }
      if(edge){
        for(const v of [0,1])seam(seq(n,u=>f(u,v)));
        for(const u of [0,1])seam(seq(m,v=>f(u,v)));
      }
    }
    function rod(a,b,w,paint){
      const d=b.clone().sub(a).normalize();
      const r=d.clone().cross(Math.abs(d.y)>.95?pt(0,0,1):pt(0,1,0)).normalize().multiplyScalar(w);
      const s=d.clone().cross(r);
      patch((u,v)=>a.clone().lerp(b,v).addScaledVector(r,Math.cos(u*Math.PI*2)).addScaledVector(s,Math.sin(u*Math.PI*2)),6,1,paint,false);
      seam([a,b]);
    }
    function finish(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setIndex(tri);
      register(name,body,g,lines);
    }
    return {patch,seam,rod,finish};
  }
  const cabin=sheet("fuselage"), nose=sheet("cowling"), wings=sheet("wing"), tail=sheet("fin");
  // Matte glazing. Keep the wire perimeter and real window posts as the
  // only highlights, independent of the viewing direction.
  const glass=0x0b1624;
  // A single raked windscreen, unbroken across the pilot's field of view.
  cabin.patch((u,v)=>surf(mix(3.49,1.45,v)-.52*(2*u-1)**4*(1-v),mix(.27,Math.PI-.27,u),.045),26,8,glass);
  cabin.patch((u,v)=>surf(mix(-6.52,-3.89,v)+.46*(2*u-1)**4,mix(.48,Math.PI-.48,u),.046),20,9,glass);
  for(const sd of [-1,1]){
    const side=(x,t,h=.046)=>surf(x,sd===1?t:Math.PI-t,h);
    // Rounded gasket corners, two posts and the swept aft quarter window.
    function pane(x0,x1,t0,t1,sweep,backSweep,shade=glass,offset=.05){
      cabin.patch((u,v)=>{
        const inset=.077*(Math.abs(2*v-1)**10);
        return side(mix(x0+sweep*v-inset,x1+backSweep*v+inset,u),mix(t0,t1,v),offset);
      },9,10,shade);
    }
    pane(2.60,-.94,.058,.86,-1.19,-.08);
    pane(-1.23,-3.65,.065,.85,-.07,.02);
    pane(-3.89,-6.21,.075,.57,0,1.22);
    cabin.seam(seq(16,t=>side(2.66-.32*t,.077-.99*t)));
    cabin.seam(seq(16,t=>side(-1.095-.06*t,.93-1.86*t)));
    cabin.seam(seq(14,u=>side(mix(2.34,-1.16,u),-.92)));
    cabin.rod(side(-.53,-.084,.09),side(-.96,-.084,.09),.038,alloy);
    cabin.rod(side(.65,.08,.07),side(.64,.84,.07),.016,blue);
    if(sd<0)pane(-3.29,-5.46,-.70,-.046,-.02,-.4,0x172637,.042);
    // Two tapered enamel stripes follow the compound curvature from cowl to tail.
    for(const [pass,from,to] of [[nose,6.95,3.62],[cabin,3.62,-16.84]]){
      const curl=x=>-.32+.28*Math.exp(-(((x+2)/6)**2))-.26*Math.exp(-(((x+9)/4.7)**2))+.012*(x-2);
      for(const [h,w,c] of [[-.04,.073,gold],[-.166,.035,alloy]]){
        pass.patch((u,v)=>{
          const x=mix(from,to,u);
          return side(x,curl(x)+h+v*w*(.9+.78*Math.max(0,-x/16)),.055);
        },pass===nose?9:52,1,c,false);
      }
    }
    // Cowl cheeks and top inspection hatch.
    nose.patch((u,v)=>side(7.33-u*.75-.12*(2*v-1)**2,.06+v*.57,.044),7,6,night);
    nose.seam(seq(16,u=>side(7.29-u*3.64,-.68,.038)));
    if(sd===1)nose.patch((u,v)=>side(4.1+.96*u,.94+.39*v,.032),5,5,blue);
    cabin.rod(pt(-.55,2.5,sd*1.45),pt(-.65,1.69,sd*2.36),.041,blue);
    cabin.rod(pt(-.18,1.68,sd*2.37),pt(-1.12,1.68,sd*2.37),.045,alloy);
    // Rounded wingtip cap and flush filler. Coloured position lights sit on the outer rib.
    const half=span/2;
    wings.patch((u,v)=>{
      const w=wing(half), a=Math.PI*2*u, k=Math.cos(a), t=Math.sin(a);
      return pt(-.59+k*1.77*(1-.09*v),w.y+.21*t*(1-.80*v)+.038,sd*(half-.34+v*.34));
    },18,4,blue);
    wings.patch((u,v)=>pt(.72+.28*Math.cos(2*Math.PI*u),wing(half).y+.06+.093*Math.sin(2*Math.PI*u),sd*(half-.14+.14*v)),12,1,sd===1?0x5dedc7:0xff6e57,false);
    wings.patch((u,v)=>top(4.72+v*.146*Math.cos(2*Math.PI*u),.312+v*.029*Math.sin(2*Math.PI*u),sd),16,1,0x566c80);
    // Underside inspection covers and tie-downs sit under each spar.
    const q=wing(8.9);
    wings.rod(pt(-.87,q.y-.20,sd*8.9),pt(-.87,q.y-.43,sd*8.9),.034,alloy);
    const z=sd*.162;
    // Pin the ends to the sloping edges of the fixed fin. The small
    // setback keeps both bands clear of the hinge even at full deflection.
    function band(y0,y1,h,paint){
      tail.patch((u,v)=>{
        const y=mix(y0,y1,u)+v*h;
        const aft=-17.45-.30*(y0+v*h-4.75)/4.10;
        const fore=-13.40-3.55*(y1+v*h-5.42)/3.43;
        return pt(mix(aft+.096,fore-.074,u),y,z);
      },3,1,paint,false);
    }
    band(7.04,7.83,.33,gold);
    band(7.60,8.32,.13,alloy);
    tail.seam([pt(-14.2,5.22,z),pt(-16.94,8.65,z),pt(-17.57,8.65,z)]);
    tail.rod(pt(-17.05,7.91,z),pt(-18.16,7.82,1.36*sd),.021,alloy);
  }
  // Dorsal aerials, beacon, air filter and exhaust outlet.
  for(const x of [-4.12,-6.9]){
    const p=surf(x,Math.PI/2);
    cabin.rod(p,pt(p.x-.47,p.y+1.04,0),.037,alloy);
  }
  tail.rod(pt(-17.30,8.80,0),pt(-17.30,8.92,0),.105,0xff644a);
  nose.patch((u,v)=>surf(7.14-u*.79,-1.95+v*.76,.048),6,7,night);
  nose.rod(pt(4.27,2.79,.56),pt(4.03,1.91,.58),.131,0x47515b);
  for(const p of [cabin,nose,wings,tail])p.finish();
}

// Shared finish for the working Skyhawk and the static display aircraft.
export function exteriorBatches(T){
  const lines=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.87,toneMapped:false});
  const skin=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,toneMapped:false});
  function geometry(position,color){
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(position,3));
    g.setAttribute("color",new T.Float32BufferAttribute(color,3));return g;
  }
  return function attach(parent,b){
    if(b.points.length){
      const g=geometry(b.points,b.paint);g.setIndex(b.indices);
      parent.add(new T.Mesh(g,skin));
    }
    if(b.edges.length)parent.add(new T.LineSegments(geometry(b.edges,b.colors),lines));
  };
}

// The rotating display needs only two draws. In Radio and the panel trainer
// keep independent batches under each working hinge, including the trim tab.
export function packExterior(T,root,parts,joints,freeze){
  root.updateMatrixWorld(true);
  const buckets=new Map(), v=new T.Vector3();
  const accent=new T.Color(0xffb344), ink=new T.Color(0xccdaed);
  const meshes=[];
  function bucket(object){
    let p=object;
    while(p!==root&&(freeze||!joints.has(p)))p=p.parent;
    if(!buckets.has(p))buckets.set(p,{local:p.matrixWorld.clone().invert(),edges:[],colors:[],points:[],paint:[],indices:[]});
    return buckets.get(p);
  }
  for(const {name,subs} of Object.values(parts)){
    const color=["rudder","ailerons","elevator","propeller"].includes(name)?accent:ink;
    for(const {obj,segs} of subs){
      const b=bucket(obj), mat=new T.Matrix4().multiplyMatrices(b.local,obj.matrixWorld);
      for(let i=0;i<segs.length;i+=3){
        v.fromArray(segs,i).applyMatrix4(mat).toArray(b.edges,b.edges.length);
        color.toArray(b.colors,b.colors.length);
      }
    }
  }
  root.traverse(m=>{if(m.isMesh)meshes.push(m)});
  for(const m of meshes){
    const g=m.geometry,b=bucket(m),offset=b.points.length/3;
    const mat=new T.Matrix4().multiplyMatrices(b.local,m.matrixWorld);
    const {position,color}=g.attributes;
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(mat).toArray(b.points,b.points.length);
      if(color)v.fromBufferAttribute(color,i).toArray(b.paint,b.paint.length);
      else m.material.color.toArray(b.paint,b.paint.length);
    }
    for(let i=0;i<(g.index?.count??position.count);i++)b.indices.push(offset+(g.index?.getX(i)??i));
    m.removeFromParent();
    g.dispose();
  }
  for(const m of new Set(meshes.map(m=>m.material)))m.dispose();
  const attach=exteriorBatches(T);
  for(const [parent,b] of buckets)attach(parent,b);
}
