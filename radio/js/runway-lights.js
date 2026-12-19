import {onStrip} from "./pavement.js?v=e1feb68ba6";
import {FEET_PER_UNIT} from "../data/airports.js?v=e1feb68ba6";

// Directional lights are one set of GPU points. The front and back beams are
// independent. E.g. one physical fixture can show green on final and red
// after it is passed. No per-frame allocation or per-lamp scene traversal.
const WHITE=[1,.94,.83],YELLOW=[1,.66,.07],GREEN=[.06,1,.43],RED=[1,.055,.025];
const BLUE=[.11,.44,1],OFF=[0,0,0];
const FIXED=0,PAPI=1,APPROACH=2,SEQUENCE=3,GUARD=4,REIL=5,LAHSO=6;
const vertexShader=`
  attribute vec3 forwardColor,reverseColor;
  attribute vec2 beamAxis;
  attribute vec4 optics;
  attribute vec3 threshold;
  uniform float clock,pixels,intensity;
  uniform vec3 pilot;
  varying vec3 tint;
  void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*mv;
    vec2 toward=cameraPosition.xz-position.xz;
    float facing=dot(beamAxis,toward);
    float power=1.;
    float kind=optics.y;
    tint=facing>=0.?forwardColor:reverseColor;
    if(kind==0.&&optics.z>0.){
      // Bidirectional inset fixtures in a runway intersection must not
      // show another runway's yellow or red rollout cues broadside.
      power=smoothstep(.75,.92,abs(facing)/max(.01,length(toward)));
    }else if(kind==1.){
      // Read from the aircraft eye, not the orbiting camera. The trainer
      // compresses airborne distance to 90 world units per nautical mile.
      vec2 fromThreshold=pilot.xz-threshold.xy;
      float ahead=dot(fromThreshold,beamAxis);
      float crossTrack=abs(dot(fromThreshold,vec2(-beamAxis.y,beamAxis.x)));
      float distanceFt=ahead*(6076.12/90.)+threshold.z;
      tint=(pilot.y>distanceFt*optics.z)?forwardColor:reverseColor;
      if(facing<=0.||ahead<0.||crossTrack>max(6.,.17633*ahead))power=0.;
    }else if(kind==2.||kind==3.||kind==5.){
      // Keep approach lights out of the departure/taxi view.
      if(facing<length(toward)*.89)power=0.;
      if(kind==3.&&mod(clock-optics.z,.5)>.058)power=0.;
      if(kind==5.&&mod(clock,.5)>.082)power=0.;
    }else if(kind==6.){
      // L-884 synchronized white pulse. AC 150/5345-54B §3.4.2.1.
      if(facing<length(toward)*.89||mod(clock,2.18)>=1.72)power=0.;
    }else if(kind==4.){
      if(mod(clock+optics.z,1.32)>.66||facing<length(toward)*.55)power=0.;
    }
    float size=pixels*optics.x/max(1.,-mv.z);
    gl_PointSize=clamp(size,3.,108.);
    float falloff=clamp(size/3.,.22,1.)*(1.-smoothstep(380.,930.,-mv.z));
    tint*=falloff*intensity*power*optics.w;
    if(dot(tint,tint)<.0001)gl_Position=vec4(2.,2.,2.,1.);
  }`;
const fragmentShader=`
  varying vec3 tint;
  void main(){
    float d=length(gl_PointCoord-.5)*2.;
    float a=.14*exp(-4.*d*d)+.52*exp(-38.*d*d)+.95*(1.-smoothstep(.065,.18,d));
    gl_FragColor=vec4(tint*a,1.);
  }`;

// AC 150/5340-30J, tables 7-2/7-3, L-880 and L-881. Inboard first.
export const papiAiming=boxes=>(boxes===4?[30,10,-10,-30]:[15,-15])
  .map(minutes=>Math.tan((3+minutes/60)*Math.PI/180));

