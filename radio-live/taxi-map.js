// The route a pilot draws lives in the fixed, overhead chart. Neither the
// assigned taxi route nor a controller's knowledge is used in pathfinding.
import {metroLanes,north,runwayHolds,libertyLinks,libertyStrips} from "./fields.js?v=90d7710226";
import {coordinates,groundStands} from "./pavement.js?v=90d7710226";
import {taxiName} from "./runways.js?v=90d7710226";
import {runwayAxes} from "./ground-routes.js?v=90d7710226";
import {curve,point} from "../radio/js/frequency-motion.js?v=90d7710226";

export const dist=(a,b)=>Math.hypot(b.u-a.u,b.v-a.v);
export function projectLeg(p,a,b){
  const x=b.u-a.u,y=b.v-a.v;
  const t=Math.min(1,Math.max(0,((p.u-a.u)*x+(p.v-a.v)*y)/(x*x+y*y||1)));
  const q=point(a.u+t*x,a.v+t*y);
  return {p:q,gap:dist(p,q),t};
}
export function along(path,p,at=0,limit=Infinity){
  let best={gap:Infinity,s:0};
  const list=path.points;
  for(let i=1;i<list.length;i++){
    const a=list[i-1],b=list[i];
    if(b.d<at||a.d>limit)continue;
    const hit=projectLeg(p,a,b);
    if(hit.gap<best.gap)best={...hit,s:a.d+(b.d-a.d)*hit.t};
  }
  return best;
}
const key=p=>Math.round(p.u*1000)+"/"+Math.round(p.v*1000);
const clean=v=>Math.abs(v-Math.round(v))<.01?Math.round(v):Math.round(v*1000)/1000;
const compact=q=>point(clean(q.u),clean(q.v));
function layout(w){
  const {field,frame:f}=w,to=f.toChart;
  const roads=[],bars=[],stands=[],bays=[];
  const add=(id,x,y,X,Y)=>roads.push({id,a:point(x,y),b:point(X,Y),vertical:x===X});
  if(field.metro){
    for(const lane of metroLanes)add(...lane);
    const axes=runwayAxes(field.ops);
    for(const h of runwayHolds){
      const axis=h.strip.axis,at=h.strip.at;
      const rw=axes.find(x=>x.axis===axis&&x.value===at).id;
      bars.push({p:point(h.u,h.v),axis,side:h.side,at,rw,id:h.twy,
        center:h.strip.id,spacing:12});
    }
    stands.push({p:compact(north),name:"North ramp",id:"north"});
    for(const station of [...groundStands(),{id:"32L",ramp:coordinates["32L"][3],join:coordinates["32L"][4]}]){
      const [x,y]=station.ramp,[X,Y]=station.join;
      add("ramp",x,y,X,Y);
      stands.push({p:point(x,y),name:station.id==="32L"?"FBO":"Apron "+station.id,id:station.id});
    }
  }else{
    const tower=field.tower;
    const strips=tower?libertyStrips:[{lane:-56,center:0,via:"A",ids:["A1","A2","A3","A4"],ends:[field.id==="KSQT"?"12":"6",field.id==="KSQT"?"30":"24"],side:-1}];
    for(const strip of strips){
      const {lane,center,via,ids,side}=strip;
      const us=tower?libertyLinks:[-195,-35,85,195];
      add(via,us[0],lane,us.at(-1),lane);
      for(let i=0;i<us.length;i++){
        const id=ids[i],u=us[i];
        add(id,u,lane,u,center);
        const rw=strip.ends.includes(field.rw)?field.rw:field.parallel.rw;
        bars.push({p:point(u,center+side*(tower?22:20)),axis:"v",side,at:center,rw,id,spacing:12});
      }
      const ramps=tower?[-145,150]:[-75];
      for(const x of ramps){
        const y=lane+side*(tower?52:56);
        add("ramp",x,y,x,lane);
        stands.push({p:point(x,y),name:tower?"FBO":"Ramp",id:via+x});
      }
    }
  }
  const active=compact(to(f.ramp)),stand=stands.find(p=>dist(p.p,active)<1);
  if(stand)stand.active=true;
  else{
    const q=compact(to(f.turn));
    add("ramp",active.u,active.v,q.u,q.v);
    stands.push({p:active,name:field.tower?"FBO":"Ramp",id:"home",active:true});
  }
  const bay=f.bayPath.map(p=>compact(to(p)));
  bays.push({path:bay,id:field.ops.via,name:"Run-up"});
  if(!field.metro){
    // The second bay is a real turnout at the reciprocal end.
    const path=bay.map(p=>point(-p.u,p.v));
    bays.push({path,id:field.ops.via,name:"Run-up"});
  }
  return {roads,bars,stands,bays};
}
function lineName(lane){
  if(lane==="ramp")return "Ramp";
  return taxiName[lane]||lane;
}

