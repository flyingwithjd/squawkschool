// The overview and the outside view share real track positions. The map
// is aligned to the active runway like the study cards, not north-up.
import {phaseLabels} from "./frequency-guide.js?v=d0f191212a";
import {point} from "./frequency-motion.js?v=d0f191212a";
const gold="#ffc265",sky="#89dafa",mint="#85e6c0",ink="#0b1724";
const tau=Math.PI*2;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const feet=p=>p.ft<1?"GND":Math.max(10,Math.round(p.ft/10)*10).toLocaleString("en-US")+"′";
const outline=new Path2D("M0 -15Q2.6 -15 2.7 -7L15 -3.8Q16 -3 16 1L2 0L1.35 9 6 11 6 13 0 12 -6 13 -6 11 -1.35 9 -2 0 -16 1Q-16 -3 -15 -3.8L-2.7 -7Q-2.6 -15 0 -15Z");
const overlaps=(a,b,pad=0)=>a.x<b.x+b.w+pad && b.x<a.x+a.w+pad && a.y<b.y+b.h+pad && b.y<a.y+a.h+pad;
function box(c,x,y,w,h,r,tone,border){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=tone;c.fill();
  if(border){c.strokeStyle=border;c.lineWidth=1;c.stroke();}
}
function stroke(c,color,size,coords,dash=[]){
  c.beginPath();
  c.moveTo(...coords[0]);
  for(const p of coords.slice(1))p.length===4?c.quadraticCurveTo(...p):c.lineTo(...p);
  c.strokeStyle=color;c.lineWidth=size;
  if(dash.length)c.setLineDash(dash);
  c.stroke();
  if(dash.length)c.setLineDash([]);
}
function circle(c,x,y,r,color,width=1,fill){
  c.beginPath();c.arc(x,y,r,0,tau);
  if(fill){c.fillStyle=fill;c.fill();}
  if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke();}
}
const mono=(size,weight=600)=>weight+" "+size+'px "IBM Plex Mono", ui-monospace, Menlo, monospace';
function type(c,s,x,y,color="#d7e4ef",size=12,align="center",weight=600){
  c.font=mono(size,weight);c.textAlign=align;c.fillStyle=color;c.textBaseline="middle";c.fillText(s,x,y);
}
function terrain(c,width,height,base,w){
  const grad=c.createLinearGradient(0,0,width*.65,height);
  grad.addColorStop(0,"#142937");grad.addColorStop(1,"#0e1c2d");
  c.fillStyle=grad;c.fillRect(0,0,width,height);
  c.save();c.translate(base[0],base[1]);c.scale(w/1000,w/1000);
  const river=new Path2D("M-1600 120C-630 -200 -540 340 -230 205 S30 310 380 170 S560 -520 1050 -290 S1410 50 2280 -130");
  c.strokeStyle="#1c3b52";c.lineWidth=21;c.stroke(river);
  c.strokeStyle="#21435c";c.lineWidth=15;c.stroke(river);
  for(const [u,v] of [[-509,-434],[495,289],[-1000,60],[1103,-530]]){
    c.save();c.translate(u,v);
    const contour=new Path2D("M-206 156C-136 152 -125 190 -75 186S-3 149 48 142 Q164 134 173 76T232 -42T197 -180C140 -242 66 -188 2 -200S-44 -213 -140 -183S-174 -118 -238 -66S-290 94 -206 156Z");
    c.fillStyle="#173341";c.fill(contour);
    c.strokeStyle="#294957";c.lineWidth=1;
    for(let i=0;i<13;i++){c.stroke(contour);c.scale(.936,.94);}
    c.restore();
  }
  c.lineCap="round";
  for(const road of [
    [[-1280,186],[-479,-73],[-306,-234],[-236,-234],[29,-365],[160,-485],[1073,-664]],
    [[-950,-67],[-439,54],[-147,135],[25,139],[150,88],[478,2],[1259,35]],
    [[-348,623],[-240,89],[-360,-1],[-320,-395]],
    [[-197,-226],[83,-231],[197,-180],[340,-153],[422,-430]],
    [[-730,-624],[-325,-372],[-236,-350],[-180,-217],[-144,-150]],
    [[-1679,-271],[-1154,-204],[-603,-305],[-377,-418],[-348,-1100]]
  ])stroke(c,"#2b3c4c",2,road);
  for(const [x,y] of [[-441,8],[197,-272],[-190,96],[330,-392]]){
    c.save();c.translate(x,y);c.rotate(.22);
    for(let i=0;i<26;i++){
      const a=i*41%7,b=Math.floor(i/7);
      if((a+b)%4===0)continue;
      c.fillStyle=i%3===0?"#263c4a":"#263945";c.fillRect(a*14,b*14,8+i%4,7+i%5);
    }
    c.restore();
  }
  c.restore();
  const gap=clamp(w/17,32,75);
  for(let x=base[0]%gap;x<=width;x+=gap)stroke(c,"#aecfee0d",.85,[[x,0],[x,height]]);
  for(let y=base[1]%gap;y<=height;y+=gap)stroke(c,"#aecfee0d",.85,[[0,y],[width,y]]);
}
// Size the two positions from the same paint geometry used below.
// Maintain a visible gap between the nose and the first solid stripe.
export function pavementMetrics(frame,k,compact=false){
  const height=clamp(35*k,13,70);
  const scale=(compact?.84:1.1)*1.22*.75*clamp(k*.63,1,1.87);
  const step=clamp(2.8*k,1.5,4.5),mark=height*.53+7*k+6;
  const stop=mark+step*2+scale*17+5;
  const rail=Math.max(stop+scale*15,(frame.center-frame.lane)*k);
  return {height,step,mark,stop,rail,scale};
}
// At a distance the detailed taxi diagram would be bigger than the
// traffic pattern. Use the strip, thresholds and parallel taxiway as
// landmarks, preserving the relative positions of the airborne tracks.
function overview(c,f,project,k,metrics){
  const [x,y]=project(point(0,f.center));
  const end=f.end*k+5,edge=f.hold.u*k,lane=y-metrics.rail;
  const h=clamp(37*k,8,13),r=h*.32;
  c.save();
  box(c,x-end-6,lane-7,2*end+12,metrics.rail+h+7,8,"#142e35");
  stroke(c,"#627682",3,[[x-edge,y],[x-edge,lane],[x+edge,lane],[x+edge,y]]);
  stroke(c,"#627682",2.5,[[x+f.exit.u*k,y],[x+f.exit.u*k,lane]]);
  box(c,x-end,y-h*.5,2*end,h,1,"#52667c","#abbfce");
  for(const side of [-1,1]){
    for(let n=0;n<3;n++){
      const a=x+side*(end-2-n*2);
      stroke(c,"#d7e3ee",1,[[a,y-r],[a,y+r]]);
    }
  }
  stroke(c,"#e4effa",1.3,[[x-end+10,y],[x+end-10,y]],[4,4]);
  c.restore();
  return [{x:x-end-4,y:lane-5,w:2*end+8,h:metrics.rail+h+6}];
}
function airfield(c,w,project,k,setup,metrics){
  if(metrics.simple)return overview(c,w.frame,project,k,metrics);
  const f=w.frame,tower=!!w.field.tower;
  // Extend the painted thresholds past the centerline turn points.
  // Aircraft and markings must remain distinct at overview scale.
  const pad=clamp(k*36,10,76);
  const [x,y]=project(point(-f.end-pad/k,f.center)),len=f.end*2*k+2*pad;
  const lane=-metrics.rail;
  const h=metrics.height,stripe=clamp(16*k,5,49);
  const sign=clamp(k*13,9,14),heading=w.field.rw;
  const reciprocal=String((Number(heading)+17)%36+1).padStart(2,"0");
  const at=u=>(u+f.end)*k+pad;
  const joins=tower?[-225,f.exit.u,5,120,f.hold.u]:[-185,f.exit.u,85,f.hold.u];
  const reserved=[];
  const a=at(joins[0]),b=at(f.hold.u),apron=at(f.ramp.u);
  const ramp=lane-Math.max(20,(f.lane-f.ramp.v)*k);
  c.save();c.translate(x,y);
  c.lineCap="butt";c.lineJoin="round";
  c.save();
  box(c,-16,ramp-19*k,len+32,h/2-ramp+33*k,17,"#152d36");
  c.clip();
  const spacing=clamp(k*11,10,32);
  for(let j=0;j<Math.ceil((h/2-ramp+48*k)/spacing)+6;j++){
    const y=ramp-50*k+j*spacing;
    stroke(c,"#1b3540",1.2,[[-40,y+96],[len+40,y-102]]);
  }
  c.restore();
  for(const [tone,weight] of [["#465866",stripe],["#eab665",clamp(k*1.5,.8,2)]]){
    const rad=Math.abs(lane)*.32;
    stroke(c,tone,weight,[[a,0],[a,lane+rad],[a,lane,a+rad,lane],[b-rad,lane],[b,lane,b,lane+rad],[b,0]]);
    for(const u of joins.slice(1,-1))stroke(c,tone,weight,[[at(u),0],[at(u),lane]]);
    stroke(c,tone,weight,[[apron,ramp],[apron,lane]]);
    stroke(c,tone,weight,f.rampIn.map(p=>[at(p.u),lane+(p.v-f.lane)*k]));
  }
  box(c,apron-40*k,ramp-18*k,91*k,34*k,3,"#3f5361");
  for(let n=-2;n<3;n++){
    const lx=apron+n*17*k;
    box(c,lx-6*k,ramp-14*k,13*k,17*k,1,"#263948");
    box(c,lx-7*k,ramp-16*k,13*k,9*k,1,"#758ca2");
    box(c,lx-7*k,ramp-8*k,13*k,7*k,1,"#52687e");
  }
  // Approaching from the parallel taxiway, encounter the two continuous
  // yellow stripes first. Leave a gap between each dashed pair.
  for(const u of joins){
    const yy=-metrics.mark,step=metrics.step,dx=Math.max(5,stripe*.52);
    if(k>1.6){
      const pt=at(u),rise=lane+Math.abs(lane)*.33;
      for(const sign of [-1,1]){
        if(rise<yy-3*step)stroke(c,"#ffd76d",1.5,[[pt+sign*4,rise],[pt+sign*4,yy-3*step]],[7,4]);
        for(let y=rise;y<yy-7;y+=clamp(k*19,25,50)){
          circle(c,pt+sign*(dx+3),y,4,"",0,"#72c4fc22");
          circle(c,pt+sign*(dx+3),y,1.6,"",0,"#88ccf8");
        }
      }
    }
    c.fillStyle="#293640";c.fillRect(at(u)-dx,yy-step*2.2,dx*2,step*4.4);
    for(let j=0;j<4;j++)stroke(c,"#ffdb74",step*.61,[[at(u)-dx,yy+step*(j-1.5)],[at(u)+dx,yy+step*(j-1.5)]],j<2?[]:[dx*.43,dx*.25]);
  }
  box(c,-2,-h*.53,len+4,h*1.06,.8,"#182636");
  c.fillStyle="#536578";c.fillRect(0,-h*.47,len,h*.94);
  if(k>1.3){
    const slab=clamp(k*19,29,64);
    for(let x=slab;x<len;x+=slab)stroke(c,"#45576b",1,[[x,-h*.46],[x,h*.46]]);
  }
  for(const dy of [-1,1]){
    stroke(c,"#b8cadb",1,[[0,dy*h*.427],[len,dy*h*.427]]);
    const lights=Math.max(17,Math.round(len/38));
    for(let i=0;i<lights;i++){
      const xx=(i+.5)*len/lights,yy=h*dy*.54;
      if(dy===-1&&joins.some(u=>Math.abs(at(u)-xx)<stripe*.7))continue;
      if(k>1.5)circle(c,xx,yy,3.1,"",0,"#bbe5ff20");
      circle(c,xx,yy,k>1.5?1.4:.85,"",0,"#c5e1ef");
    }
  }
  const edge=h*1.55;
  stroke(c,"#e4eef6",Math.max(1.15,h*.068),[[edge,0],[len-edge,0]],[h*.57,h*.49]);
  function end(n,other){
    c.save();
    if(other){c.translate(len,0);c.rotate(Math.PI);}
    for(let i=0;i<6;i++)stroke(c,"#d5e1ed",h*.073,[[h*.12,h*(-.33+.132*i)],[h*.56,h*(-.33+.132*i)]]);
    for(const d of [-1,1])stroke(c,"#d6e5ef",h*.115,[[h*3.42,d*h*.26],[h*3.95,d*h*.26]]);
    c.translate(h*1.02,0);c.rotate(Math.PI*.5);type(c,n,0,0,"#fff",h*.53,"center",700);
    c.restore();
  }
  end(reciprocal,false);end(heading,true);
  // Lead-on paint is a taxiway centerline. Its bend stops well
  // before the runway centerline dashes continue down the runway.
  if(k>.95){
    const rad=clamp(k*9,8,31);
    for(const u of [f.hold.u,f.exit.u]){
      const pt=at(u),side=u===f.hold.u?-1:1;
      const lead=[[pt,-h*.53],[pt,-rad],[pt,0,pt+side*rad,0],[pt+side*(rad+9),0]];
      stroke(c,"#273747",clamp(k*2.2,2.8,6.2),lead);
      stroke(c,"#efd17a",clamp(k*1.12,1.3,3.15),lead);
    }
  }
  if(k>1.85&&!setup){
    const xx=b+stripe*.5+11,yy=-metrics.mark;
    box(c,xx-1,yy-13,65,26,2,"#070f18","#070f18");
    box(c,xx,yy-11,22,22,1,"#101822","#fddd6c");
    type(c,tower?"M":"A4",xx+11,yy+1,"#ffd660",tower?14:13);
    box(c,xx+24,yy-11,37,22,1,"#b63342");
    type(c,heading,xx+42,yy+1,"white",15);
    reserved.push({x:x+xx-3,y:y+yy-15,w:68,h:30});
  }
  if(k>.72 && !setup){
    for(const [u,code] of [[f.hold.u-30,tower?"M":"A4"],[f.exit.u-24,tower?"F":"A2"],[f.exit.u+61,tower?"B":"A"]]){
      if(k>1.85&&u===f.hold.u-30)continue;
      const yy=code.length===1&&"BA".includes(code)?lane-2*sign:lane*.53;
      box(c,at(u)-sign,yy-sign*.76,sign*2,sign*1.55,3,"#111e28","#e8b457");
      type(c,code,at(u),yy+1,"#ffc36b",sign);
      reserved.push({x:x+at(u)-sign-1,y:y+yy-sign*.76-1,w:sign*2+2,h:sign*1.55+2});
    }
  }
  c.restore();
  return [...reserved,{x:x-4,y:y-h*.55,w:len+8,h:h*1.1},{x:x+at(joins[0])-9,y:y+lane-stripe*.5,w:b-at(joins[0])+18,h:-lane+stripe*.5}];
}
function icon(c,x,y,a,k,color,hot,clock){
  c.save();c.translate(x,y);
  if(hot){
    circle(c,0,0,k*24,color+"ab",1.6,color+"1f");
    circle(c,0,0,k*(24+((clock%1)*15)),color+Math.floor(135-125*(clock%1)).toString(16).padStart(2,"0"),1.2);
  }
  c.scale(k,k);c.rotate((a.hdg-a.w.frame.angle)*Math.PI/180);
  c.strokeStyle="#07111d";c.lineWidth=2.8;c.lineJoin="round";
  c.shadowOffsetY=2;c.shadowBlur=3;c.shadowColor=ink;
  c.stroke(outline);c.fillStyle=color;c.fill(outline);
  c.shadowOffsetY=0;
  c.shadowBlur=0;
  stroke(c,"#f9fcff93",.8,[[-13,-3],[-2,-5],[2,-5],[13,-3]]);
  stroke(c,"#0c294057",.65,[[-13,-.7],[-3,-1.7]]);
  stroke(c,"#0c294057",.65,[[13,-.7],[3,-1.7]]);
  c.shadowBlur=0;c.shadowColor="transparent";c.fillStyle="#173043";
  c.fillRect(-1.65,-8,3.3,3.7);c.fillRect(-1.25,.8,2.5,2.2);
  c.restore();
}