// AC 150/5340-30J §2.5.3. Use the longest runway's feet-per-unit
// scale for the spacing limit. Split straights at both ends of each
// intersection to keep pairs aligned across the taxiway.
export function taxiEdgeLights(airport,layout){
  const scale=Math.max(...airport.runways.map((r,i)=>r.footLength/layout.runways[i].length));
  const lights=[...layout.bayLights];
  function place([x,z]){
    for(const r of layout.runways){
      const t=Math.max(0,Math.min(r.length,(x-r.x)*r.dx+(z-r.z)*r.dz));
      if(Math.hypot(x-r.x-t*r.dx,z-r.z-t*r.dz)<r.width/2+2.1)return;
    }
    // Rotated airport coordinates are rounded to hundredths. At a
    // terminating taxiway, check the adjoining pavement directly too.
    for(const s of layout.taxi){
      const t=(x-s.x)*s.dx+(z-s.z)*s.dz;
      if(t<-.28*s.width||t>s.length+.28*s.width)continue;
      if(Math.abs((x-s.x)*s.dz-(z-s.z)*s.dx)<s.width/2+.45)return;
    }
    for(const p of airport.aprons){
      const a=(p.angleDeg||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      const u=(x-p.x)*c+(z-p.z)*s,v=(z-p.z)*c-(x-p.x)*s;
      if(Math.abs(u)<p.w/2+.4&&Math.abs(v)<p.h/2+.4)return;
    }
    for(const h of airport.holdLines){
      const d=Math.hypot(x-h.x,z-h.z);
      if(d<h.width/2+2&&Math.abs((x-h.x)*Math.sin(h.angle)+(z-h.z)*Math.cos(h.angle)-.48)<1.4)return;
    }
    lights.push([x,z]);
  }
  for(const segment of layout.taxi){
    const {length,width,gaps}=segment;
    const cuts=[0,...gaps.flat(2).filter(t=>t>0&&t<length),length].sort((a,b)=>a-b);
    let start=0;
    for(const end of cuts){
      if(end-start<.06)continue;
      const feet=(end-start)*scale;
      const count=feet<=50?1:Math.max(2,Math.ceil(feet/200));
      for(let i=start===0?0:1;i<=count;i++){
        const t=start+(end-start)*i/count;
        for(const side of [-1,1]){
          if(!layout.blocked(segment,t,side))place(segment.at(t,side*(width/2+1.25)));
        }
      }
      start=end;
    }
  }
  // Follow each fillet with a blue at each tangent and one at mid-turn.
  // The two endpoints of a quarter circle sum to its center plus its origin.
  for(const [origin,...arc] of layout.corners){
    const cx=arc[0][0]+arc.at(-1)[0]-origin[0],cz=arc[0][1]+arc.at(-1)[1]-origin[1];
    for(const i of [0,6,12]){
      const [x,z]=arc[i];
      place([x+(cx-x)*.25,z+(cz-z)*.25]);
    }
  }
  return lights;
}

export function airportLights(root,T){
  const attributes={position:[],forwardColor:[],reverseColor:[],beamAxis:[],optics:[],threshold:[]};
  function lamp([x,z],y,diameter,front,back=front,beamAxis=[0,0],kind=FIXED,param=0,power=1,threshold=[0,0,0]){
    attributes.position.push(x,y,z);
    attributes.forwardColor.push(...front);
    attributes.reverseColor.push(...back);
    attributes.beamAxis.push(...beamAxis);
    attributes.optics.push(diameter,kind,param,power);
    attributes.threshold.push(...threshold);
  }
  function guard(xz,axis,second){
    lamp(xz,1.16,2.36,YELLOW,OFF,axis,GUARD,second ? .66 : 0,1.33);
  }
  function taxi(xz){lamp(xz,.62,1.92,BLUE,BLUE,[0,0],FIXED,0,.93)}
  function taxiCenter(airport,layout,markings){
    // AC 150/5340-30J §4.3.2. Follow the actual curved lead-on paths.
    // A boundary lamp is green from the taxiway and yellow on exit.
    // Unit cells keep the centerline merge local on large airports.
    // A cell's diagonal is smaller than the minimum fixture spacing.
    const cells=new Map();
    function inset(xz,front=GREEN,back=front,normal=[0,0]){
      const x=Math.floor(xz[0]),z=Math.floor(xz[1]);
      for(let i=x-2;i<=x+2;i++)for(let j=z-2;j<=z+2;j++){
        const p=cells.get(i*4096+j);
        if(p&&Math.hypot(p[0]-xz[0],p[1]-xz[1])<1.45)return;
      }
      cells.set(x*4096+z,xz);
      lamp(xz,.123,1.1,front,back,normal,FIXED,0,.83);
    }
    for(const h of airport.holdLines){
      const normal=[Math.sin(h.angle),Math.cos(h.angle)];
      const fromHold=d=>[h.x+normal[0]*d,h.z+normal[1]*d];
      inset(fromHold(2.9),GREEN,YELLOW,normal);
      inset(fromHold(-2.1));
      inset(fromHold(-5.4),YELLOW);
    }
    for(const {kind,path} of markings){
      if(kind==="lead"){
        for(const [i,step] of [0,3,6,9].entries())inset(path[path.length-1-step],i%2?YELLOW:GREEN);
      }
      if(kind==="turn")inset(path[Math.floor(path.length/2)]);
      if(kind!=="center")continue;
      const [x,z]=path[0],[p,q]=path.at(-1);
      if(path.length>2){
        for(let i=2;i<path.length;i+=5)inset(path[i]);
        continue;
      }
      const n=Math.ceil(Math.hypot(p-x,q-z)/7.25);
      for(let i=0;i<=n;i++){
        const a=x+(p-x)*i/n,b=z+(q-z)*i/n;
        if(layout.runways.some(r=>onStrip(r,a,b,14)))continue;
        inset([a,b]);
      }
      // A taxiway that goes all the way across a runway also has a
      // straight alternating path between the two curved exits.
      for(const r of layout.runways){
        const d=(x-r.x)*r.dz-(z-r.z)*r.dx,e=(p-r.x)*r.dz-(q-r.z)*r.dx;
        if(d*e>=0||Math.abs(d)<r.width/2||Math.abs(e)<r.width/2)continue;
        const t=d/(d-e);
        if(!onStrip(r,x+(p-x)*t,z+(q-z)*t))continue;
        for(let j=-4;j<=4;j++)inset([x+(p-x)*t+r.dz*j*3.6,z+(q-z)*t-r.dx*j*3.6],j%2?YELLOW:GREEN);
      }
    }
  }
  function runway({at,axis,profile,blocked,post,layout,strip}){
    const {length,width,visual,precision}=profile;
    const opposite=axis.map(v=>-v);
    // AC 150/5340-30J §5.5. Six flush lights span half the runway,
    // three feet short of the solid bars. Off outside LAHSO sessions.
    if(strip?.lahso?.active){
      for(let i=0;i<6;i++){
        lamp(at((i-2.5)*width/10,strip.lahso.station-3),.12,4.5,WHITE,OFF,opposite,LAHSO,0,1.6);
      }
    }
    // MIRL/HIRL caution applies to the far end in the landing direction.
    const caution=visual?0:Math.min(length/2,2000);
    const edge=width/2+(precision?10:4);
    // Keep HIRL spacing through runway intersections with flush, aimed
    // fixtures (AC 150/5340-30J §2.3.1.2.2). Each axis remains independent.
    const crossing=t=>{
      if(!strip)return 0;
      const station=t*strip.length/length;
      return strip.crossings.some(c=>station>=c.start-1&&station<=c.end+1)?1:0;
    };
    const intervals=Math.ceil(length/200);
    for(let i=1;i<intervals;i++){
      const t=length*i/intervals;
      for(const side of [-1,1]){
        const inset=blocked(t,side)||crossing(t);
        const xz=at(side*edge,t);
        lamp(xz,inset ? .105 : .52,2.45,t<=caution?YELLOW:WHITE,length-t<=caution?YELLOW:WHITE,axis,FIXED,crossing(t));
      }
    }
    if(precision){
      const zone=(remaining,i)=>remaining<=1000||remaining<=3000&&i%2===1?RED:WHITE;
      for(let i=1;i*50<length;i++){
        lamp(at(0,i*50),.114,1.6,zone(i*50,i),zone(length-i*50,i),axis,FIXED,crossing(i*50),.86);
      }
    }
    const occupied=(point,pad)=>layout && (layout.taxi.some(s=>onStrip(s,...point,pad)) ||
      layout.runways.some(s=>onStrip(s,...point,pad)));
    for(const end of [0,1]){
      const outward=end?axis:opposite;
      const project=(x,t)=>end?at(-x,length-t):at(x,t);
      // Use the complete 2,400-foot MALSR only where its approach
      // corridor is clear. At a constrained end, identify the threshold
      // with a REIL pair instead of routing strobes across taxiways.
      let malsr=precision;
      for(let t=200;malsr&&t<=2400;t+=100){
        if(occupied(project(0,-t),t===1000?6:2))malsr=false;
      }
      // All ends have two sets of red lights showing back along the runway.
      for(const side of [-1,1]){
        for(let i=0;i<(visual?3:4);i++){
          lamp(project(side*(edge-i*10),-5),.36,2.5,GREEN,RED,outward);
        }
      }
      if(malsr){
        for(let x=-edge+40;x<=edge-40;x+=5){
          lamp(project(x,-5),.36,2,GREEN,OFF,outward);
        }
        // MALSR. Seven five-light bars, two wing bars at 1,000 ft,
        // then five sequenced strobes leading inward from 2,400 ft.
        for(let t=200;t<=1400;t+=200){
          for(const center of t===1000?[-25,0,25]:[0]){
            for(let i=-2;i<=2;i++)lamp(project(center+i*2.5,-t),.92,1.9,WHITE,OFF,outward,APPROACH,0,1.08);
          }
        }
        for(let i=0;i<5;i++)lamp(project(0,-2400+200*i),.99,4.5,WHITE,OFF,outward,SEQUENCE,.045*i,1.4);
      }else if(!visual){
        for(const side of [-1,1])lamp(project(side*(width/2+40),-5),.74,4.1,WHITE,OFF,outward,REIL,0,1.44);
      }
      if(precision){
        for(let t=100;t<=Math.min(length/2,3000);t+=100){
          for(const side of [-1,1])for(let i=0;i<3;i++){
            lamp(project(side*(36+i*5),t),.108,1.35,WHITE,OFF,outward,APPROACH,0,.69)
          }
        }
      }
      // Two boxes for the small visual field, four for instrument fields.
      // A slight longitudinal adjustment preserves the left-hand array
      // when a taxiway runs past its nominal station (e.g. Kilo at 22C).
      const angles=papiAiming(visual?2:4);
      const nominal=precision?1000:810;
      const site=(side,i,t)=>project(side*(width/2+50+i*22),t);
      let station,side;
      for(const s of [-1,1]){
        station=[nominal,nominal-40,nominal+40].find(t=>angles.every((_,i)=>!occupied(site(s,i,t),2)));
        if(station){side=s;break}
      }
      if(!side)continue;
      const threshold=[...project(0,0),station];
      angles.forEach((slope,i)=>{
        const xz=site(side,i,station);
        post(xz,outward);
        lamp(xz,.85,4.65,WHITE,RED,outward,PAPI,slope,1.48,threshold);
      });
    }
  }
  function finish(){
    const geo=new T.BufferGeometry();
    for(const [key,list] of Object.entries(attributes)){
      const n=key==="beamAxis"?2:key==="optics"?4:3;
      geo.setAttribute(key,new T.Float32BufferAttribute(list,n));
    }
    const uniforms={clock:{value:0},pilot:{value:new T.Vector3()},intensity:{value:1},pixels:{value:1}};
    const mat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
    const lights=new T.Points(geo,mat);
    lights.onBeforeRender=(renderer,scene,camera)=>{
      uniforms.pixels.value=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5;
    };
    root.add(lights);
    return (state,t)=>{
      uniforms.clock.value=t;
      uniforms.pilot.value.set(state.x,state.y*FEET_PER_UNIT+5,state.z);
    }
  }
  return {taxi,taxiCenter,guard,runway,finish};
}
