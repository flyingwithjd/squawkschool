// Whisper. The shell only writes depth. One copy of the stroke buffer is
// drawn against that depth twice, so back-facing detail is faint and the
// actual background remains visible through the airframe.
export const EDGE=0xc4d7e9, RIB=0x9fb4cf, RIM=0xe2ecf9;

export function penColor(name,tag,points,i){
  if(tag?.endsWith("Detail"))return EDGE;
  if(["fin","rudder","hstab","elevator","trimtab","ailerons","flaps","propeller","struts"].includes(name))return RIM;
  if(name==="gear")return tag?.startsWith("wheel")?EDGE:RIM;
  if(name==="pitot"||name==="fairing")return RIB;
  if(name==="wing"&&Math.abs(points[i+2]-points[i+5])>.05)return RIM;
  const axis=name==="wing"?2:name==="cowling"||name==="fuselage"?0:-1;
  return axis!==-1&&Math.abs(points[i+axis]-points[i+3+axis])<.003?RIB:EDGE;
}

// Conditional edges. A rounded body has no permanent line down the side
// that forms its outline. Store the normals of each pair of adjacent faces
// once. The vertex shader keeps the edge only where one faces the viewer
// and the other faces away. This works during orbit without CPU readback,
// geometry uploads, a composer, or another render target.
// WebGL's native lines are only one device pixel, which washes out
// silhouettes on high-density screens. Two instances of each front
// stroke, offset along its projected normal, share the same geometry.
// The direction never needs to change while the stroke draws or erases.
function frontShader(shader){
  shader.uniforms.paper=this.userData.paper;
  shader.vertexShader=`
    uniform vec3 paper;
    attribute vec3 along;
    #ifdef HAS_RIM
      attribute vec3 flankA;
      attribute vec3 flankB;
    #endif
    varying float vPen;
  `+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 delta=projectionMatrix*modelViewMatrix*vec4(along,0.);
    vec2 dir=(delta.xy*gl_Position.w-gl_Position.xy*delta.w)*paper.xy;
    vec2 normal=vec2(-dir.y,dir.x)/max(length(dir),1e-6);
    bool rib=color.r<.44;
    float weight=clamp(paper.z*(rib?.77:color.r>.73?1.39:1.),1.,1.98);
    vPen=rib?.36:color.r>.73?.82:.61;
    gl_Position.xy+=normal*gl_Position.w*(gl_InstanceID==0?1.:-1.)*(weight-1.)/paper.xy;
    #ifdef HAS_RIM
      vec3 sight=isPerspectiveMatrix(projectionMatrix)?-mvPosition.xyz:vec3(0.,0.,1.);
      vec3 eye=sight*normalMatrix;
      if(dot(eye,flankA)*dot(eye,flankB)>0.)gl_Position=vec4(2.,2.,2.,1.);
    #endif
  `);
  shader.fragmentShader='varying float vPen;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    diffuseColor.a*=min(1.,vPen+.18*opacity);
    #include <opaque_fragment>
  `);
}
function ghostShader(shader){
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    if(gl_InstanceID>0)gl_Position=vec4(2.,2.,2.,1.);
  `);
}
function setPaper(renderer){
  const {width,height}=renderer.domElement;
  const ratio=renderer.getPixelRatio();
  const factor=Math.min(1.48,Math.max(.82,Math.pow(width/(600*ratio),.43)));
  this.userData.paper.value.set(width,height,ratio*factor);
}

export function airframeInk(T,opacity=.88){
  const far=new T.LineBasicMaterial({
    color:0x98b8d6,transparent:true,depthWrite:false,depthFunc:T.GreaterDepth,toneMapped:false
  });
  far.onBeforeCompile=ghostShader;
  const fronts=new Map();
  let alpha=opacity;
  function strength(value){
    alpha=value;
    far.opacity=.222*value;
    for(const m of fronts.values())m.opacity=value;
  }
  strength(opacity);
  return {
    get opacity(){return alpha},
    set opacity(value){strength(value)},
    lines(parent,b,{key="",ghost=true}={}){
      const regular=b.edges.length/3;
      const flankA=[],flankB=[];
      if(b.lofts?.length){
        for(const loft of b.lofts)addContour(T,b,loft,flankA,flankB);
      }
      if(!b.edges.length)return;
      const g=new T.InstancedBufferGeometry();
      g.instanceCount=2;
      const count=b.edges.length/3;
      g.setAttribute("position",new T.Float32BufferAttribute(b.edges,3));
      g.setAttribute("color",new T.Float32BufferAttribute(b.colors,3));
      const along=new Float32Array(b.edges.length);
      for(let i=0;i<along.length;i+=6)for(let j=i;j<i+3;j++){
        along[j]=along[j+3]=b.edges[j+3]-b.edges[j];
      }
      g.setAttribute("along",new T.BufferAttribute(along,3));
      const rim=count>regular;
      if(rim){
        for(const [name,normals] of [["flankA",flankA],["flankB",flankB]]){
          const values=new Float32Array(b.edges.length);
          values.set(normals,regular*3);
          g.setAttribute(name,new T.BufferAttribute(values,3));
        }
        g.userData.rimStart=regular;
      }
      const variant=rim?key+"-rim":key;
      let front=fronts.get(variant);
      if(!front){
        front=new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:alpha,toneMapped:false});
        if(rim)front.defines={HAS_RIM:1};
        front.userData.paper={value:new T.Vector3(1,1,1)};
        front.onBeforeCompile=frontShader;
        front.onBeforeRender=setPaper;
        fronts.set(variant,front);
      }
      if(ghost&&regular){
        g.addGroup(0,regular,0);
        g.addGroup(0,count,1);
      }
      const line=new T.LineSegments(g,g.groups.length?[far,front]:front);
      parent.add(line);
      return line;
    },
    focus(key,amount,color){
      for(const name of [key,key+"-rim"]){
        const mat=fronts.get(name);
        if(!mat)continue;
        mat.opacity=alpha+(.98-alpha)*amount;
        mat.color.setHex(color).multiplyScalar(1.4*amount).addScalar(1-amount);
      }
    }
  };
}

// Loft samples are in the same local frame as their pen strokes. Joining
// both rings and rails closes the outline at a change in body taper.
function addContour(T,b,{points,offset=0,rows,steps,stride=steps,across=false,accent=RIM},left,right){
  const ink=new T.Color(accent).toArray();
  const pos=(i,j)=>{
    const angle=(j+steps)%steps;
    const idx=across?angle*rows+i:i*stride+angle;
    return new T.Vector3().fromArray(points,offset+3*idx);
  };
  const rings=Array.from({length:rows},(_,i)=>Array.from({length:steps},(_,j)=>pos(i,j)));
  // Use the actual face on each side of an outline. On a twisted panel
  // (especially where the windshield rises), the silhouette can cross
  // the panel diagonally. A rail alone leaves a gap as the camera turns.
  // Nearly flat panels share a normal, avoiding a third stroke per quad.
  const previous=Array.from({length:steps},()=>new T.Vector3());
  const u=new T.Vector3(),v=new T.Vector3(),a=new T.Vector3(),c=new T.Vector3();
  const start=new T.Vector3(),last=new T.Vector3();
  function edge(p,q,n,m){
    if(n.dot(m)>.999995||!n.lengthSq()||!m.lengthSq())return;
    p.toArray(b.edges,b.edges.length);q.toArray(b.edges,b.edges.length);
    b.colors.push(...ink,...ink);
    for(let k=0;k<2;k++){
      n.toArray(left,left.length);m.toArray(right,right.length);
    }
  }
  for(let i=0;i<rows-1;i++){
    const row=rings[i],aft=rings[i+1];
    for(let j=0;j<steps;j++){
      const next=(j+1)%steps,p=row[j],q=aft[j],r=aft[next],s=row[next];
      u.subVectors(r,p);
      a.crossVectors(v.subVectors(q,p),u).normalize();
      c.crossVectors(u,v.subVectors(s,p)).normalize();
      if(a.dot(c)>.9995)c.copy(a.add(c).normalize());
      else edge(p,r,a,c);
      if(j)edge(p,q,last,a);
      else start.copy(a);
      if(i)edge(p,s,previous[j],c);
      previous[j].copy(a);
      last.copy(c);
    }
    edge(row[0],aft[0],last,start);
  }
}

export function partLines(T,ink,name,sb){
  const {obj,segs,tag,geometry:g}=sb;
  const b={edges:Array.from(segs),colors:[]};
  if(g?.userData.loft)b.lofts=[{...g.userData.loft,points:g.attributes.position.array}];
  const color=new T.Color();
  for(let i=0;i<segs.length;i+=6){
    color.setHex(penColor(name,tag,segs,i));
    color.toArray(b.colors,b.colors.length);
    color.toArray(b.colors,b.colors.length);
  }
  // The engine stays enclosed until the lesson opens the cowling.
  return ink.lines(obj,b,{key:name,ghost:name!=="engine"});
}

// Fuselage cutaways keep the outer aircraft subdued so the selected
// structural members remain the most legible lines in the drawing.
export function contextWire(T,root,edges,opacity,planes=null){
  const colors=[];
  const color=new T.Color(EDGE);
  for(let i=0;i<edges.length;i+=3)color.toArray(colors,i);
  const lines=airframeInk(T,opacity).lines(root,{edges,colors});
  if(lines){
    lines.renderOrder=5;
    for(const mat of lines.material)mat.clippingPlanes=planes;
  }
}