// Split every centerline at its junctions, at the intended stopping
// positions either side of a runway and at both mouths of a run-up bay.
// The runway is crossed on one taxiway, never used as a routing shortcut.
export class TaxiMap{
  constructor(w){
    this.w=w;
    const {roads,bars,stands,bays}=layout(w);
    this.bars=bars;
    this.roads=roads;
    this.stands=stands;
    const nodes=this.nodes=new Map(),pins=this.pins=[];
    const node=p=>{
      const k=key(p);
      if(!nodes.has(k))nodes.set(k,{p:compact(p),id:k,links:[],ways:new Set()});
      return nodes.get(k);
    };
    const pin=(p,id,kind,name,code,extra={})=>{
      const item={p:compact(p),id,kind,name,code,...extra};
      pins.push(item);return item;
    };
    const link=(a,b,lane,path=[a.p,b.p],special=false)=>{
      if(a===b||a.links.some(q=>q.b===b&&q.lane===lane))return;
      const d=path.slice(1).reduce((s,q,i)=>s+dist(path[i],q),0);
      a.links.push({a,b,lane,path,d,special});
      b.links.push({a:b,b:a,lane,path:path.slice().reverse(),d,special});
      a.ways.add(lane);b.ways.add(lane);
    };
    for(const {a,b} of roads){node(a);node(b);}
    for(const a of roads.filter(r=>r.vertical))for(const b of roads.filter(r=>!r.vertical)){
      const p=point(a.a.u,b.a.v);
      if(projectLeg(p,a.a,a.b).gap<.001&&projectLeg(p,b.a,b.b).gap<.001)node(p);
    }
    for(const bar of bars){
      const {p,axis,side,at,rw,id,spacing}=bar;
      let stop=compact({...p,[axis]:p[axis]+side*spacing});
      for(const q of [w.frame.hold,w.frame.exit]){
        const actual=w.frame.toChart(q);
        if(dist(actual,stop)<4)stop=compact(actual);
      }
      const center=compact({...p,[axis]:at});
      const h=node(stop),mid=node(center);
      bar.stop=h.p;bar.mid=mid.p;
      bar.key=id+"-"+rw+"-"+side;
      pin(h.p,"hold-"+bar.key,"hold",lineName(id)+" · Hold short "+rw,id,{bar});
      if(!pins.some(p=>p.kind==="runway"&&key(p.p)===mid.id))
        pin(mid.p,"strip-"+mid.id,"runway","Runway "+rw+" at "+lineName(id),rw,{bar});
    }
    for(const {p,id,name,active} of stands){
      const n=node(p);
      pin(n.p,"ramp-"+id,"ramp",name,name,{active});
    }
    for(const {path,id,name} of bays){
      const [start,stop,end]=[node(path[0]),node(path[24]),node(path.at(-1))];
      link(start,stop,id,path.slice(0,25),true);
      link(stop,end,id,path.slice(24),true);
      pin(stop.p,"bay-"+stop.id,"bay",name,name);
    }
    for(const {a,b,id} of roads){
      const pts=[...nodes.values()].filter(q=>projectLeg(q.p,a,b).gap<.003)
        .sort((x,y)=>dist(a,x.p)-dist(a,y.p));
      for(let i=1;i<pts.length;i++)link(pts[i-1],pts[i],id);
    }
    this.edges=[];
    for(const n of nodes.values()){
      for(const edge of n.links)if(n.id<edge.b.id)this.edges.push(edge);
      const ids=[...n.ways].filter(id=>id!=="ramp");
      const junction=ids.length>=2||ids.length&&n.ways.has("ramp");
      if(!junction||pins.some(p=>dist(p.p,n.p)<1))continue;
      const names=ids.map(lineName);
      if(n.ways.has("ramp"))names.push("ramp");
      pin(n.p,"join-"+n.id,"join",names.join(" / "),ids.join("·"),{ids});
    }
    // Some aprons, such as Summit's west hangar, can only be reached
    // by using a runway as a taxiway. They are for visiting traffic.
    const seen=new Set(),todo=[node(compact(w.frame.toChart(w.frame.north||w.frame.ramp)))];
    while(todo.length){
      const a=todo.pop();
      if(seen.has(a))continue;
      seen.add(a);
      for(const e of a.links)todo.push(e.b);
    }
    this.pins=pins.filter(pin=>seen.has(nodes.get(key(pin.p))));
    this.edges=this.edges.filter(e=>seen.has(e.a));
    this.byId=new Map(this.pins.map(p=>[p.id,p]));
  }
  // A tap between markers may stop on the current pavement. Snap to
  // the safe side of a marking unless the user actually chose beyond it.
  tap(p,tolerance=8){
    let best=null;
    for(const e of this.edges){
      if(e.special)continue;
      const hit=projectLeg(p,e.a.p,e.b.p);
      if(hit.gap<=tolerance&&(!best||hit.gap<best.gap))best={...hit,e};
    }
    if(!best)return null;
    const q=best.p;
    for(const bar of this.bars){
      if(bar.id!==best.e.lane)continue;
      if(dist(bar.p,q)<6)return this.byId.get("hold-"+bar.key);
    }
    const close=this.pins.find(x=>dist(x.p,q)<6);
    return close||{id:"road-"+key(q),p:q,name:lineName(best.e.lane),code:best.e.lane,kind:"road"};
  }
  // Add temporary points by projecting onto a physical edge. This is
  // also used to resume after stopping halfway through a curved turn.
  connections(p){
    const direct=this.nodes.get(key(compact(p)));
    if(direct)return [{a:direct,b:direct,d:0,lane:"",path:[direct.p]}];
    let best=Infinity,edges=[];
    for(const e of this.edges){
      const path=e.path;
      for(let i=1;i<path.length;i++){
        const hit=projectLeg(p,path[i-1],path[i]);
        if(hit.gap>best+.01)continue;
        if(hit.gap<best-.01)edges=[];
        best=Math.min(best,hit.gap);
        edges.push({e,hit,i});
      }
    }
    if(best>11)return [];
    const list=[];
    for(const {e,hit,i} of edges)for(const rev of [false,true]){
      const end=rev?e.a:e.b,rest=rev?e.path.slice(0,i).reverse():e.path.slice(i);
      const path=[p,hit.p,...rest],d=path.slice(1).reduce((s,q,j)=>s+dist(path[j],q),0);
      list.push({a:null,b:end,d,lane:e.lane,path,special:e.special,edge:e});
    }
    return list;
  }
  // Shortest legal pavement path between two pilot-selected points.
  // A runway crossing carries a detour cost even when ATC has cleared
  // it. The pilot can always select the opposite side explicitly.
  between(start,finish){
    if(dist(start,finish)<.04)return [start];
    const origin=this.connections(start),target=this.connections(finish);
    const via=new Map(),cost=new Map(),open=new Set(),settled=new Set();
    let winner=null,total=Infinity;
    for(const a of origin)for(const b of target)if(a.edge&&a.edge===b.edge&&!a.special)
      return [start,finish];
    const relax=(step,previous,d)=>{
      if(d>=(cost.get(step.b)??Infinity)||settled.has(step.b))return;
      cost.set(step.b,d);via.set(step.b,{step,previous});open.add(step.b);
    };
    for(const s of origin)relax(s,null,s.d);
    while(open.size){
      let n=null,d=Infinity;
      for(const node of open)if(cost.get(node)<d){n=node;d=cost.get(node);}
      if(d>=total)break;
      open.delete(n);settled.add(n);
      for(const b of target)if(b.b===n&&d+b.d<total){total=d+b.d;winner={n,end:b};}
      for(const e of n.links){
        const crosses=this.bars.some(bar=>dist(e.b.p,bar.mid)<.1);
        const turn=via.get(n).step.lane&&via.get(n).step.lane!==e.lane;
        relax(e,n,d+e.d+(turn?3:0)+(crosses?68:0));
      }
    }
    if(!winner)return null;
    const path=winner.end.path.slice().reverse();
    for(let n=winner.n;n;){
      const {step,previous}=via.get(n);
      path.unshift(...step.path.slice(0,-1));n=previous;
    }
    return simplify(path);
  }
  // Choice order matters. Selecting Charlie before Kilo must not cut
  // across to Kilo via Delta just because it is closer to the runway.
  plan(start,picks){
    let p=start,track=[p];
    for(const pick of picks){
      const leg=this.between(p,pick.p);
      if(!leg)return null;
      track.push(...leg.slice(1));p=pick.p;
    }
    const last=picks.at(-1);
    let label=last?.name||"";
    if(last?.kind==="join"&&track.length>1){
      // On a single junction tap, stop short of the intersecting lane.
      // Chaining another point carries the aircraft through the turn.
      const path=simplify(track),a=path.at(-2),b=path.at(-1);
      if(a){
        const leg=dist(a,b),road=this.roads.find(r=>projectLeg(a,r.a,r.b).gap<.02&&projectLeg(b,r.a,r.b).gap<.02);
        const next=last.ids.find(id=>id!==road?.id);
        if(next){
          const k=Math.min(next==="M"?28:16,leg*.65)/leg;
          label="Short of "+lineName(next);
          track=path.slice(0,-1).concat(point(b.u+(a.u-b.u)*k,b.v+(a.v-b.v)*k));
        }
      }
    }
    const points=simplify(track);
    return {points,path:curve(points),label};
  }
}

export function simplify(list){
  const path=[];
  for(const p of list){
    const b=path.at(-1),a=path.at(-2);
    if(b&&dist(b,p)<.03)continue;
    if(a&&b&&projectLeg(b,a,p).gap<.004)path.pop();
    path.push(compact(p));
  }
  return path;
}
