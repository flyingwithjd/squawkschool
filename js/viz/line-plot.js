// Software view for the course's wireframe diagrams. This draws the actual
// teaching geometry, including animated positions and wide LineSegments2
// paths. It deliberately leaves out textures, cast shadows and GPU effects.
// The depth buffer holds reciprocal clip-space w (nearer = larger).
import { Matrix4, Vector3, Color, GreaterDepth } from "../../vendor/three/build/three.course.min.js?v=026efb1c50";

// Convert a linear-light channel to display bytes. Keep color-space math
// out of the scanline loop, including on phones without GPU acceleration.
const gray=new Color();
const srgb=Uint8Array.from({length:4097},(_,i)=>gray.setRGB(0,0,i/4096).getHex()&255);
const display=v=>srgb[Math.max(0,Math.min(4096,Math.round(v*4096)))];

export function plotter(ctx,info){
  let w=0,h=0,image,rgba,depth,vertices=new Float32Array(3072);
  const clip=new Matrix4(),local=new Matrix4(),view=new Matrix4();
  const point=new Vector3(),color=new Color();
  const ca=new Color(),cb=new Color(),cc=new Color();
  const items=[];
  const cameraPosition=new Vector3(),eye=new Vector3(),inverse=new Matrix4();
  let occluded=false, tint;
  let alpha=1,write=true,test=true,paint=true,offset=false;
  let red=0,green=0,blue=0,ratio=1;
  const ink=hex=>{red=(hex>>16)&255;green=(hex>>8)&255;blue=hex&255;};
  function pixel(i,a){
    const k=i*4;
    if(a>=.999){
      rgba[k]=red;rgba[k+1]=green;rgba[k+2]=blue;rgba[k+3]=255;
    }else if(a>.002){
      const total=a+(1-a)*rgba[k+3]/255;
      const weight=a/total;
      rgba[k]+=(red-rgba[k])*weight;
      rgba[k+1]+=(green-rgba[k+1])*weight;
      rgba[k+2]+=(blue-rgba[k+2])*weight;
      rgba[k+3]=total*255;
    }
  }

  // Reject a point behind the camera or on the cut-away side of a section.
  // A clipped cell is skipped rather than stretched across the whole stage.
  function project(src,i,k,m,planes){
    const x=src.getX(i),y=src.getY(i),z=src.getZ(i);
    const d=m[3]*x+m[7]*y+m[11]*z+m[15];
    if(d<=0 || Math.abs(m[2]*x+m[6]*y+m[10]*z+m[14])>d){
      vertices[k+2]=0;return;
    }
    if(planes?.length){
      point.set(x,y,z).applyMatrix4(local);
      for(const p of planes)if(p.distanceToPoint(point)<0){vertices[k+2]=0;return;}
    }
    const inv=1/d;
    vertices[k]=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])*inv)*w*.5;
    vertices[k+1]=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])*inv)*h*.5;
    vertices[k+2]=inv;
  }
  function vertexInk(attr,i){
    color.fromBufferAttribute(attr,i);
    if(tint)color.multiply(tint);
    ink(color.getHex());
  }
  function triangle(i,j,k,colors){
    const v=vertices;
    if(!(v[i+2]&&v[j+2]&&v[k+2]))return;
    if(v[j+1]<v[i+1])[i,j]=[j,i];
    if(v[k+1]<v[i+1])[i,k]=[k,i];
    if(v[k+1]<v[j+1])[j,k]=[k,j];
    const ax=v[i],ay=v[i+1],az=v[i+2],bx=v[j],by=v[j+1],cx=v[k],cy=v[k+1];
    const start=Math.max(0,Math.ceil(ay-.5)),end=Math.min(h,Math.ceil(cy-.5));
    if(start>=end||Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>w)return;
    const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay;
    const det=dx*ey-dy*ex;
    if(Math.abs(det)<.00001)return;
    const dz=v[j+2]-az,ez=v[k+2]-az;
    const zx=(dz*ey-ez*dy)/det,zy=(dx*ez-ex*dz)/det;
    // Give coplanar edges the same advantage as polygonOffset in the lesson.
    const bias=offset?Math.min(.013*az,.65*(Math.abs(zx)+Math.abs(zy)))+.00004*az:0;
    // The top vertex changes as the model rotates. Interpolate the three
    // colors across the surface so highlights stay on the tread and rim.
    if(colors){
      ca.fromBufferAttribute(colors,i/3);
      cb.fromBufferAttribute(colors,j/3);
      cc.fromBufferAttribute(colors,k/3);
      if(tint){ca.multiply(tint);cb.multiply(tint);cc.multiply(tint);}
    }
    const long=ex/ey,upper=dy?dx/dy:0,lower=cy!==by?(cx-bx)/(cy-by):0;
    for(let y=start;y<end;y++){
      const t=y+.5;
      const a=ax+(t-ay)*long,b=t<by?ax+(t-ay)*upper:bx+(t-by)*lower;
      const left=Math.max(0,Math.ceil(Math.min(a,b)-.5)),right=Math.min(w,Math.ceil(Math.max(a,b)-.5));
      let z=az+(t-ay)*zy+(left+.5-ax)*zx-bias,p=y*w+left;
      for(let x=left;x<right;x++,p++,z+=zx){
        if(test&&depth[p]>z)continue;
        if(write)depth[p]=z;
        if(!paint)continue;
        if(colors){
          const rx=x+.5-ax,ry=t-ay,scale=1/(det*(z+bias));
          const b=(rx*ey-ry*ex)*v[j+2]*scale,c=(ry*dx-rx*dy)*v[k+2]*scale,a=1-b-c;
          red=display(a*ca.r+b*cb.r+c*cc.r);
          green=display(a*ca.g+b*cb.g+c*cc.g);
          blue=display(a*ca.b+b*cb.b+c*cc.b);
        }
        pixel(p,alpha);
      }
    }
  }

  // Step along the major axis and cover neighbouring pixels according to
  // distance. This keeps thin lines smooth without a second, enlarged image.
  function stroke(i,j,size,dash,start=0,end=0,alpha0=1,alpha1=1){
    const v=vertices;
    const az=v[i+2],bz=v[j+2];
    if(!az||!bz)return;
    let x=v[i],y=v[i+1],dx=v[j]-x,dy=v[j+1]-y;
    const steep=Math.abs(dy)>Math.abs(dx);
    if(steep){[x,y]=[y,x];[dx,dy]=[dy,dx];}
    if(Math.abs(dx)<.025)return;
    const slope=dy/dx,r=.5*size*Math.sqrt(1+slope*slope)+.5;
    const low=Math.max(0,Math.floor(Math.min(x,x+dx)));
    const high=Math.min(steep?h:w,Math.ceil(Math.max(x,x+dx)));
    const minor=steep?w:h;
    for(let a=low;a<high;a++){
      const u=Math.min(1,Math.max(0,(a+.5-x)/dx));
      if(dash){
        const d=(start+u*(end-start))*dash.dashScale+dash.dashOffset;
        const period=dash.dashSize+dash.gapSize;
        if((d%period+period)%period>dash.dashSize)continue;
      }
      const b=y+slope*(a+.5-x),invW=az+u*(bz-az),z=invW*1.0007;
      // Interpolate vertex alpha in perspective, just like the GPU grid.
      const opacity=alpha*(alpha0===alpha1?alpha0:alpha0+(alpha1-alpha0)*u*bz/invW);
      const from=Math.max(0,Math.ceil(b-r-.5)),to=Math.min(minor,Math.ceil(b+r-.5));
      for(let c=from;c<to;c++){
        const p=steep?a*w+c:c*w+a;
        if(test&&(occluded?depth[p]<=z:depth[p]>z))continue;
        const coverage=Math.min(1,r-Math.abs(c+.5-b));
        if(write&&coverage>.6)depth[p]=Math.max(z/1.0007,depth[p]);
        pixel(p,opacity*coverage);
      }
    }
  }
  function dot(i,size){
    const x=vertices[i],y=vertices[i+1],z=vertices[i+2];
    if(!z)return;
    const r=size*.5+.5;
    for(let yy=Math.max(0,Math.floor(y-r));yy<Math.min(h,y+r);yy++){
      for(let xx=Math.max(0,Math.floor(x-r));xx<Math.min(w,x+r);xx++){
        const p=yy*w+xx;
        if(test&&depth[p]>z)continue;
        const d=Math.hypot(xx+.5-x,yy+.5-y);
        if(d<r)pixel(p,alpha*Math.min(1,r-d));
      }
    }
  }

  function draw(obj,mat,range){
    if(!mat?.visible)return;
    alpha=mat.opacity;
    if(mat.uniforms?.uA)alpha=mat.uniforms.uA.value;
    paint=mat.colorWrite!==false&&alpha>.002;
    test=mat.depthTest;
    occluded=mat.depthFunc===GreaterDepth;
    tint=mat.color;
    write=test&&mat.depthWrite;
    offset=mat.polygonOffset;
    if(!write&&!paint)return;
    info.render.calls++;
    ink((mat.color||mat.uniforms?.uC?.value)?.getHex()??0x9eb4ca);
    local.copy(obj.matrixWorld);
    const m=clip.multiplyMatrices(view,local).elements;
    const geo=obj.geometry,attrs=geo.attributes,planes=mat.clippingPlanes;
    if(obj.isSprite){
      if(m[15]<=0)return;
      vertices[0]=(1+m[12]/m[15])*w*.5;
      vertices[1]=(1-m[13]/m[15])*h*.5;
      vertices[2]=1/m[15];
      dot(0,Math.min(20,Math.max(3,obj.scale.x*h)));
      return;
    }
    if(attrs.instanceStart){
      const {instanceStart:a,instanceEnd:b,instanceDistanceStart:ds,instanceDistanceEnd:de}=attrs;
      const max=Math.min(geo.instanceCount,a.count);
      const size=Math.max(1,mat.linewidth*ratio);
      for(let i=0;i<max;i++){
        project(a,i,0,m,planes);
        project(b,i,3,m,planes);
        stroke(0,3,size,mat.dashed&&ds?mat:null,ds?.getX(i),de?.getX(i));
      }
      return;
    }
    const pos=attrs.position;
    if(!pos)return;
    if(vertices.length<pos.count*3)vertices=new Float32Array(pos.count*3);
    const index=geo.index?.array;
    const colors=mat.vertexColors&&attrs.color;
    const count=index?.length??pos.count;
    const begin=Math.max(geo.drawRange.start,range?.start??0);
    const end=Math.min(count,geo.drawRange.start+geo.drawRange.count,range?range.start+range.count:count);
    if(begin>=end)return;
    const first=index?0:begin,last=index?pos.count:end;
    for(let i=first;i<last;i++)project(pos,i,3*i,m,planes);
    if(obj.isPoints){
      for(let i=begin;i<end;i++){
        const k=index?index[i]:i;
        if(colors)vertexInk(colors,k);
        dot(k*3,mat.size);
      }
    }else if(obj.isLine){
      const step=obj.isLineSegments?2:1;
      // Match the GPU's view-dependent silhouette in the software renderer.
      const rim=geo.userData.rimStart??Infinity;
      const {flankA,flankB}=attrs;
      const pen=attrs.along && colors && !occluded;
      if(end>rim)eye.copy(cameraPosition).applyMatrix4(inverse.copy(local).invert());
      for(let i=begin;i<end-1;i+=step){
        const a=index?index[i]:i,b=index?index[i+1]:i+1;
        if(i>=rim){
          const x=eye.x-pos.getX(a),y=eye.y-pos.getY(a),z=eye.z-pos.getZ(a);
          const left=x*flankA.getX(a)+y*flankA.getY(a)+z*flankA.getZ(a);
          const right=x*flankB.getX(a)+y*flankB.getY(a)+z*flankB.getZ(a);
          if(left*right>0)continue;
        }
        if(colors)vertexInk(colors,a);
        const weight=pen ? (colors.getX(a)>.73 ? 1.35 : colors.getX(a)<.44 ? .77 : 1) : .86;
        const size=Math.max(1,ratio*weight);
        if(colors?.itemSize===4)stroke(a*3,b*3,size,null,0,0,colors.getW(a),colors.getW(b));
        else stroke(a*3,b*3,size,null);
      }
      if(obj.isLineLoop&&end>begin+1)stroke(3*(index?index[end-1]:end-1),3*(index?index[begin]:begin),ratio,null);
    }else if(obj.isMesh){
      info.render.triangles+=Math.floor((end-begin)/3);
      for(let i=begin;i<end-2;i+=3){
        if(index)triangle(3*index[i],3*index[i+1],3*index[i+2],colors);
        else triangle(3*i,3*i+3,3*i+6,colors);
      }
    }
  }

  const order=o=>o.renderOrder*4+(o.isLine||o.isLineSegments2?1:o.isSprite||o.isPoints?2:0);
  const collect=o=>{if(o.geometry&&o.material)items.push(o);};
  return function render(scene,camera,clear,opacity){
    if(w!==ctx.canvas.width||h!==ctx.canvas.height){
      w=ctx.canvas.width;h=ctx.canvas.height;
      image=ctx.createImageData(w,h);
      rgba=image.data;
      depth=new Float32Array(w*h);
      ratio=w/Math.max(1,ctx.canvas.clientWidth);
    }
    depth.fill(0);
    ink(clear);
    for(let i=0;i<rgba.length;i+=4){
      rgba[i]=red;rgba[i+1]=green;rgba[i+2]=blue;rgba[i+3]=opacity*255;
    }
    info.render.frame++;
    info.render.calls=info.render.triangles=0;
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    cameraPosition.setFromMatrixPosition(camera.matrixWorld);
    view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    items.length=0;
    scene.traverseVisible(collect);
    items.sort((a,b)=>order(a)-order(b));
    for(const obj of items){
      if(Array.isArray(obj.material)){
        for(const group of obj.geometry.groups)draw(obj,obj.material[group.materialIndex],group);
      }else draw(obj,obj.material);
    }
    ctx.putImageData(image,0,0);
  };
}
