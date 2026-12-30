// Static scenery. The airport, approach lights and traffic keep the brightest
// lines. All landmarks at a field share one fill, one line and one light batch.
import * as THREE from "three";

const rad=Math.PI/180;
const polar=(heading,r,y=0)=>[r*Math.sin(heading*rad),y,-r*Math.cos(heading*rad)];
const offset=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz];

export function populateValley(root,random,clearRadius,airport) {
  function batch(){
    return {points:[],colors:[]};
  }
  const surfaces=batch(),edges=batch(),lights=batch(),indices=[];
  const color=new THREE.Color();
  function add(batch,shade,...points){
    color.setHex(shade);
    for(const p of points){
      batch.points.push(p[0],p[1],p[2]);
      batch.colors.push(color.r*65535,color.g*65535,color.b*65535);
    }
  }
  function face(shade,a,b,c,d){
    const i=surfaces.points.length/3;
    indices.push(i,i+1,i+2);
    if(d){
      indices.push(i,i+2,i+3);
      add(surfaces,shade,a,b,c,d);
    }else add(surfaces,shade,a,b,c);
  }
  const line=(a,b,shade=0x385473)=>add(edges,shade,a,b);
  const light=(p,shade=0xb59062)=>add(lights,shade,p);
  // Keep structures away from runway extensions even when a saved lesson
  // rotates a field or uses the perpendicular runway bank.
  function clear([x,,z],margin){
    return Math.hypot(x,z)>clearRadius+margin && !airport.runways.some(r=>{
      const dx=r.x2-r.x1,dz=r.z2-r.z1;
      return Math.abs((x-r.x1)*dz-(z-r.z1)*dx)<(85+margin)*Math.hypot(dx,dz);
    });
  }
  // A tapered prism doubles as silo, pine, lantern or skyscraper.
  function prism(p,r,h,top=r,sides=4,ink=0x405776,base=0x0f1929){
    const start=surfaces.points.length/3;
    const tip=offset(p,0,h,0);
    // Share the crest and base ring of each tree instead of emitting
    // the same vertices several times for adjacent faces.
    add(surfaces,top?0x2b4057:base,tip);
    for(let i=0;i<sides;i++){
      const [x,,z]=polar((i+.5)*360/sides,1);
      const a=offset(p,x*r,0,z*r),b=top?offset(p,x*top,h,z*top):tip;
      add(surfaces,i%2?base:0x152237,a);
      if(top)add(surfaces,base,b);
      const left=start+1+i*(top?2:1);
      const right=i===sides-1?start+1:left+(top?2:1);
      indices.push(left,right,top?left+1:start);
      if(top){
        indices.push(right,right+1,left+1,left+1,right+1,start);
        if(ink){
          const [dx,,dz]=polar((i+1.5)*360/sides,top);
          line(b,offset(p,dx,h,dz),ink);
        }
      }
      if(ink && (sides<=4 || !(i%2)))line(a,b,ink);
    }
  }
  function grove(p,count,span,height){
    for(let i=0;i<count;i++){
      const h=height*(.42+.58*random());
      const at=offset(p,(random()-.5)*span,0,(random()-.5)*span*.6);
      const ink=i%7?0:0x294456;
      prism(at,.23*h,h*.72,0,4,ink,0x10272e);
      prism(offset(at,0,.34*h,0),.18*h,h*.66,0,4,ink,0x142e36);
    }
  }
  function village(p,scale=1){
    for(let i=-2;i<=2;i++){
      for(const side of [-1,1]){
        const at=offset(p,i*26*scale,0,side*12*scale);
        prism(at,scale*(5+3*random()),scale*(3+4*random()),undefined,4,0);
      }
      light(offset(p,i*26*scale,.5,3));
    }
    line(offset(p,-90*scale,0,0),offset(p,90*scale,0,0),0x333a49);
  }

  // Draw water after ground tiles without writing depth. At long range a
  // small depth bias keeps the tiles from flickering through the surface
  // without interrupting the navigation rings and grid above it.
  function water(start,end,inner,width){
    const band=[];
    const bank=(a,s)=>polar(a,inner(a)+s*width(a),-.153);
    for(let i=start;i<end;i++){
      const a=bank(i,0),b=bank(i+1,0),c=bank(i+1,1),d=bank(i,1);
      band.push(...a,...b,...c,...a,...c,...d);
      line(a,b,0x31526e);
      line(c,d,0x31526e);
      if(i%2)line(bank(i,.17),bank(i+1,.17),0x1f4059);
      const v=.2+random()*.65;
      line(bank(i,v),bank(i+random()*2,v),0x22445a);
    }
    const mesh=new THREE.Mesh(
      new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(band,3)),
      new THREE.MeshBasicMaterial({color:0x142d40,toneMapped:false,side:THREE.DoubleSide,
        depthWrite:false,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2})
    );
    mesh.renderOrder=1;
    root.add(mesh);
  }

  function county(){
    for(let i=0;i<36;i++){
      const p=polar(i*137.5,clearRadius+120+random()*850);
      grove(p,10,140,13);
      if(i%3)continue;
      village(p);
      for(let k=0;k<3;k++){
        const foot=offset(p,56+k*15,0,-35);
        prism(foot,7,21,7,8);
        prism(offset(foot,0,21,0),7,5,0,8);
      }
    }
    for(const heading of [17,112,182,283]){
      for(let i=0;i<4;i++){
        const p=polar(heading+10*i,clearRadius+242+82*i);
        if(!clear(p,47))continue;
        const hub=offset(p,0,56,0);
        prism(p,2.5,56,1,5,0x537695);
        light(hub);
        const theta=(heading+10*i)*rad;
        const blade=(a,r)=>{
          const s=r*Math.sin(a);
          return offset(hub,s*Math.cos(theta),r*Math.cos(a),s*Math.sin(theta));
        };
        for(let j=0;j<3;j++){
          const a=i*.91+j*2*Math.PI/3;
          const knee=blade(a+.18,10),tip=blade(a,32);
          face(0x4a6782,hub,knee,tip);
          line(hub,tip,0x6888a5);
        }
      }
    }
  }

  function twin(){
    const shore=a=>clearRadius+125+80*Math.sin(6*a*rad)+36*Math.cos(11*a*rad)+8*Math.sin(39*a*rad);
    water(94,351,shore,a=>Math.min(1,(a-94)/11,(351-a)/22)*(28+280*Math.pow(Math.sin(2*a*rad),6)));
    for(let i=0;i<95;i++){
      const a=i*137.5;
      const p=polar(a,i%3?clearRadius+610+random()*580:shore(a)-85);
      if(clear(p,70))grove(p,14,130,20+random()*32);
    }
  }

  function liberty(){
    const shore=a=>clearRadius+207+90*Math.cos(5*a*rad)+19*Math.sin(17*a*rad);
    water(156,349,shore,a=>Math.min(1,(a-156)/20,(349-a)/27)*(1420+60*Math.sin(3*a*rad)));
    for(let i=0;i<20;i++){
      const p=polar(4+i*7,clearRadius+175+random()*785);
      grove(p,15,176,25);
      village(p);
    }
    for(const a of [172,184,205,214,268,278,292,326]){
      const p=polar(a,shore(a)-50);
      line(p,polar(a,shore(a)+100),0x526982);
      for(let i=0;i<6;i++){
        const r=shore(a)+i*17;
        light(polar(a,r,1));
        line(polar(a,r,1),polar(a+2,r,1));
      }
      village(p,.56);
    }
    // Small boats at their moorings. The distant horizon stays much
    // dimmer than airport lighting, including the lantern room.
    for(const a of [208,211,214,219,226,232,241,274,276,285,293,300,306,317]){
      const p=polar(a,shore(a)+166+random()*360);
      const height=19+random()*22;
      const tip=offset(p,0,height,0);
      const boom=offset(p,0,6,0);
      const stern=offset(boom,3,0,-height*.44);
      line(p,tip,0x547189);
      line(tip,stern,0x425d75);
      line(boom,stern);
      face(0x20344b,boom,stern,tip);
      line(offset(p,0,1,12),offset(p,0,1,-14));
    }
    // Lantern room and gallery over a striped, tapered lighthouse.
    for(const a of [249,336]){
      const p=polar(a,shore(a)-42);
      if(!clear(p,20))continue;
      grove(offset(p,0,0,57),32,90,14);
      prism(p,8,19,6,8,0x476b89,0x23374b);
      prism(offset(p,0,19,0),6,13,5,8,0x896763,0x462e32);
      prism(offset(p,0,32,0),5,10,4,8,0x476b89,0x23374b);
      prism(offset(p,0,42,0),7,2,7,8);
      prism(offset(p,0,44,0),4,6,4,8,0xc59f68,0x886849);
      prism(offset(p,0,50,0),6,5,0,8);
      light(offset(p,0,50,0),0xffdbae);
    }
  }

  // Small residential blocks alongside the departure corridor. Use the
  // local runway frame so the same ground references work on rotated
  // departures. Keep structures out of the approach light corridor.
  function neighborhoods(){
    const r=airport.runways[0];
    const len=Math.hypot(r.x2-r.x1,r.z2-r.z1);
    const u=(r.x1-r.x2)/len,v=(r.z1-r.z2)/len;
    const point=(x,z,y=0)=>[r.x1+u*x-v*z,y,r.z1+v*x+u*z];
    const road=(x,z,w,d)=>{
      const y=-.055;
      face(0x30394b,point(x,z,y),point(x+w,z,y),point(x+w,z+d,y),point(x,z+d,y));
    };
    // Pitched roofs and a few lit windows give the blocks a human scale.
    function house(x,z){
      const w=1.4+random(),d=1.5+random(),h=1+random()*1.5;
      const a=point(x-w,z-d,h),b=point(x+w,z-d,h),c=point(x+w,z+d,h),e=point(x-w,z+d,h);
      const roof=point(x,z,h+.85);
      face(0x19273a,a,b,point(x+w,z-d),point(x-w,z-d));
      face(0x263950,b,c,point(x+w,z+d),point(x+w,z-d));
      face(0x1d2f46,c,e,point(x-w,z+d),point(x+w,z+d));
      face(0x2b4057,e,a,point(x-w,z-d),point(x-w,z+d));
      face(0x3d5065,a,b,roof);
      face(0x263850,b,c,roof);
      face(0x26354c,c,e,roof);
      face(0x364961,e,a,roof);
      if(random()<.66)line(point(x-w-.04,z-.8,h*.65),point(x-w-.04,z+.5,h*.65),0xd4a16a);
    }
    road(223,-330,4,520);
    for(let z=-330;z<190;z+=13)light(point(225,z,.24),random()<.5?0xcf9c68:0xa8a588);
    for(const side of [-1,1]){
      const along=side>0?248:275;
      const lateral=side>0?60:205;
      road(227,lateral*side-1.6,along+345-227,3.2);
      for(let col=0;col<5;col++){
        const x=along+col*69;
        road(x,side*lateral-(side<0?118:0),2,118);
        for(let row=0;row<4;row++){
          const z=side*(lateral+row*30);
          road(x,z-.9,68,1.8);
          light(point(x+2,z,.35),0xcda675);
          const park=random()<.18;
          for(let i=0;i<8;i++){
            const lot=x+6+i*8;
            if(!park){
              house(lot,z+side*(5+random()*2));
              if(row<3 && random()<.75)house(lot,z+side*(22+random()*3));
            }
            if(park || random()<.65)prism(point(lot+random()*4,z+side*(11+random()*7)),2,3+random()*4,0,5,0,0x1b3841);
          }
        }
      }
    }
  }
  function regional(){
    // A divided highway wraps around the valley. Each bulb is a vertex.
    const radius=a=>clearRadius+214+98*Math.sin(a*3*rad)+36*Math.sin(a*8*rad);
    for(let i=0;i<360;i++){
      for(const side of [-1,1]){
        const p=polar(i,radius(i)+side*6);
        line(p,polar(i+1,radius(i+1)+side*6),0x465065);
        if(random()>.19)light(p,side<0?0x9b6452:0xa8adad);
      }
      if(i%12)continue;
      const p=polar(i,radius(i)+148);
      village(p,1.2);
      for(let k=0;k<3;k++){
        const at=offset(p,k*30-30,0,43),h=10+random()*35;
        if(clear(at,20)){
          prism(at,14,h,14,4,0x293f5a);
          light(offset(at,0,h,0));
        }
      }
      const q=polar(i,radius(i)+420);
      village(q,1.4);
      line(p,q);
    }
  }

  function international(){
    const shore=a=>clearRadius+58+26*Math.sin(12*a*rad);
    water(144,200,shore,a=>515*Math.sin((a-144)*Math.PI/56));
    // A suspension bridge spans the bay. Set the towers either side of
    // the navigation channel and run the deck out onto both headlands.
    const mid=clearRadius+170;
    const point=(x,y,z=0)=>[(mid+z)*Math.sin(8*rad)+x*Math.cos(8*rad),y,(mid+z)*Math.cos(8*rad)-x*Math.sin(8*rad)];
    if([-260,260].every(x=>clear(point(x,0),24))){
      const cable=x=>Math.abs(x)<=260 ? 61+68*(x/260)**2 : 38+91*(460-Math.abs(x))/200;
      const deck=(x,z=0)=>point(x,Math.min(38,(820-Math.abs(x))*.094),z);
      for(const x of [-260,260]){
        for(const z of [-14,14]){
          prism(point(x,0,z),6,133,5,4,0x507091);
          light(point(x,133,z),0xc39571);
        }
        for(const y of [56,89,122])line(point(x,y,-14),point(x,y,14),0x547394);
      }
      for(let x=-820;x<820;x+=20){
        const a=deck(x,-14),b=deck(x+20,-14),c=deck(x+20,14),d=deck(x,14);
        face(0x29364b,a,b,c,d);
        for(const [u,v] of [[a,b],[d,c]]){
          face(0x213249,u,v,offset(v,0,-5,0),offset(u,0,-5,0));
          line(u,v,0x718fa4);
        }
        light(a);
        if(Math.abs(x)>=340 && x%80===0)prism(point(x,0),7,a[1],6,4);
        if(x>=-460 && x<460){
          line(point(x,cable(x),-14),point(x+20,cable(x+20),-14),0x7195ab);
          line(point(x,cable(x),-14),a,0x415c74);
        }
      }
    }
    for(const a of [7,82,116,176,250,323]){
      for(let i=-14;i<=14;i++){
        const heading=a+i*1.55;
        const r=clearRadius+(a===176?680:210)+random()*170;
        const p=polar(heading,r);
        if(!clear(p,30))continue;
        const w=14+random()*15;
        const h=32+(1-Math.abs(i)/16)*(i===0?135:random()*116);
        prism(p,w,h,w,4,0x324a65);
        if(i%5===0){
          prism(offset(p,0,h,0),w*.64,19,w*.64,4);
          line(offset(p,0,h+19,0),offset(p,0,h+42,0));
          light(offset(p,0,h+42,0));
        }
        // Short lit stacks on the two airport-facing facades.
        const side=Math.cos(Math.PI/4)*w+.3;
        for(let y=11;y<h-6;y+=8){
          if(random()<.5)continue;
          const shade=random()<.32?0xa88d67:0x6785a1;
          const dx=-Math.sign(p[0])*side,dz=-Math.sign(p[2])*side;
          line(offset(p,dx,y,dz*.65),offset(p,dx,y,-dz*.65),shade);
          line(offset(p,dx*.65,y,dz),offset(p,-dx*.65,y,dz),shade);
        }
      }
    }
  }

  const build={KSQA:county,KSQT:twin,KSQF:twin,KSQM:liberty,KSQR:regional,KSQI:international};
  (build[airport.id] || county)();
  if(airport.id==="KSQR" || airport.id==="KSQM")neighborhoods();
  function geometry(batch){
    const mesh=new THREE.BufferGeometry();
    mesh.setAttribute("position",new THREE.Float32BufferAttribute(batch.points,3));
    mesh.setAttribute("color",new THREE.Uint16BufferAttribute(batch.colors,3,true));
    if(batch===surfaces)mesh.setIndex(indices);
    return mesh;
  }
  const material={vertexColors:true,toneMapped:false};
  root.add(
    new THREE.Mesh(geometry(surfaces),new THREE.MeshBasicMaterial({...material,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:1})),
    new THREE.LineSegments(geometry(edges),new THREE.LineBasicMaterial(material))
  );
  if(lights.points.length)root.add(new THREE.Points(geometry(lights),new THREE.PointsMaterial({...material,size:1.45,sizeAttenuation:false})));
}
