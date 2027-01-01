import {dot,clamp} from "./aerodrome.js?v=d0f191212a";
import {toScreen,toWorld,aspect} from "./map-camera.js?v=d0f191212a";
import {cross,crossesInk} from "./map-contacts.js?v=d0f191212a";

const dark="#071724",cyan="#69defe",yellow="#ffc465",stop="#ff967e";
const far=(p,x,y)=>Math.hypot(p.x-x,p.y-y);
const marker=(c,x,y,color,kind,r=5)=>{
  if(kind==="hold"){
    c.beginPath();c.roundRect(x-r-1.4,y-r,r*2+2.8,r*2,2.7);
    c.fillStyle=dark;c.fill();c.strokeStyle=color;c.lineWidth=1.5;c.stroke();
    c.beginPath();
    for(const d of [-1.6,1.6]){c.moveTo(x-3,y+d);c.lineTo(x+3,y+d);}
    c.lineWidth=1.25;c.stroke();
  }else if(kind==="runway"){
    c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle=dark;c.strokeStyle=color;
    c.fillRect(-r+1,-r+1,2*r-2,2*r-2);c.lineWidth=1.4;c.strokeRect(-r+1,-r+1,2*r-2,2*r-2);c.restore();
  }else{
    dot(c,x,y,r,dark,color,1.45);
    if(kind==="bay"||kind==="ramp")dot(c,x,y,1.9,color);
  }
};
function label(c,s,x,y,W,H,color){
  c.font="600 12px 'IBM Plex Mono',monospace";
  const width=Math.min(W-8,c.measureText(s).width+18),h=25,py=y>43?y-40:y+15;
  const left=clamp(x-width/2,4,W-width-4),top=clamp(py,4,H-h-5);
  c.fillStyle=dark;c.strokeStyle=color;c.lineWidth=1;
  c.beginPath();c.roundRect(left,top,width,h,5);c.fill();c.stroke();
  c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;
  c.fillText(s,left+width/2,top+h/2+.4,width-12);
}
function drawPath(c,path,color,moving){
  if(path.length<2)return;
  c.beginPath();c.moveTo(...path[0]);
  for(let i=1;i<path.length;i++)c.lineTo(...path[i]);
  c.lineWidth=5.5;c.strokeStyle="#061521d8";c.lineCap="round";c.lineJoin="round";c.stroke();
  c.setLineDash(moving?[4,5]:[8,5]);c.lineWidth=2.7;
  c.strokeStyle=color;c.stroke();c.setLineDash([]);
}
const colors={hold:yellow,join:cyan,runway:stop,ramp:"#b1ebff",bay:"#9af1ce",spot:cyan};

// The same named pins drive mouse tips, touch labels and the Taxi points
// list. Show local geography, never choose a destination from a clearance.
const touchScreen=typeof matchMedia==="function"&&matchMedia("(any-pointer: coarse), (hover: none)");
// Search short leaders first. On a crossing the hold markings can take
// up all four sides, so slide along the diagonal before moving farther.
const placements=[16,26,40,56,76].flatMap(d=>{
  const t=.68*d;
  const ways=[[0,-d],[0,d],[-d,0],[d,0],[-t,-t],[t,-t],[-t,t],[t,t]];
  if(d>=40)for(const i of [-1,1])for(const j of [-1,1])ways.push([i*d*.38,j*d*.87],[i*d*.87,j*d*.38]);
  return ways;
});
function namePins(c,dots,W,H,k,ink,previous){
  if(k<1.85||!dots.length||W<115||H<90)return [];
  const boxes=ink.slice(),result=[],limit=Math.min(9,Math.max(2,Math.floor(W*H/26000)));
  const last=new Map(previous.map(t=>[t.q.pin,t.side]));
  for(const {x,y} of dots)boxes.push({x:x-10,y:y-10,w:20,h:20});
  const blockers=boxes.filter(o=>!o.dash);
  const rank=q=>{
    const radial=Math.hypot(q.x/W-.5,q.y/H-.5);
    return radial+q.priority*.045-(radial<.12?.6:last.has(q.pin)?.19:0);
  };
  c.save();c.textBaseline="middle";c.textAlign="center";
  c.font="600 11.5px 'IBM Plex Mono',monospace";
  c.lineWidth=1;
  for(const q of dots.slice().sort((a,b)=>rank(a)-rank(b))){
    const {x,y,pin}=q;
    if(pin.kind==="runway"&&k<2.7)continue;
    const lines=pin.kind==="runway"?pin.name.split(/ (?=at )/):pin.name.split(" · ");
    const w=Math.ceil(Math.max(...lines.map(s=>c.measureText(s).width)))+16,h=lines.length*14+12;
    const sides=placements.map((_,i)=>i);
    if(last.has(pin))sides.unshift(...sides.splice(last.get(pin),1));
    for(const side of sides){
      const [a,b]=placements[side],dx=Math.sign(a)*w/2+a,dy=Math.sign(b)*h/2+b;
      const left=clamp(Math.round(x+dx-w/2),5,W-w-5),top=clamp(Math.round(y+dy-h/2),5,H-h-5);
      const rect={x:left,y:top,w,h};
      if(w>W-10||h>H-10||boxes.some(o=>cross(rect,o,3)))continue;
      const ex=clamp(x,left+5,left+w-5),ey=clamp(y,top+5,top+h-5);
      const len=Math.hypot(ex-x,ey-y);
      if(len>85||crossesInk(q,rect,blockers))continue;
      const color=colors[pin.kind];
      c.beginPath();c.moveTo(x+(ex-x)*7/len,y+(ey-y)*7/len);c.lineTo(ex,ey);
      c.strokeStyle=color;c.stroke();
      c.beginPath();c.roundRect(left+.5,top+.5,w-1,h-1,6);
      c.fillStyle="#071724f5";c.fill();c.strokeStyle=color+"99";c.stroke();
      c.fillStyle=color;
      lines.forEach((line,i)=>c.fillText(line,left+w/2,top+13.5+i*14));
      result.push({...rect,q,side,name:pin.name});
      // Reserve the leader as well as the text for subsequent labels.
      const line={x:Math.min(x,ex),y:Math.min(y,ey),w:Math.abs(ex-x),h:Math.abs(ey-y)};
      boxes.push(rect,line);
      blockers.push(rect,line);
      break;
    }
    if(result.length>=limit)break;
  }
  c.restore();
  return result;
}