// Use the frame edges as a traffic strip. The middle remains clear
// even with all six aircraft in view on a phone. Keep the button order
// stable while the bearing to each moving airplane changes.
export function trafficButtons(w,tags,width,height){
  if(!tags.length||!width||!height)return;
  const gap=6,wide=width>=600;
  const rows=tags.length*(wide?140:115)+gap<=width?1:2;
  const perRow=Math.ceil(tags.length/rows);
  const active=w.air.active;
  for(let i=0;i<tags.length;i++){
    const tag=tags[i],{button,id,inspecting}=tag;
    const n=i<perRow?perRow:tags.length-perRow;
    const span=Math.min(inspecting?230:144,Math.floor((width-gap*(n+1))/n));
    const left=Math.round((width-n*(span+gap)+gap)*.5+(i%perRow)*(span+gap));
    const top=i<perRow?gap:height-36-gap;
    const name=inspecting?tag.label+" · Back to me":span<128?tag.label.split(" ").at(-1):tag.label;
    const angle=inspecting?180:Math.round(Math.atan2(tag.py-top-18,tag.px-left-16)*180/Math.PI);
    const plane=w.planes.get(id);
    const detail=plane?phaseLabels[plane.phase]+" · "+feet(plane.p):"";
    const label=inspecting?"Return to my aircraft":"View "+tag.label+" · "+detail;
    const onAir=active?.who?.id===id||active?.target===id;
    if(tag.detail.hidden===false)tag.detail.hidden=true;
    if(tag.name.textContent!==name)tag.name.textContent=name;
    if(button.title!==label){
      button.title=label;
      button.setAttribute("aria-label",label);
    }
    if(tag.hot!==onAir)button.classList.toggle("fq-speaking",onAir);
    if(tag.width!==span||!button.style.width)button.style.width=span+"px";
    if(tag.angle!==angle)button.style.setProperty("--bearing",angle+"deg");
    if(tag.left!==left||tag.top!==top)button.style.transform=`translate(${left}px,${top}px)`;
    Object.assign(tag,{left,top,width:span,angle,hot:onAir});
  }
}