export function maneuverLayer(flight,enabled,notify,inspect){
  const w=flight.world,g=w.pilot?.ground,sky=w.pilot?.sky;
  let dots=[],hover=null,captions=[];
  const on=()=>!!g&&!flight.monitoring&&enabled()&&!w.incursion&&!w.done;
  const captionAt=p=>captions.find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);
  const nearest=(p,touch)=>{
    const hit=captionAt(p);
    if(hit)return hit.q;
    const r=touch?24:14;
    let best=null,d=r;
    for(const q of dots){
      const gap=far(p,q.x,q.y);
      if(gap<=d){d=gap;best=q;}
    }
    return best;
  };
  function pick(cam,W,H,p,touch,wide=false){
    if(!on()||!cam)return false;
    const at=toWorld(cam,W,H,p.x,p.y);
    if(g.canPlot){
      // A tap on the overview magnifies the pavement. It must never
      // commit a taxi point the pilot could not see at this scale.
      if(wide){
        const stop=g.hint?.stop;
        if(stop&&Math.hypot(at.u-stop.u,(at.v-stop.v)*aspect)*cam.k<=(touch?19:12)){
          const target=g.map.tap(stop,4);
          if(target){g.pick(target,true);hover=null;notify();return true;}
        }
        const close=g.map.tap(at,Math.min(110,(touch?19:12)/cam.k));
        if(!close)return false;
        hover=null;inspect(close.p);return true;
      }
      const pin=nearest(p,touch)?.pin||g.map.tap(at,Math.max(4,(touch?15:9)/cam.k));
      if(!pin)return false;
      g.pick(pin,true);
    }else if(sky.available)sky.tap(at);
    else return false;
    hover=null;notify();return true;
  }
  function paint(c,cam,W,H,tools,wide=false){
    dots=[];
    if(!on())return;
    const at=p=>toScreen(cam,W,H,p);
    const {k}=cam;
    c.save();
    if(g.available){
      const cue=g.hint;
      if(cue){
        const pts=cue.points.map(at);
        c.save();c.lineCap="round";c.lineJoin="round";
        c.beginPath();c.moveTo(...pts[0]);
        for(const next of pts.slice(1))c.lineTo(...next);
        c.lineWidth=10;c.strokeStyle="#032c2bc9";c.stroke();
        c.lineWidth=6;c.strokeStyle="#77f2b7";c.stroke();
        dot(c,...pts.at(-1),11,"#0a312a","#77f2b7",2.5);
        c.restore();
      }
      let coords=g.preview?.path.points;
      const t=w.own.track;
      if(t&&g.motion)coords=[g.p,...t.path.points.filter(q=>q.d>t.distance).map(w.frame.toChart)];
      if(!coords&&g.paused?.points)coords=g.paused.points;
      if(coords)drawPath(c,coords.map(at),g.alert?stop:cyan,!!g.motion);
      const start=at(g.p),chosen=g.picks.at(-1);
      if(g.canPlot&&!wide){
        const opts=g.map.pins.map(pin=>{
          const [x,y]=at(pin.p);
          const priority=pin===chosen?0:({hold:1,ramp:2,bay:3,join:4,runway:5}[pin.kind]);
          return {pin,x,y,priority};
        }).filter(q=>q.x>5&&q.x<W-5&&q.y>5&&q.y<H-5).sort((a,b)=>a.priority-b.priority);
        for(const q of opts){
          const {pin,x,y}=q;
          if(pin.kind==="runway"&&k<1.35||k<.85&&pin.kind==="join")continue;
          if(dots.some(b=>far(b,x,y)<(k<1?14:12)))continue;
          if(far(q,...start)<16||tools.some(b=>x>=b.x-5&&x<=b.x+b.w+5&&y>=b.y-5&&y<=b.y+b.h+5))continue;
          dots.push(q);
          if(g.picks.includes(pin))continue;
          const clipped=k<.95&&pin.kind!=="hold";
          c.globalAlpha=hover===pin?1:(pin.kind==="join"?.83:1)*clamp((k-.64)/.35,0,1);
          marker(c,x,y,colors[pin.kind],pin.kind,clipped?2.7:pin.kind==="join"?3.55:pin.kind==="hold"?5.7:4.8);
          c.globalAlpha=1;
        }
      }
      const end=g.preview?.points.at(-1)||g.motion?.points.at(-1)||g.paused?.points.at(-1);
      for(const [i,q] of g.picks.entries()){
        if(q===chosen)continue;
        const [x,y]=at(q.p);
        dot(c,x,y,8.5,cyan,dark,1.6);c.fillStyle=dark;
        c.font="700 11px 'IBM Plex Mono',monospace";c.textAlign="center";c.textBaseline="middle";c.fillText(String(i+1),x,y+.5);
      }
      if(end){
        const [x,y]=at(end);
        dot(c,x,y,7.5,dark,g.alert?stop:cyan,2.3);
        dot(c,x,y,3,g.alert?stop:cyan);
      }
    }
    if(sky.selected){
      const pts=sky.preview?.points.map(at);
      if(pts?.length){
        drawPath(c,pts,cyan,false);
        dot(c,...pts.at(-1),7,dark,cyan,2);
      }
    }
    c.restore();
  }
  return {
    pick,paint,
    // A label has a generous touch halo. Leave the actual pavement
    // marker in that halo clickable without losing taps on the label.
    overPin(p,touch){
      if(!on()||!g.canPlot)return false;
      const q=nearest(p,touch);
      return q&&(far(p,q.x,q.y)<=(touch?10:6)||!!captionAt(p));
    },
    hover(pos,touch=false){
      const prev=hover;
      hover=pos&&on()&&g.canPlot?nearest(pos,touch)?.pin:null;
      if(hover!==prev)notify();
      return hover;
    },
    paintLabel(c,W,H,k,ink){
      const q=hover&&dots.find(o=>o.pin===hover);
      captions=!q&&touchScreen.matches&&on()?namePins(c,dots,W,H,k,ink,captions):[];
      if(!q||!on())return;
      c.save();label(c,q.pin.name,q.x,q.y,W,H,colors[q.pin.kind]);c.restore();
    },
    frame(points,W,H,tools=[]){
      if(!points?.length)return;
      const bounds=coord=>[Math.min(...points.map(p=>p[coord])),Math.max(...points.map(p=>p[coord]))];
      const [x,X]=bounds("u"),[y,Y]=bounds("v");
      const scale=Math.max(.08,Math.min(4.15,(W-72)/Math.max(80,X-x),
        (H-Math.min(76,H*.48))/(aspect*Math.max(63,Y-y))));
      const mid={u:(x+X)/2,v:(y+Y)/2};
      // The view switch and zoom controls cover different corners in
      // landscape. Fit on demand, scoring actual waypoints, not a fixed
      // margin that can hide the starting ramp or the last hold point.
      let best,cost=Infinity;
      for(const ratio of [1,.92,.8,.68,.54]){
        const k=scale*ratio;
        const dx=Math.max(0,(W-(X-x)*k)/2-19);
        const dy=Math.max(0,(H-(Y-y)*k*aspect)/2-17);
        for(const sx of [0, .5,-.5,1,-1])for(const sy of [0,.5,-.5,1,-1]){
          const candidate={k,u:mid.u+sx*dx/k,v:mid.v+sy*dy/k/aspect};
          let score=(1-ratio)*1.5+(Math.abs(sx*dx)+Math.abs(sy*dy))*.002;
          if(score>=cost)continue;
          for(const [i,p] of points.entries()){
            const [a,b]=toScreen(candidate,W,H,p),r=i===0?17:12;
            if(tools.some(o=>a>=o.x-r&&a<=o.x+o.w+r&&b>=o.y-r&&b<=o.y+o.h+r)){
              score+=i===0||i===points.length-1?15:1;
            }
          }
          if(score<cost){best=candidate;cost=score;}
        }
      }
      return best;
    }
  };
}