export function movingMap(canvas,w,{setup=false,coaching=()=>false}={}){
  const c=canvas.getContext("2d",{alpha:false});
  let lastDraw=-100,view=null,cached,coords=[],lastCurrent=null;
  const f=w.frame;
  let focus=null;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function draw(force=false){
    if(!force&&w.now-lastDraw<1/(reduced?8:25))return;
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width || !height)return;
    const delta=clamp(w.now-lastDraw,0,.08);
    lastDraw=w.now;
    const px=Math.min(2.5,window.devicePixelRatio||1);
    const compact=width<520;
    const selected=w.planes.get(focus);
    const p=w.own.p;
    const ground=p.ft<1&&["hold","entering","lined","taxi","ramp","mike","foxtrot","clear","parking"].includes(w.own.phase);
    // Keep the student and runway visible together. Do not zoom away
    // from the runway just because an overflight enters the frequency.
    const points=[p,point(-f.end-34,f.center),point(f.end+34,f.center),point(f.ramp.u,f.ramp.v)];
    const preview=coaching()&&["crossing","teardrop","outside","approaching","entry","straightIn"].includes(w.own.phase);
    const ahead=[];
    if(preview&&w.own.track){
      const {path,seconds}=w.own.track;
      const t=clamp(w.own.age/seconds,0,1);
      for(let i=1;i<=45;i++)ahead.push(path.at(path.length*(t+(1-t)*i/45)));
      points.push(...ahead);
    }
    if(!ground||w.ahead||setup)points.push(point(f.end+65,f.down),point(f.baseUp,f.center));
    if(w.ahead)points.push(w.ahead.p);
    if(selected)points.push(selected.p);
    const us=points.map(p=>p.u),vs=points.map(p=>p.v);
    const left=Math.min(...us),right=Math.max(...us),top=Math.min(...vs),bottom=Math.max(...vs);
    let k=Math.min((width-(compact?62:133))/(right-left),(height-(compact?82:139))/(bottom-top),2);
    k=clamp(k,.06,1.85);
    // Zoom toward the hold line only when the rest of the runway is
    // clear. Keep an arrival, an occupied runway or selected traffic in
    // the overview. A parked aircraft on the ramp needn't shrink the map.
    const close=!setup&&!selected&&!w.ahead&&(!w.runway||w.runway==="own")&&
      ["hold","entering","lined","mike","clear"].includes(w.own.phase);
    const z=Math.min(3.55,width/225,height/138);
    const tgt=close&&z>k?
      {u:w.own.phase==="clear"?f.exit.u+23:f.hold.u-42,v:f.center-Math.max(26,34/z),k:z}:
      {u:(right+left)/2,v:(bottom+top)/2,k};
    const measures=k=>{
      const g=pavementMetrics(f,k,compact);
      if(!ground&&p.ft>80&&k<.34){
        const t=clamp((k-.215)/.125,0,1);
        g.rail=t*g.rail+(1-t)*Math.max(14,(f.center-f.lane)*k);
        g.stop=t*g.stop+(1-t)*Math.max(8,(f.center-f.hold.v)*k);
        g.simple=k<.34;
        g.widen=t;
      }
      return g;
    };
    if(!close&&f.down<f.center&&p.ft>100){
      const g=measures(k);
      const diff=g.rail+28*(g.widen??1)-Math.abs(f.center-f.down)*k;
      if(diff>0)tgt.v-=Math.min(diff*.65,Math.max(0,height*.5-24-Math.abs(f.center-tgt.v)*k))/k;
    }
    if(!view||force||reduced)view=tgt;
    else for(const key of ["u","v","k"])view[key]+=(tgt[key]-view[key])*Math.min(1,delta*(view.k>k?4:2.3));
    k=view.k;
    // Exaggerate lateral pavement separation at overview scale. This
    // keeps the nose clear of the bars even on a 320 px screen. Preserve
    // the true pose for the outside view, and interpolate while rolling.
    const metrics=measures(k);
    const project=p=>{
      let dv=(p.v-f.center)*k;
      if(p.ft<1&&p.v<f.center-.05){
        const {rail,stop}=metrics;
        if(p.v<=f.lane)dv=-rail-(f.lane-p.v)/(f.lane-f.ramp.v)*Math.max(20,(f.lane-f.ramp.v)*k);
        else if(p.v<=f.hold.v)dv=-rail+(rail-stop)*(p.v-f.lane)/(f.hold.v-f.lane);
        else dv=-stop*(p.v-f.center)/(f.hold.v-f.center);
      }else if(f.down<f.center&&p.ft>1){
        const extra=metrics.rail+28*(metrics.widen??1)-(f.center-f.down)*k;
        if(extra>0)dv-=extra*clamp((f.center-p.v)/(f.center-f.down),0,1)*clamp(p.ft/140,0,1);
      }
      return [width*.5+(p.u-view.u)*k,height*.5+(f.center-view.v)*k+dv];
    };
    // A camera easing out from a close-up still has to keep the pilot
    // in frame. Enforce the margin after projecting the enlarged apron.
    const [px0,py0]=project(p);
    const pad=compact?23:32;
    const leftPad=!setup&&py0<(compact?64:84)?(compact?86:120):pad;
    view.u+=(px0-clamp(px0,leftPad,width-pad))/k;
    view.v+=(py0-clamp(py0,pad,height-pad))/k;
    if(canvas.width!==Math.round(width*px)||canvas.height!==Math.round(height*px)){
      canvas.width=Math.round(width*px);canvas.height=Math.round(height*px);cached=null;
    }
    c.setTransform(px,0,0,px,0,0);
    if(!cached||cached.width!==width||cached.height!==height){
      const layer=document.createElement("canvas");layer.width=canvas.width;layer.height=canvas.height;
      const g=layer.getContext("2d");
      g.scale(px,px);
      terrain(g,width,height,[width*.45,height*.56],Math.max(width,height*1.32));
      cached={width,height,layer};
    }
    c.drawImage(cached.layer,0,0,width,height);
    const reserved=airfield(c,w,project,k,setup,metrics);
    if(ahead.length){
      c.save();
      c.beginPath();c.rect(0,0,width,height);c.clip();
      stroke(c,"#95deff96",1.8,[project(p),...ahead.map(project)],[6,5]);
      c.restore();
    }
    if(!setup)reserved.push({x:0,y:0,w:compact?72:94,h:compact?46:59});
    const size=compact?10.5:12.5;
    // The orientation cue remains fixed when the camera zooms out.
    const cx=width-26,cy=26;
    if(!compact){
      c.save();c.translate(cx,cy);c.rotate(-f.angle*Math.PI/180);
      circle(c,0,0,16,"#425c70",1,"#0c1923a0");
      c.fillStyle="#b5d1e4";c.fill(new Path2D("M0 -12L4 6 0 3 -4 6Z"));
      c.restore();
      type(c,"N",cx-22*f.sin,cy-21*f.cos,"#a4c0d3",10);
      reserved.push({x:width-68,y:0,w:68,h:54});
    }
    const hot=w.air.active,tx=w.air.keyed;
    const planeList=[w.own,...w.planes.values()].map(a=>{
      const [x,y]=project(a.p);
      const own=a===w.own,active=own?tx:hot?.who?.id===a.id,called=hot?.target===a.id;
      const k=(compact?.84:1.1)*(own?1.22:.86)*(a.p.ft<1?.75*clamp(view.k*.63,1,1.87):1)*
        (metrics.simple?(own?.94:a.p.ft<1?.68:.87):1);
      const tone=own?gold:active?mint:sky;
      const tag=own?"YOU":a.actor.call;
      const off=x<9||y<9||x>width-9||y>height-9;
      return {a,x,y,k,off,tag,own,tone,active,called,priority:own?9:active?8:a===selected?7:called?6:a===w.ahead?5:a.id===w.runway?4:2};
    }).sort((a,b)=>b.priority-a.priority);
    coords=planeList;
    for(const i of planeList){
      if(i.off)continue;
      const {a,x,y,k,tone}=i,r=16*k;
      reserved.push({x:x-r,y:y-r,w:2*r,h:2*r});
      if(a.trail.length>1){
        c.lineCap="round";
        const dots=a.trail.map(project);
        stroke(c,tone+"68",i.own?2.2:1.65,[...dots,[x,y]],[3,5]);
      }else if(setup&&a.p.ft){
        const hdg=(a.hdg-f.angle)*Math.PI/180;
        stroke(c,tone+"7e",2,[[x-Math.sin(hdg)*76,y+Math.cos(hdg)*76],[x,y]],[3,6]);
      }
    }
    for(const i of planeList){
      if(i.off){
        if(i.active||i.called){
          const x=clamp(i.x,12,width-12),y=clamp(i.y,12,height-12);
          c.save();c.translate(x,y);c.rotate(Math.atan2(i.y-y,i.x-x));
          c.fillStyle=i.tone;c.fill(new Path2D("M7 0L-5 -5 -3 0 -5 5Z"));c.restore();
        }
        continue;
      }
      const {a,x,y,tag,tone,k,active,called,own}=i;
      const name=own?"YOU":tag;
      const info=own&&setup&&!a.p.ft?phaseLabels[a.phase]:own&&a.phase==="lined"?"STOPPED":feet(a.p);
      const title=name+"  "+info;
      c.font=mono(size);
      const tw=Math.ceil(c.measureText(title).width)+16,th=size+13;
      const span=22*k;
      const candidates=[
        [x-tw*.5,y-span-th],[x-tw*.5,y+span],
        [x+span,y-th*.5],[x-span-tw,y-th*.5],
        [x+span,y-th-span*.74],[x-span-tw,y-span*.74-th],
        [x+span,y+span*.74],[x-span-tw,y+span*.74],
        [x-tw*.5,y-th-span-26],[x-tw*.5,y+span+26],
        [x+span,y-th-span-20],[x-span-tw,y-th-span-20],
        [x+span,y+span+20],[x-span-tw,y+span+20],
        [x+span*2,y-span-th],[x-span*2-tw,y-span-th],
        [x+span,y+span+58],[x-span-tw,y+span+58],
        [x+span,5],[x-span-tw,5],[x+span,height-th-5],[x-span-tw,height-th-5]
      ];
      let found=false;
      for(const [tx,ty] of candidates){
        const r={x:clamp(tx,5,width-tw-5),y:ty,w:tw,h:th};
        if(ty<5||ty+th>height-5||reserved.some(v=>overlaps(r,v,3)))continue;
        const lx=clamp(x,r.x+3,r.x+tw-3),ly=clamp(y,ty+2,ty+th-2);
        if(Math.hypot(lx-x,ly-y)>23)stroke(c,tone+"95",1.1,[[x,y],[lx,ly]]);
        box(c,r.x,ty,tw,th,5,own?"#2b251ddd":"#081725e8",tone+(active||called?"e9":"65"));
        type(c,title,r.x+tw*.5,ty+th*.5+.5,tone,size);
        reserved.push(r);
        found=true;
        break;
      }
      i.named=found;
    }
    for(const i of [...planeList].reverse())if(!i.off){
      if(i.called)circle(c,i.x,i.y,i.k*22,i.tone+"c0",1.4);
      icon(c,i.x,i.y,i.a,i.k,i.tone,i.active,reduced?.3:w.now);
    }
    const current=w.own.phase+"-"+w.planes.size;
    if(current!==lastCurrent){
      lastCurrent=current;
      canvas.setAttribute("aria-label","Runway "+w.field.rw+". You are "+phaseLabels[w.own.phase].toLowerCase()+". "+w.planes.size+" other aircraft in the simulation.");
    }
  }
  function select(id){focus=id&&id!==focus?id:null;draw(true);}
  const resize=new ResizeObserver(()=>draw(true));
  resize.observe(canvas);
  draw(true);
  return {draw,select,at(x,y){return coords.find(p=>Math.hypot(x-p.x,y-p.y)<26)?.a;},
    destroy(){resize.disconnect();cached=null;}};
}
